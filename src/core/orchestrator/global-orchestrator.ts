// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Architecture §2.2.1, Gravity_Claw_Deep_System_Wiring_Blueprint §1
// Purpose: Global orchestrator — routes messages, manages agent lifecycle, persists conversations
// Date: 2026-02-24

import { v4 as uuidv4 } from 'uuid';
import Database from 'better-sqlite3';
import { createModuleLogger } from '@/src/core/logger';
import { SystemEventBus, LiveFeedEventPayload } from '@/src/core/events/event-bus';
import { AgentRuntime, AgentConfig, RuntimeResult } from '@/src/core/runtime/agent-runtime';
import type { ChatMessage, StreamChunk } from '@/src/core/providers/types';

const log = createModuleLogger('global-orchestrator');

export interface SendMessageOptions {
  conversationId?: string;
  onStream?: (chunk: StreamChunk) => void;
}

/**
 * GlobalOrchestrator — Central coordinator.
 *
 * Per Architecture §2.2.1:
 * - Routes messages to correct agent
 * - Manages agent lifecycle (spawn, terminate)
 * - Injects SOUL.md configuration
 * - Persists conversations and messages to DB
 * - Emits live feed events for observability
 */
export class GlobalOrchestrator {
  private db: Database.Database;
  private eventBus: SystemEventBus;
  private agentRuntime: AgentRuntime;

  constructor(
    db: Database.Database,
    eventBus: SystemEventBus,
    agentRuntime: AgentRuntime
  ) {
    this.db = db;
    this.eventBus = eventBus;
    this.agentRuntime = agentRuntime;
  }

  // ─── Agent Lifecycle ──────────────────────────────────────────────────────

  /**
   * Spawn a new agent in a workspace.
   */
  spawnAgent(params: {
    workspaceId: string;
    name: string;
    role?: string;
    model?: string;
    providerId?: string;
    soul?: string;
    maxIterations?: number;
  }): string {
    const agentId = uuidv4();

    this.db
      .prepare(
        `INSERT INTO agents (id, workspace_id, name, role, model, provider_id, soul, max_iterations, state)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'idle')`
      )
      .run(
        agentId,
        params.workspaceId,
        params.name,
        params.role || 'assistant',
        params.model || process.env.DEFAULT_MODEL || 'gpt-4o',
        params.providerId || process.env.DEFAULT_PROVIDER || 'openai',
        params.soul || '',
        params.maxIterations || 25
      );

    this.eventBus.emit('agent.spawned', {
      agentId,
      workspaceId: params.workspaceId,
      state: 'idle',
      timestamp: Date.now(),
    });

    this.emitLiveFeed({
      workspaceId: params.workspaceId,
      agentId,
      eventType: 'agent.spawned',
      icon: '🤖',
      title: `Agent "${params.name}" spawned`,
      level: 'info',
    });

    log.info({ agentId, name: params.name }, 'Agent spawned');
    return agentId;
  }

  /**
   * Get agent details.
   */
  getAgent(agentId: string): any {
    return this.db
      .prepare('SELECT * FROM agents WHERE id = ?')
      .get(agentId);
  }

  /**
   * List all agents in a workspace.
   */
  listAgents(workspaceId: string): any[] {
    return this.db
      .prepare('SELECT * FROM agents WHERE workspace_id = ? ORDER BY created_at DESC')
      .all(workspaceId);
  }

  /**
   * Terminate an agent.
   */
  terminateAgent(agentId: string): void {
    const agent = this.getAgent(agentId);
    if (!agent) return;

    this.db
      .prepare("UPDATE agents SET state = 'terminated', updated_at = datetime('now') WHERE id = ?")
      .run(agentId);

    this.eventBus.emit('agent.terminated', {
      agentId,
      workspaceId: agent.workspace_id,
      state: 'terminated',
      timestamp: Date.now(),
    });

    log.info({ agentId }, 'Agent terminated');
  }

  // ─── Workspace ─────────────────────────────────────────────────────────────

  /**
   * Ensure a default workspace exists and return its ID.
   */
  ensureDefaultWorkspace(): string {
    const existing = this.db
      .prepare("SELECT id FROM workspaces WHERE name = 'default'")
      .get() as { id: string } | undefined;

    if (existing) return existing.id;

    const id = uuidv4();
    this.db
      .prepare(
        "INSERT INTO workspaces (id, name, description) VALUES (?, 'default', 'Default Gravity Claw workspace')"
      )
      .run(id);

    log.info({ workspaceId: id }, 'Default workspace created');
    return id;
  }

  // ─── Message Handling ──────────────────────────────────────────────────────

  /**
   * Send a message to an agent and get a response.
   *
   * Per Deep System Wiring Blueprint §1:
   * 1. Receive user message
   * 2. Load conversation history
   * 3. Route to agent runtime
   * 4. Persist assistant response
   * 5. Emit events
   */
  async sendMessage(
    agentId: string,
    userMessage: string,
    options?: SendMessageOptions
  ): Promise<RuntimeResult> {
    const agent = this.getAgent(agentId);
    if (!agent) throw new Error(`Agent not found: ${agentId}`);
    if (agent.state === 'terminated') throw new Error('Agent is terminated');

    // Get or create conversation
    let conversationId = options?.conversationId;
    if (!conversationId) {
      conversationId = this.createConversation(
        agentId,
        agent.workspace_id,
        userMessage.substring(0, 50)
      );
    }

    // Persist user message
    this.persistMessage(conversationId, 'user', userMessage);

    // Load conversation history
    const history = this.getConversationHistory(conversationId);

    // Build agent config
    const agentConfig: AgentConfig = {
      agentId,
      workspaceId: agent.workspace_id,
      name: agent.name,
      role: agent.role,
      model: agent.model,
      providerId: agent.provider_id,
      soul: agent.soul || undefined,
      maxIterations: agent.max_iterations,
    };

    // Execute runtime pipeline
    const result = await this.agentRuntime.execute(
      agentConfig,
      userMessage,
      history.slice(0, -1), // Exclude the just-added user message (runtime adds it)
      undefined,
      options?.onStream
    );

    // Persist assistant response
    this.persistMessage(conversationId, 'assistant', result.responseContent, {
      tokenUsage: result.tokenUsage,
      model: agent.model,
      providerId: agent.provider_id,
    });

    // Update conversation title from first message if untitled
    const convo = this.db
      .prepare('SELECT title FROM conversations WHERE id = ?')
      .get(conversationId) as { title: string } | undefined;

    if (convo?.title === 'New Conversation') {
      this.db
        .prepare("UPDATE conversations SET title = ?, updated_at = datetime('now') WHERE id = ?")
        .run(userMessage.substring(0, 80), conversationId);
    }

    this.emitLiveFeed({
      workspaceId: agent.workspace_id,
      agentId,
      eventType: 'agent.iteration.complete',
      icon: '✅',
      title: `Agent "${agent.name}" responded`,
      detail: `${result.iterations} iteration(s), ${result.tokenUsage.totalTokens} tokens`,
      level: 'info',
    });

    return { ...result, conversationId };
  }

  // ─── Conversations ────────────────────────────────────────────────────────

  createConversation(
    agentId: string,
    workspaceId: string,
    title?: string
  ): string {
    const id = uuidv4();
    this.db
      .prepare(
        'INSERT INTO conversations (id, agent_id, workspace_id, title) VALUES (?, ?, ?, ?)'
      )
      .run(id, agentId, workspaceId, title || 'New Conversation');
    return id;
  }

  getConversationHistory(conversationId: string): ChatMessage[] {
    const rows = this.db
      .prepare(
        'SELECT role, content FROM conversation_messages WHERE conversation_id = ? ORDER BY created_at ASC'
      )
      .all(conversationId) as { role: string; content: string }[];

    return rows.map((row) => ({
      role: row.role as ChatMessage['role'],
      content: row.content,
    }));
  }

  listConversations(workspaceId?: string, limit = 50, offset = 0): any[] {
    if (workspaceId) {
      return this.db
        .prepare(
          'SELECT * FROM conversations WHERE workspace_id = ? ORDER BY updated_at DESC LIMIT ? OFFSET ?'
        )
        .all(workspaceId, limit, offset);
    }
    return this.db
      .prepare(
        'SELECT * FROM conversations ORDER BY updated_at DESC LIMIT ? OFFSET ?'
      )
      .all(limit, offset);
  }

  getConversationMessages(
    conversationId: string,
    limit = 100,
    offset = 0
  ): any[] {
    return this.db
      .prepare(
        'SELECT * FROM conversation_messages WHERE conversation_id = ? ORDER BY created_at ASC LIMIT ? OFFSET ?'
      )
      .all(conversationId, limit, offset);
  }

  // ─── Live Feed ─────────────────────────────────────────────────────────────

  getLiveFeed(workspaceId?: string, limit = 50, offset = 0): any[] {
    if (workspaceId) {
      return this.db
        .prepare(
          'SELECT * FROM live_feed_events WHERE workspace_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
        )
        .all(workspaceId, limit, offset);
    }
    return this.db
      .prepare(
        'SELECT * FROM live_feed_events ORDER BY created_at DESC LIMIT ? OFFSET ?'
      )
      .all(limit, offset);
  }

  // ─── Private Helpers ─────────────────────────────────────────────────────

  private persistMessage(
    conversationId: string,
    role: string,
    content: string,
    metadata?: {
      tokenUsage?: any;
      model?: string;
      providerId?: string;
      toolCalls?: any[];
    }
  ): string {
    const id = uuidv4();

    this.db
      .prepare(
        `INSERT INTO conversation_messages (id, conversation_id, role, content, token_usage, model, provider_id, tool_calls)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        conversationId,
        role,
        content,
        JSON.stringify(metadata?.tokenUsage || {}),
        metadata?.model || '',
        metadata?.providerId || '',
        JSON.stringify(metadata?.toolCalls || [])
      );

    // Update conversation timestamp
    this.db
      .prepare("UPDATE conversations SET updated_at = datetime('now') WHERE id = ?")
      .run(conversationId);

    return id;
  }

  private emitLiveFeed(params: {
    workspaceId: string;
    agentId: string;
    eventType: string;
    icon: string;
    title: string;
    detail?: string;
    level: 'info' | 'warn' | 'error' | 'debug';
    metadata?: Record<string, unknown>;
  }): void {
    const id = uuidv4();

    // Persist to DB
    this.db
      .prepare(
        `INSERT INTO live_feed_events (id, workspace_id, agent_id, event_type, icon, title, detail, level, metadata)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        params.workspaceId,
        params.agentId,
        params.eventType,
        params.icon,
        params.title,
        params.detail || '',
        params.level,
        JSON.stringify(params.metadata || {})
      );

    // Emit to event bus
    this.eventBus.emit('live_feed.event', {
      id,
      ...params,
      createdAt: Date.now(),
    });
  }
}
