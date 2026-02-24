# Gravity Claw --- System Sequence Master Diagram

## Formal State Machines & Cross-Service Timing Diagrams

This document defines the formal execution state machines and timing
relationships between all core subsystems in Gravity Claw.

It models:

-   Agent Runtime State Machine
-   Orchestrator State Machine
-   Tool Execution State Machine
-   Authentication State Machine
-   Forge Lifecycle State Machine
-   Browser & Terminal Session State Machines
-   Cross-Service Timing Diagrams
-   Failure & Recovery Transitions
-   System Pause & Resume Logic

This document represents the formal behavioral model of the system.

------------------------------------------------------------------------

# 1. Global System State Model

GlobalSystemState ∈ { BOOTING, READY, DEGRADED, PAUSED, SHUTTING_DOWN }

Transitions:

BOOTING → READY (DB loaded, providers validated) READY → DEGRADED
(provider health failure threshold exceeded) READY → PAUSED (admin
action) PAUSED → READY (admin resume) ANY → SHUTTING_DOWN (SIGTERM)
SHUTTING_DOWN → BOOTING (restart)

------------------------------------------------------------------------

# 2. Agent Runtime State Machine

AgentState ∈ { IDLE, QUEUED, THINKING, TOOL_EXECUTION, REFLECTING,
WAITING_CONFIRMATION, STREAMING_RESPONSE, ERROR, TERMINATED }

Transitions:

IDLE → QUEUED (message received) QUEUED → THINKING (runtime loop starts)
THINKING → TOOL_EXECUTION (tool_call detected) THINKING →
STREAMING_RESPONSE (no tool_call) TOOL_EXECUTION → THINKING (tool result
returned) TOOL_EXECUTION → WAITING_CONFIRMATION (high-risk tool)
WAITING_CONFIRMATION → TOOL_EXECUTION (approved) WAITING_CONFIRMATION →
IDLE (denied) THINKING → REFLECTING (failure detected) REFLECTING →
THINKING (retry) ANY → ERROR (unhandled exception) ERROR → IDLE
(recoverable reset) ANY → TERMINATED (agent deleted)

------------------------------------------------------------------------

# 3. Orchestrator State Machine

OrchestratorState ∈ { ROUTING, SPAWNING_AGENT, DELEGATING, SYNTHESIZING,
MONITORING, ESCALATING }

Transitions:

ROUTING → SPAWNING_AGENT (spawn request) ROUTING → DELEGATING
(agent_send call) DELEGATING → ROUTING (delivery complete) MONITORING →
ESCALATING (stalled task) ESCALATING → DELEGATING (reassign task)

------------------------------------------------------------------------

# 4. Tool Execution State Machine

ToolState ∈ { VALIDATING, AUTHORIZING, EXECUTING, STREAMING_OUTPUT,
COMPLETED, FAILED }

Flow:

VALIDATING → AUTHORIZING (schema valid) AUTHORIZING → EXECUTING
(permission granted) EXECUTING → STREAMING_OUTPUT (terminal/browser
streaming) STREAMING_OUTPUT → COMPLETED (success) EXECUTING → FAILED
(error) FAILED → COMPLETED (error propagated)

------------------------------------------------------------------------

# 5. Authentication Lifecycle State Machine

AuthState ∈ { UNAUTHENTICATED, TOKEN_PROVIDED, VALIDATED,
SESSION_ACTIVE, SESSION_EXPIRED }

Transitions:

UNAUTHENTICATED → TOKEN_PROVIDED (login form submit) TOKEN_PROVIDED →
VALIDATED (token check success) VALIDATED → SESSION_ACTIVE (WebSocket
connected) SESSION_ACTIVE → SESSION_EXPIRED (invalid token)
SESSION_EXPIRED → UNAUTHENTICATED

OAuth Sub-State:

OAUTH_INITIATED → OAUTH_CODE_RECEIVED → TOKEN_EXCHANGED → OAUTH_ACTIVE

------------------------------------------------------------------------

# 6. Forge Lifecycle State Machine

ForgeState ∈ { IDLE, ANALYZING, RESEARCHING, GENERATING,
SANDBOX_TESTING, VALIDATING, REGISTERING, COMPLETED, FAILED }

Transitions:

IDLE → ANALYZING (UnknownTask trigger) ANALYZING → RESEARCHING
RESEARCHING → GENERATING GENERATING → SANDBOX_TESTING SANDBOX_TESTING →
VALIDATING VALIDATING → REGISTERING (tests pass) REGISTERING → COMPLETED
ANY → FAILED (error during process)

------------------------------------------------------------------------

# 7. Browser Session State Machine

BrowserState ∈ { NOT_INITIALIZED, INITIALIZING, ACTIVE, NAVIGATING,
IDLE, CRASHED }

Transitions:

NOT_INITIALIZED → INITIALIZING INITIALIZING → ACTIVE ACTIVE → NAVIGATING
NAVIGATING → IDLE ANY → CRASHED CRASHED → INITIALIZING (auto-restart)

------------------------------------------------------------------------

# 8. Terminal Session State Machine

TerminalState ∈ { NOT_RUNNING, SPAWNING, ACTIVE, EXECUTING_COMMAND,
STREAMING_OUTPUT, DEAD }

Transitions:

NOT_RUNNING → SPAWNING SPAWNING → ACTIVE ACTIVE → EXECUTING_COMMAND
EXECUTING_COMMAND → STREAMING_OUTPUT STREAMING_OUTPUT → ACTIVE ANY →
DEAD DEAD → SPAWNING (restart)

------------------------------------------------------------------------

# 9. Cross-Service Timing Diagram --- Chat Flow

T0: User sends message T1: API validates token T2: Orchestrator enqueues
runtime T3: Runtime assembles context T4: Provider HTTP request T5:
Provider response received T6: Tool execution (optional) T7: DB write
T8: EventBus.emit() T9: WebSocket push T10: UI render

All timestamps logged in telemetry for performance tracking.

------------------------------------------------------------------------

# 10. Cross-Service Timing Diagram --- Tool Confirmation

T0: Agent detects high-risk tool T1: Backend emits
tool.confirmation.required T2: UI modal shown T3: User confirms T4:
Backend resumes execution T5: Tool completes T6: Audit log written T7:
Live feed updated

------------------------------------------------------------------------

# 11. Cross-Service Timing Diagram --- Provider Failover

T0: Provider call initiated T1: Timeout or 5xx error T2:
provider.failover emitted T3: Secondary provider selected T4: New
request sent T5: Success response returned T6: Telemetry updated

------------------------------------------------------------------------

# 12. Failure Recovery Transitions

Provider failure: THINKING → ERROR → FAILOVER → THINKING

Tool failure: EXECUTING → FAILED → REFLECTING → THINKING

DB write failure: WRITE_ERROR → DEGRADED_STATE → retry → READY

Browser crash: ACTIVE → CRASHED → INITIALIZING → ACTIVE

------------------------------------------------------------------------

# 13. System Pause Logic

Admin triggers pause:

GlobalSystemState → PAUSED All agents: THINKING → IDLE QUEUED tasks
suspended Background workers halted except monitoring

Resume:

GlobalSystemState → READY Queues resume Heartbeat restarts

------------------------------------------------------------------------

# 14. System Restart Recovery Sequence

Server restart:

1.  Load DB
2.  Rehydrate agents
3.  Restore browser sessions
4.  Reattach terminal sessions
5.  Resume scheduled tasks
6.  Emit system.ready

No runtime iteration lost mid-transaction due to commit boundaries.

------------------------------------------------------------------------

# 15. Formal Invariants

Invariant 1: All state transitions must emit a live_feed_event.

Invariant 2: All destructive operations must write audit_log entry.

Invariant 3: No tool executes without passing VALIDATING state.

Invariant 4: All provider calls must record token usage.

Invariant 5: All namespaces enforce workspace isolation.

------------------------------------------------------------------------

# 16. Master Interaction Equation

SystemBehavior =

(UserInput) → AuthValidation → OrchestratorRouting →
AgentRuntimeStateMachine → ProviderCall → ToolStateMachine →
PersistenceCommit → EventEmission → FrontendStateUpdate

This equation defines the core invariant execution path of Gravity Claw.

------------------------------------------------------------------------

# End of System Sequence Master Diagram
