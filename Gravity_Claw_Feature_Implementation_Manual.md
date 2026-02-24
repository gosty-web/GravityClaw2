# Gravity Claw --- Feature Implementation Manual

## Complete Feature Catalog with Technical Implementation Details

This document enumerates every major feature of Gravity Claw and
explains:

-   What the feature does
-   How it is implemented technically
-   Backend dependencies
-   Required services
-   Required API endpoints
-   Required UI components
-   Database/storage impact

This document serves as the engineering implementation reference.

------------------------------------------------------------------------

# 1. Agent Creation & Management

## Feature Description

Allows users to spawn, configure, pause, and delete AI agents within a
workspace.

## Technical Implementation

Backend: - POST /api/agents → creates agent record - Inserts into agents
table - Initializes default config JSON - Emits agent.spawned event

Agent runtime instantiated lazily on first message.

Database: - agents table - workspaces table (FK)

Dependencies: - Orchestrator module - Agent Runtime module - EventBus

Required Services: - SQLite - WebSocket server

UI Components: - AgentsPage - CreateAgentModal - AgentCard -
AgentDetailTabs

------------------------------------------------------------------------

# 2. Agent Chat System

## Feature Description

Allows conversation between user and agent with streaming responses.

## Technical Implementation

Backend: - POST /api/agents/{agentId}/message - Validates token - Calls
GlobalOrchestrator.routeMessage() - Runtime.runIteration() -
ProviderAdapter.callChat() - Streams tokens via SSE/WebSocket

Database: - conversations - conversation_messages

Dependencies: - Provider adapters - Memory engine - Tool registry

Required Services: - WebSocket server - Selected model provider

UI Components: - ChatPanel - MessageList - StreamingMessage -
TokenIndicator

------------------------------------------------------------------------

# 3. Multi-Agent Delegation (agent_send)

## Feature Description

Agents communicate with other agents to complete tasks collaboratively.

## Technical Implementation

Backend: - Tool: agent_send -
Orchestrator.deliverMessage(targetAgentId) - Target agent enqueues
message

Database: - conversation_messages - live_feed_events

Dependencies: - Orchestrator - Runtime state machine

Required Services: - In-memory queue

UI Components: - AgentTabs - GroupChatView - CanvasGraph

------------------------------------------------------------------------

# 4. Agency & Team System

## Feature Description

Create hierarchical agencies composed of teams and agents for complex
missions.

## Technical Implementation

Backend: - POST /api/agency - POST /api/agency/{agencyId}/task -
AgencyOrchestrator.decomposeGoal() - TeamOrchestrator.assignToMember()

Database: - agency_workspaces - team_workspaces - team_members -
agency_tasks

Dependencies: - Provider adapter (for task decomposition) - Orchestrator

Required Services: - SQLite - WebSocket

UI Components: - AgencyPage - TeamBoard - AgencyTaskList - CanvasView

------------------------------------------------------------------------

# 5. Memory System (RAG)

## Feature Description

Persistent short-term and long-term memory with retrieval-augmented
generation.

## Technical Implementation

Backend: - memory.write() - memory.search() - Embedding generation via
provider - SQLite FTS5 query - Vector similarity query

Database: - memory_entries - FTS5 virtual tables

Dependencies: - Embedding-capable provider - Vector DB

Required Services: - SQLite - Chroma or LanceDB

UI Components: - MemoryTab - MemoryInspectorPanel

------------------------------------------------------------------------

# 6. Tool Execution System

## Feature Description

Allows agents to invoke tools (filesystem, terminal, browser, etc.)

## Technical Implementation

Backend: - POST /api/tools/{toolName}/invoke - ToolRegistry.execute() -
Schema validation via zod - Permission check - Execute tool
implementation

Database: - live_feed_events - audit_log

Dependencies: - Tool registry - Permission system

Required Services: - WebSocket - Filesystem access

UI Components: - ConfirmToolExecutionModal - ToolLogsPanel

------------------------------------------------------------------------

# 7. Persistent Browser Automation

## Feature Description

Agents control a persistent Playwright browser per agent.

## Technical Implementation

Backend: - Tool: browser_navigate -
Playwright.launchPersistentContext() - Screenshot endpoint - Session
stored under data/browser-profiles/

Database: - live_feed_events

Dependencies: - Playwright - BrowserManager module

Required Services: - Headless Chromium

UI Components: - BrowserPreviewPanel - BrowserControls

------------------------------------------------------------------------

# 8. Persistent Terminal

## Feature Description

Agents execute shell commands via persistent terminal session.

## Technical Implementation

Backend: - Tool: terminal_execute - node-pty spawn - Store output in
terminal_history

Database: - terminal_sessions - terminal_history

Dependencies: - node-pty - Permission layer

Required Services: - Host shell access

UI Components: - TerminalPanel (xterm.js) - CommandHistoryView

------------------------------------------------------------------------

# 9. Forge (Autonomous Skill Creation)

## Feature Description

Agent generates and registers new skills automatically.

## Technical Implementation

Backend: - POST /api/forge/trigger - Forge.run() - Sandbox process
spawn - Test harness execution - Skill registration in skills table

Database: - skills - audit_log

Dependencies: - Sandbox container or child process - Provider (code
generation model)

Required Services: - Isolated runtime - File write permissions

UI Components: - ForgeStatusPanel - ForgeReviewModal

------------------------------------------------------------------------

# 10. Voice Mode

## Feature Description

Voice input and output support.

## Technical Implementation

Backend: - POST /api/voice/transcribe - Whisper transcription - Tool:
speak → ElevenLabs API

Database: - live_feed_events

Dependencies: - Whisper (API or local) - ElevenLabs API

Required Services: - Audio streaming

UI Components: - VoiceRecorderButton - AudioPlaybackComponent

------------------------------------------------------------------------

# 11. Provider Management

## Feature Description

Configure and manage multiple AI model providers.

## Technical Implementation

Backend: - GET /api/providers - POST /api/providers/configure - OAuth
flow endpoints - Token encryption (AES-256-GCM)

Database: - providers table

Dependencies: - Encryption module - OAuth handler

Required Services: - External provider APIs

UI Components: - ProvidersPage - OAuthModal - ProviderStatusCard

------------------------------------------------------------------------

# 12. Live Feed & Observability

## Feature Description

Real-time system activity visualization.

## Technical Implementation

Backend: - eventBus.emit() - Insert into live_feed_events - Broadcast
via WebSocket

Database: - live_feed_events

Dependencies: - EventBus - WebSocket

Required Services: - Persistent DB

UI Components: - LiveFeedPanel - FeedFilters - CanvasGraph

------------------------------------------------------------------------

# 13. Authentication System

## Feature Description

Local token-based authentication.

## Technical Implementation

Backend: - AUTH_TOKEN in .env - Validate Authorization header -
WebSocket handshake validation

Database: - None (single token model)

Dependencies: - Middleware layer

Required Services: - Secure environment variables

UI Components: - LoginPage - AuthGuardWrapper

------------------------------------------------------------------------

# 14. Rate Limiting

## Feature Description

Protects against abuse and spam.

## Technical Implementation

Backend: - In-memory token bucket - Middleware applied per route group

Database: - None

Dependencies: - Request middleware

Required Services: - In-memory store

UI Components: - RateLimitWarningToast

------------------------------------------------------------------------

# 15. Monitoring & Metrics

## Feature Description

Operational metrics and system health.

## Technical Implementation

Backend: - GET /metrics - Aggregates provider usage, agent count, queue
size

Database: - telemetry data stored in memory + logs

Dependencies: - Telemetry module

Required Services: - Prometheus-compatible metrics endpoint

UI Components: - DashboardMetricsCard - ProviderHealthWidget

------------------------------------------------------------------------

# 16. Workspace Export & Backup

## Feature Description

Export full workspace snapshot.

## Technical Implementation

Backend: - POST /api/workspace/export - Archive DB + workspace files

Database: - All workspace-scoped tables

Dependencies: - File archiver module

Required Services: - Filesystem write access

UI Components: - ExportWorkspaceButton - BackupStatusModal

------------------------------------------------------------------------

# Feature Dependency Matrix Summary

Every feature depends on:

-   Orchestrator
-   Runtime
-   EventBus
-   SQLite persistence
-   WebSocket streaming

Optional features add:

-   Playwright (browser)
-   node-pty (terminal)
-   Vector DB (memory RAG)
-   Whisper (voice input)
-   ElevenLabs (voice output)
-   OAuth providers

------------------------------------------------------------------------

# End of Feature Implementation Manual
