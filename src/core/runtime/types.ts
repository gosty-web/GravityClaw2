// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_System_Sequence_Master_Diagram §2
// Purpose: Shared types for Agent Runtime
// Date: 2026-02-24

/**
 * AgentState enum per System Sequence §2
 */
export enum AgentState {
  IDLE = 'IDLE',
  QUEUED = 'QUEUED',
  THINKING = 'THINKING',
  TOOL_EXECUTION = 'TOOL_EXECUTION',
  REFLECTING = 'REFLECTING',
  WAITING_CONFIRMATION = 'WAITING_CONFIRMATION',
  STREAMING_RESPONSE = 'STREAMING_RESPONSE',
  ERROR = 'ERROR',
  TERMINATED = 'TERMINATED',
}

/**
 * Valid state transitions per System Sequence §2
 */
export const VALID_TRANSITIONS: Record<AgentState, AgentState[]> = {
  [AgentState.IDLE]: [AgentState.QUEUED, AgentState.TERMINATED],
  [AgentState.QUEUED]: [AgentState.THINKING, AgentState.ERROR, AgentState.TERMINATED],
  [AgentState.THINKING]: [
    AgentState.TOOL_EXECUTION,
    AgentState.STREAMING_RESPONSE,
    AgentState.REFLECTING,
    AgentState.ERROR,
    AgentState.TERMINATED,
  ],
  [AgentState.TOOL_EXECUTION]: [
    AgentState.THINKING,
    AgentState.WAITING_CONFIRMATION,
    AgentState.ERROR,
    AgentState.TERMINATED,
  ],
  [AgentState.REFLECTING]: [AgentState.THINKING, AgentState.ERROR, AgentState.TERMINATED],
  [AgentState.WAITING_CONFIRMATION]: [
    AgentState.TOOL_EXECUTION,
    AgentState.IDLE,
    AgentState.ERROR,
    AgentState.TERMINATED,
  ],
  [AgentState.STREAMING_RESPONSE]: [AgentState.IDLE, AgentState.ERROR, AgentState.TERMINATED],
  [AgentState.ERROR]: [AgentState.IDLE, AgentState.TERMINATED],
  [AgentState.TERMINATED]: [], // Terminal state
};

export interface AgentStatus {
  agentId: string;
  state: AgentState;
  lastTransition: number;
  lastError?: string;
}

export interface RuntimeTask {
  id: string;
  agentId: string;
  conversationId: string;
  payload: any;
  timestamp: number;
}
