# Gravity Claw --- Deep System Wiring Blueprint

## Full Internal Logic, Call Graphs, and Execution Sequences

This document explains how every subsystem in Gravity Claw connects
together. It includes detailed sequence flows, function-level call
stacks, internal API wiring, event emissions, and cross-module
dependencies.

------------------------------------------------------------------------

# 1. Complete End-to-End Execution Sequence

## 1.1 User Message → Agent Response (Web UI)

Sequence Diagram (Textual)

User → Web UI (React) → POST /api/agents/{agentId}/message → API Route
Handler → GlobalOrchestrator.routeMessage() → AgentRuntime.run() →
ContextAssembler.build() → MemoryEngine.search() →
ProviderAdapter.callChat() → ToolRegistry.execute() (if tool call) →
Subsystem (browser / terminal / fs / etc.) → MemoryEngine.write() →
Telemetry.log() → EventBus.emit() → WebSocket push → UI renders streamed
response

------------------------------------------------------------------------

# 2. Function-Level Call Stack --- Core Runtime

## 2.1 routeMessage()

GlobalOrchestrator.routeMessage(payload):

1.  Validate workspace + agent
2.  Load agent config + SOUL overlay
3.  Create or fetch conversation
4.  Append user message to conversation table
5.  Call AgentRuntime.runIteration()

------------------------------------------------------------------------

## 2.2 AgentRuntime.runIteration()

runIteration():

1.  emit('agent.thinking')
2.  context = ContextAssembler.build()
3.  response = ProviderAdapter.callChat(context)
4.  parse tool calls
5.  if tool calls: ToolRegistry.execute()
6.  if reflection needed: ReflectionEngine.run()
7.  persist assistant message
8.  emit('agent.iteration.complete')
9.  stream result

------------------------------------------------------------------------

# 3. Provider Adapter Internal Wiring

ProviderRegistry.getAdapter(providerId)

Adapter.callChat():

1.  Construct provider-specific payload
2.  Attach headers (Authorization, content-type)
3.  Execute HTTPS request
4.  Parse response JSON
5.  Extract tool_calls (if any)
6.  Return structured ChatResponse object

Failover:

try primary provider if transient error: emit provider.failover call
next provider in registry

------------------------------------------------------------------------

# 4. Memory Engine Detailed Flow

## 4.1 Context Assembly

ContextAssembler.build():

1.  Fetch last N conversation messages
2.  Query memory.search(namespace, query)
3.  Perform:
    -   SQLite FTS search
    -   Vector similarity search
4.  Rank and merge results
5.  Inject into system prompt
6.  Return final context array

## 4.2 Memory Write

memory.write():

1.  Insert into SQLite
2.  Generate embedding
3.  Store embedding in vector DB
4.  emit('memory.write')

------------------------------------------------------------------------

# 5. Tool Registry Deep Wiring

ToolRegistry.execute(toolName, args):

1.  Validate schema (zod)
2.  Check workspace allow/block policy
3.  If riskLevel \>= high: queue confirmation
4.  Execute tool implementation
5.  Capture output
6.  Emit tool.completed or tool.failed
7.  Return tool result to runtime

------------------------------------------------------------------------

# 6. Browser Engine Call Graph

browser_navigate:

Tool → BrowserManager.getOrCreate(agentId) → AgentBrowser.initialize() →
Playwright.launchPersistentContext() → context.newPage() →
page.goto(url) → emit browser.navigated

browser_screenshot:

→ page.screenshot() → base64 encode → return to runtime → emit
browser.screenshot

------------------------------------------------------------------------

# 7. Terminal Engine Call Graph

terminal_execute:

Tool → AgentTerminal.spawn() if not running → node-pty.exec(command) →
capture stdout → store in terminal_history → emit terminal.command →
stream output via WebSocket

------------------------------------------------------------------------

# 8. Multi-Agent Messaging

agent_send:

Agent A → ToolRegistry.execute('agent_send') →
Orchestrator.deliverMessage(targetAgent) →
TargetAgent.enqueueInternalMessage() → TargetAgent processes next
iteration → optional response returned

------------------------------------------------------------------------

# 9. Agency / Team Hierarchical Flow

User → /mesh \[goal\]

AgencyOrchestrator.decomposeGoal(): - call provider for plan breakdown -
create agency_tasks entries

TeamOrchestrator.assignToMember(): - select best agent based on role
tags - enqueue task

Agents work independently AgencyOrchestrator.synthesize(): - gather
results - merge via provider call - return final output

------------------------------------------------------------------------

# 10. Forge Self-Modification Loop

Trigger: UnknownTask

Forge.run():

1.  analyzeFailure()
2.  researchDocs()
3.  generatePrototypeSkill()
4.  runSandboxTests()
5.  if pass: register skill update DB emit forge.completed

Sandbox:

-   isolated process
-   no access to production secrets
-   network restricted

------------------------------------------------------------------------

# 11. Voice Pipeline

Inbound:

Browser → MediaRecorder → POST /api/voice/transcribe → Whisper →
transcript returned

Outbound:

Agent response → speak tool → ElevenLabs streaming API → audio chunks
streamed to UI

------------------------------------------------------------------------

# 12. Event System Internal Wiring

eventBus.emit(type, payload):

1.  Insert into live_feed_events table
2.  Broadcast via WebSocket
3.  Update agent status cache
4.  If grouped event, attach groupId

All subsystems must emit events for transparency.

------------------------------------------------------------------------

# 13. Dependency Graph (Module-Level)

UI → API Routes → Orchestrator → Runtime → Provider Layer → Tool
Registry → Filesystem → Browser → Terminal → Memory → Voice → Telemetry
→ EventBus → WebSocket Layer

No subsystem directly mutates another without going through defined
interfaces.

------------------------------------------------------------------------

# 14. Safety and Audit Loop

Any of: - file writes - shell execution - config change - skill
registration

Triggers:

1.  diff generation
2.  audit log insertion
3.  event emission
4.  optional rollback capability

------------------------------------------------------------------------

# 15. Operational Guarantees

-   All calls observable
-   No silent side effects
-   All namespaces scoped
-   All tokens encrypted
-   All dangerous actions gated
-   All provider calls logged

------------------------------------------------------------------------

# End of Deep Wiring Blueprint
