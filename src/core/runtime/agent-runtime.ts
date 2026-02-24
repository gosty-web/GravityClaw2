// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Architecture §2.3.1, Gravity_Claw_System_Sequence_Master_Diagram §2
// Purpose: Formal Agent Runtime State Machine
// Date: 2026-02-24

import { createModuleLogger } from '../logger/index.js';
import { SystemEventBus } from '../events/event-bus.js';
import Database from 'better-sqlite3';
import { AgentState, VALID_TRANSITIONS, AgentStatus, RuntimeTask } from './types.js';
import { v4 as uuidv4 } from 'uuid';
import { setTimeout } from 'node:timers/promises';

const log = createModuleLogger('agent-runtime');

export interface AgentRuntimeConfig {
  eventBus: SystemEventBus;
  db: Database.Database;
}

/**
 * AgentRuntime — Manages agent state transitions and execution loops.
 * 
 * Per System Sequence §2:
 * "IDLE → QUEUED (message received) QUEUED → THINKING (runtime loop starts)"
 */
export class AgentRuntime {
  private eventBus: SystemEventBus;
  private db: Database.Database;
  
  // In-memory state tracking
  private states: Map<string, AgentStatus> = new Map();
  
  // In-memory queues per agent
  private queues: Map<string, RuntimeTask[]> = new Map();
  
  // Processing flags
  private processing: Map<string, boolean> = new Map();

  constructor(config: AgentRuntimeConfig) {
    this.eventBus = config.eventBus;
    this.db = config.db;
  }

  /**
   * Enqueue a new task for an agent.
   * Transition: IDLE -> QUEUED
   */
  async enqueue(agentId: string, conversationId: string, payload: any): Promise<string> {
    const taskId = uuidv4();
    const task: RuntimeTask = {
      id: taskId,
      agentId,
      conversationId,
      payload,
      timestamp: Date.now(),
    };

    let tasks = this.queues.get(agentId) || [];
    tasks.push(task);
    this.queues.set(agentId, tasks);

    log.info({ agentId, taskId, conversationId }, 'Task enqueued');

    // Only transition to QUEUED if currently IDLE
    const current = this.getState(agentId);
    if (current === AgentState.IDLE) {
      this.transition(agentId, AgentState.QUEUED);
    }

    // Trigger processing (async)
    this.processNext(agentId).catch(err => {
      log.error({ agentId, error: err }, 'Error processing queue');
    });

    return taskId;
  }

  /**
   * Safe state transition with validation.
   * Emits 'agent.state_changed' and specialized events.
   */
  transition(agentId: string, newState: AgentState, error?: string): void {
    const currentStatus = this.states.get(agentId) || {
      agentId,
      state: AgentState.IDLE,
      lastTransition: Date.now(),
    };

    const previousState = currentStatus.state;
    
    // Validate transition
    if (previousState !== newState) {
      const allowed = VALID_TRANSITIONS[previousState];
      // Note: We allow ERROR/TERMINATED from ANY state in the spec §2 logic
      if (!allowed.includes(newState) && newState !== AgentState.ERROR && newState !== AgentState.TERMINATED) {
        log.error({ agentId, from: previousState, to: newState }, 'Invalid state transition attempted');
        throw new Error(`Invalid state transition for agent ${agentId}: ${previousState} -> ${newState}`);
      }
    }

    const updatedStatus: AgentStatus = {
      agentId,
      state: newState,
      lastTransition: Date.now(),
      lastError: error,
    };

    this.states.set(agentId, updatedStatus);
    
    // Persist to DB
    try {
      this.db.prepare("UPDATE agents SET state = ?, updated_at = ? WHERE id = ?")
        .run(newState, new Date(updatedStatus.lastTransition).toISOString(), agentId);
    } catch (dbErr) {
      log.warn({ agentId, error: dbErr }, 'Failed to persist agent state to DB');
    }

    log.debug({ agentId, from: previousState, to: newState }, 'Agent state changed');

    // Invariant 1: All state transitions must emit a live_feed_event.
    this.eventBus.emit('agent.state_changed', {
      agentId,
      previousState,
      state: newState,
      timestamp: updatedStatus.lastTransition,
      error
    });

    // Specialized events
    if (newState === AgentState.THINKING) {
      this.eventBus.emit('agent.thinking.start', { agentId, timestamp: Date.now() });
    } else if (previousState === AgentState.THINKING) {
      this.eventBus.emit('agent.thinking.stop', { agentId, timestamp: Date.now() });
    }
  }

  /**
   * Get current state of an agent.
   */
  getState(agentId: string): AgentState {
    return this.states.get(agentId)?.state || AgentState.IDLE;
  }

  /**
   * Process next task in queue.
   */
  private async processNext(agentId: string): Promise<void> {
    if (this.processing.get(agentId)) return;
    
    const tasks = this.queues.get(agentId) || [];
    if (tasks.length === 0) {
      if (this.getState(agentId) === AgentState.QUEUED) {
        this.transition(agentId, AgentState.IDLE);
      }
      return;
    }

    this.processing.set(agentId, true);
    
    try {
      const task = tasks.shift()!;
      this.queues.set(agentId, tasks);

      // Transition: QUEUED -> THINKING
      this.transition(agentId, AgentState.THINKING);

      // --- MOCK EXECUTION LOOP ---
      // In a real implementation, this would call providers/tools
      log.info({ agentId, taskId: task.id }, 'Iteration started');
      
      // Simulate "thinking"
      await setTimeout(500);

      // Transition: THINKING -> STREAMING_RESPONSE
      this.transition(agentId, AgentState.STREAMING_RESPONSE);
      
      // Simulate "streaming"
      await setTimeout(300);

      // Transition: STREAMING_RESPONSE -> IDLE
      this.transition(agentId, AgentState.IDLE);
      log.info({ agentId, taskId: task.id }, 'Iteration finished');

    } catch (err) {
      log.error({ agentId, error: err }, 'Runtime loop error');
      this.transition(agentId, AgentState.ERROR, (err as Error).message);
    } finally {
      this.processing.set(agentId, false);
      // Check for more tasks
      this.processNext(agentId);
    }
  }
}
