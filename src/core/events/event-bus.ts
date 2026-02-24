// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_System_Sequence_Master_Diagram §1-16, Gravity_Claw_Deep_System_Wiring_Blueprint §12
// Purpose: Typed event bus for cross-module communication
// Date: 2026-02-24

import { EventEmitter } from 'node:events';
import { createModuleLogger } from '../logger/index.js';

const log = createModuleLogger('event-bus');

// ─── Event Type Definitions ──────────────────────────────────────────────────

export interface LiveFeedEventPayload {
  id: string;
  workspaceId: string;
  agentId: string;
  eventType: string;
  icon: string;
  title: string;
  detail?: string;
  metadata?: Record<string, unknown>;
  level: 'info' | 'warn' | 'error' | 'debug';
  groupId?: string;
  createdAt: number;
}

export interface AgentStatusPayload {
  agentId: string;
  workspaceId?: string;
  state: string;
  previousState?: string;
  timestamp: number;
}

export interface ToolCallPayload {
  agentId: string;
  workspaceId: string;
  toolName: string;
  args: Record<string, unknown>;
  riskLevel: 'low' | 'medium' | 'high' | 'dangerous';
  timestamp: number;
}

export interface ToolResultPayload {
  agentId: string;
  workspaceId: string;
  toolName: string;
  success: boolean;
  result?: unknown;
  error?: string;
  durationMs: number;
  timestamp: number;
}

export interface ProviderCallPayload {
  agentId: string;
  workspaceId: string;
  providerId: string;
  model: string;
  tokenUsage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  durationMs: number;
  timestamp: number;
}

export interface ProviderFailoverPayload {
  agentId: string;
  workspaceId: string;
  fromProvider: string;
  toProvider: string;
  reason: string;
  timestamp: number;
}

export interface MemoryEventPayload {
  agentId: string;
  workspaceId: string;
  namespace: string;
  entryId: string;
  operation: 'write' | 'read' | 'delete';
  timestamp: number;
}

export interface SystemEventPayload {
  state: string;
  previousState?: string;
  timestamp: number;
}

// ─── Event Map ───────────────────────────────────────────────────────────────

export interface GravityClawEventMap {
  // Agent lifecycle
  'agent.spawned': AgentStatusPayload;
  'agent.thinking': AgentStatusPayload;
  'agent.state_changed': AgentStatusPayload & { error?: string };
  'agent.thinking.start': { agentId: string; timestamp: number };
  'agent.thinking.stop': { agentId: string; timestamp: number };
  'agent.iteration.complete': AgentStatusPayload;
  'agent.reflection.triggered': AgentStatusPayload;
  'agent.streaming': AgentStatusPayload;
  'agent.error': AgentStatusPayload & { error: string };
  'agent.terminated': AgentStatusPayload;
  'agent.paused': AgentStatusPayload;

  // Tool execution
  'tool.called': ToolCallPayload;
  'tool.completed': ToolResultPayload;
  'tool.failed': ToolResultPayload;
  'tool.confirmation.required': ToolCallPayload;
  'tool.confirmation.approved': ToolCallPayload;
  'tool.confirmation.denied': ToolCallPayload;

  // Provider
  'provider.called': ProviderCallPayload;
  'provider.failover': ProviderFailoverPayload;
  'provider.error': ProviderCallPayload & { error: string };

  // Memory
  'memory.write': MemoryEventPayload;
  'memory.read': MemoryEventPayload;

  // Live feed
  'live_feed.event': LiveFeedEventPayload;

  // System
  'system.ready': SystemEventPayload;
  'system.paused': SystemEventPayload;
  'system.degraded': SystemEventPayload;
  'system.shutting_down': SystemEventPayload;

  // DB
  'db.write': { table: string; operation: string; timestamp: number };
}

// ─── Typed Event Bus ─────────────────────────────────────────────────────────

export type EventName = keyof GravityClawEventMap;

/**
 * SystemEventBus — Typed event emitter for Gravity Claw cross-module communication.
 *
 * Per System Sequence Master Diagram §15 Invariant 1:
 * "All state transitions must emit a live_feed_event."
 *
 * Per Deep System Wiring Blueprint §12:
 * "All subsystems must emit events for transparency."
 */
export class SystemEventBus {
  private emitter: EventEmitter;

  constructor() {
    this.emitter = new EventEmitter();
    this.emitter.setMaxListeners(100);
  }

  /**
   * Emit a typed event.
   */
  emit<E extends EventName>(event: E, payload: GravityClawEventMap[E]): void {
    log.debug({ event, agentId: (payload as any).agentId }, `Event: ${event}`);
    this.emitter.emit(event, payload);
  }

  /**
   * Subscribe to a typed event.
   */
  on<E extends EventName>(
    event: E,
    handler: (payload: GravityClawEventMap[E]) => void
  ): void {
    this.emitter.on(event, handler as (...args: any[]) => void);
  }

  /**
   * Subscribe to a typed event, auto-remove after first call.
   */
  once<E extends EventName>(
    event: E,
    handler: (payload: GravityClawEventMap[E]) => void
  ): void {
    this.emitter.once(event, handler as (...args: any[]) => void);
  }

  /**
   * Unsubscribe a handler from an event.
   */
  off<E extends EventName>(
    event: E,
    handler: (payload: GravityClawEventMap[E]) => void
  ): void {
    this.emitter.off(event, handler as (...args: any[]) => void);
  }

  /**
   * Remove all listeners (used during shutdown or test cleanup).
   */
  removeAllListeners(): void {
    this.emitter.removeAllListeners();
  }
}
