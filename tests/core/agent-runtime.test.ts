// Gravity Claw | Auto-generated test file
// Purpose: Test Agent Runtime State Machine transitions and queueing
// Date: 2026-02-24

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { AgentRuntime } from '../../src/core/runtime/agent-runtime.js';
import { AgentState } from '../../src/core/runtime/types.js';
import { SystemEventBus, AgentStatusPayload } from '../../src/core/events/event-bus.js';
import { initDB, closeDB, resetDB } from '../../src/core/db/index.js';
import fs from 'node:fs';

describe('Agent Runtime State Machine', () => {
  const testDbPath = 'data/test-runtime.db';
  let bus: SystemEventBus;
  let db: any;
  let runtime: AgentRuntime;
  const agentId = 'test-agent-' + Math.random().toString(36).substring(7);

  beforeEach(async () => {
    resetDB();
    if (fs.existsSync(testDbPath)) fs.unlinkSync(testDbPath);
    
    bus = new SystemEventBus();
    db = initDB({ dbPath: testDbPath });
    
    // Seed agent
    db.prepare("INSERT INTO agents (id, name, role, model, provider_id, status) VALUES (?, ?, ?, ?, ?, ?)")
      .run(agentId, 'Test Bot', 'Tester', 'gpt-4', 'openai', 'IDLE');

    runtime = new AgentRuntime({ eventBus: bus, db });
    vi.useFakeTimers();
  });

  afterEach(() => {
    closeDB();
    if (fs.existsSync(testDbPath)) {
      try { fs.unlinkSync(testDbPath); } catch (e) {}
    }
    vi.useRealTimers();
  });

  it('should start in IDLE state', () => {
    expect(runtime.getState(agentId)).toBe(AgentState.IDLE);
  });

  it('should transition IDLE -> QUEUED when task enqueued', async () => {
    const stateHandler = vi.fn();
    bus.on('agent.state_changed', stateHandler);

    await runtime.enqueue(agentId, 'conv-1', { text: 'hello' });
    
    expect(runtime.getState(agentId)).toBe(AgentState.QUEUED);
    expect(stateHandler).toHaveBeenCalledWith(expect.objectContaining({
      agentId,
      previousState: AgentState.IDLE,
      state: AgentState.QUEUED
    }));
  });

  it('should follow strict transition flow: QUEUED -> THINKING -> STREAMING -> IDLE', async () => {
    const states: AgentState[] = [];
    bus.on('agent.state_changed', (ev: AgentStatusPayload) => states.push(ev.state as AgentState));

    await runtime.enqueue(agentId, 'conv-1', { text: 'hello' });
    
    // Initial state after enqueue
    expect(runtime.getState(agentId)).toBe(AgentState.QUEUED);

    // Advance to THINKING
    await vi.advanceTimersByTimeAsync(1); // Wait for microtask/processNext
    expect(runtime.getState(agentId)).toBe(AgentState.THINKING);

    // Advance through internal mock timers
    await vi.advanceTimersByTimeAsync(501);
    expect(runtime.getState(agentId)).toBe(AgentState.STREAMING_RESPONSE);

    await vi.advanceTimersByTimeAsync(301);
    expect(runtime.getState(agentId)).toBe(AgentState.IDLE);

    expect(states).toEqual([
      AgentState.QUEUED,
      AgentState.THINKING,
      AgentState.STREAMING_RESPONSE,
      AgentState.IDLE
    ]);
  });

  it('should throw error on invalid transition', () => {
    // IDLE -> THINKING is invalid (must go through QUEUED)
    expect(() => runtime.transition(agentId, AgentState.THINKING))
      .toThrow(/Invalid state transition/);
  });

  it('should persist state to DB after transition', async () => {
    runtime.transition(agentId, AgentState.QUEUED);
    
    const row = db.prepare("SELECT status FROM agents WHERE id = ?").get(agentId) as any;
    expect(row.status).toBe(AgentState.QUEUED);
  });

  it('should handle multiple tasks sequentially in queue', async () => {
    const states: AgentState[] = [];
    bus.on('agent.state_changed', (ev: AgentStatusPayload) => states.push(ev.state as AgentState));

    // Enqueue 3 tasks
    await runtime.enqueue(agentId, 'conv-1', { n: 1 });
    await runtime.enqueue(agentId, 'conv-1', { n: 2 });
    await runtime.enqueue(agentId, 'conv-1', { n: 3 });

    // Should stay in QUEUED initially (since processNext is async)
    expect(runtime.getState(agentId)).toBe(AgentState.QUEUED);

    // Process all 3 tasks
    for (let i = 0; i < 3; i++) {
        await vi.advanceTimersByTimeAsync(1000); // More than enough for one loop
    }

    // Should end in IDLE
    expect(runtime.getState(agentId)).toBe(AgentState.IDLE);
    
    const thinkingCount = states.filter(s => s === AgentState.THINKING).length;
    expect(thinkingCount).toBe(3);
  });

  it('should allow transitions to ERROR or TERMINATED from any state', () => {
    expect(() => runtime.transition(agentId, AgentState.ERROR)).not.toThrow();
    runtime.transition(agentId, AgentState.IDLE); // Reset for next line
    expect(() => runtime.transition(agentId, AgentState.TERMINATED)).not.toThrow();
  });
});
