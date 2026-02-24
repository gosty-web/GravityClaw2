# Gravity Claw --- Backend Architecture Specification

## Complete Server Architecture, Data Flow, and Infrastructure Model

This document defines the full backend architecture of Gravity Claw,
including API structure, routing system, database schemas,
authentication and permission model, rate limiting, background workers,
storage systems, queue architecture, logging, monitoring, DevOps
structure, and frontend integration flow.

This is an implementation-grade backend blueprint.

------------------------------------------------------------------------

# 1. Backend Technology Stack

Core Runtime: - Node.js 20+ - TypeScript (strict mode) - Next.js (App
Router API routes)

Database: - SQLite (better-sqlite3) for primary data store - FTS5 for
full-text search - Vector DB (Chroma or LanceDB local)

Real-Time Layer: - Native WebSocket server - Server-Sent Events (SSE)
for streaming responses

Workers: - Node worker threads - Child processes for sandboxed execution
(Forge) - Cron scheduler for heartbeat + cleanup

Security: - AES-256-GCM encryption - PBKDF2 key derivation -
node-machine-id for hardware binding

------------------------------------------------------------------------

# 2. API Structure

All APIs are under `/api`.

Structure:

/api/ agents/ agency/ teams/ conversations/ providers/ tools/ voice/
forge/ workspace/ auth/ telemetry/

All routes validate input using zod schemas.

------------------------------------------------------------------------

# 3. Core Routes

## Agents

GET /api/agents\
POST /api/agents\
DELETE /api/agents/{agentId}\
POST /api/agents/{agentId}/message\
GET /api/agents/{agentId}/state

## Agency

POST /api/agency\
GET /api/agency\
POST /api/agency/{agencyId}/task\
GET /api/agency/{agencyId}/tasks

## Teams

POST /api/teams\
GET /api/teams/{teamId}\
POST /api/teams/{teamId}/message

## Conversations

GET /api/conversations\
GET /api/conversations/{conversationId}\
POST /api/conversations/{conversationId}/stream

## Providers

GET /api/providers\
POST /api/providers/configure\
POST /api/providers/auth/google/initiate\
GET /api/providers/auth/google/status

## Tools

POST /api/tools/{toolName}/invoke

## Voice

POST /api/voice/transcribe\
POST /api/voice/speak

## Forge

POST /api/forge/trigger\
GET /api/forge/status

------------------------------------------------------------------------

# 4. Database Schema Overview

Primary tables:

agents workspaces agency_workspaces team_workspaces team_members
conversations conversation_messages memory_entries live_feed_events
terminal_sessions terminal_history agency_tasks scheduled_tasks skills
audit_log

All tables use UUID primary keys.

Relationships:

workspace 1:N agents\
agency_workspace 1:N team_workspaces\
team_workspace 1:N team_members\
conversation 1:N conversation_messages\
workspace 1:N memory_entries

All foreign keys enforced via constraints.

------------------------------------------------------------------------

# 5. Auth & Permissions

## Local Token Authentication

-   Backend generates AUTH_TOKEN at first launch
-   All requests must include Authorization header
-   WebSocket handshake validates token

## Role Model

Single-user system by default.

Permission scopes: - admin (default) - restricted (future extension)

## Tool Permissions

Each workspace has: - allowListTools - blockListTools -
requireConfirmationForRiskLevel

------------------------------------------------------------------------

# 6. Rate Limiting

Implemented via in-memory token bucket.

Applied to: - /voice endpoints - tool invocation endpoints - provider
calls - login attempts

Default: - 60 requests per minute per route group

WebSocket rate limiting enforced for message spam.

------------------------------------------------------------------------

# 7. Background Workers

## Worker Types

1.  Heartbeat Worker
    -   Checks stalled tasks
    -   Emits heartbeat.tick
2.  Memory Evolution Worker
    -   Summarizes old memory
    -   Prunes low-value entries
3.  Live Feed Cleanup Worker
    -   Prunes events beyond 10,000 per workspace
4.  Forge Sandbox Worker
    -   Runs isolated skill generation process
5.  Provider Health Monitor
    -   Pings provider endpoints
    -   Updates provider health status

------------------------------------------------------------------------

# 8. Storage Systems

Primary Storage: - SQLite database file

File Storage: data/ workspaces/ browser-profiles/ auth/ audit-diffs/

Browser profiles stored per agent. OAuth tokens encrypted under
data/auth.

Vector Storage: - Local Chroma DB directory

------------------------------------------------------------------------

# 9. Queue Systems

In-memory queue for: - Agent iteration scheduling - Tool execution
jobs - Forge tasks

Future extension: - Redis-based distributed queue (optional)

Queue Flow:

enqueue task\
→ worker picks job\
→ execute\
→ emit event\
→ persist state

------------------------------------------------------------------------

# 10. Microservice Breakdown (Logical)

Gravity Claw is monolithic but modular.

Logical service boundaries:

1.  Orchestrator Service
2.  Runtime Service
3.  Provider Service
4.  Tool Execution Service
5.  Memory Service
6.  Browser Service
7.  Terminal Service
8.  Voice Service
9.  Forge Service
10. Telemetry Service

Each module communicates through defined interfaces only.

------------------------------------------------------------------------

# 11. Logging System

Structured JSON logs.

Log Levels: - info - warn - error - debug

Logs include: - timestamp - module - eventType - agentId - workspaceId

All tool executions logged. All provider calls logged with token usage.
All errors logged with stack traces.

Audit logs stored separately in audit_log table.

------------------------------------------------------------------------

# 12. Monitoring

Metrics endpoint: GET /metrics

Tracks: - active agents - token usage per provider - memory size - queue
backlog size - provider health - CPU/memory usage

Supports Prometheus scraping.

------------------------------------------------------------------------

# 13. DevOps Structure

Development: - npm run dev (Next.js + WebSocket) - hot reload enabled

Production: - Node server via PM2 or systemd - Docker container
optional - Volume mount for data/

CI/CD: - lint - typecheck - unit tests - build verification

Backups: - nightly DB + data directory snapshot

------------------------------------------------------------------------

# 14. Backend → Frontend Integration

Frontend communicates via:

1.  REST API
    -   CRUD operations
    -   configuration updates
2.  WebSocket
    -   live_feed events
    -   streaming chat tokens
    -   tool confirmation requests
3.  SSE (optional)
    -   streaming model tokens

Flow Example:

Frontend POST /api/agents/{id}/message\
→ Orchestrator\
→ Runtime\
→ Provider\
→ Tool\
→ Memory\
→ emit live_feed_event\
→ WebSocket pushes event\
→ UI updates state store

------------------------------------------------------------------------

# 15. Data Flow Model

User Input → API route validation → Orchestrator routing → Agent runtime
iteration → Provider call → Tool execution → Memory persistence → DB
commit → Event emission → WebSocket broadcast → Frontend state update

State Persistence:

-   Conversations stored in SQLite
-   Memory stored in SQLite + vector DB
-   Browser sessions stored on disk
-   Terminal sessions stored in DB
-   OAuth tokens encrypted on disk

No transient critical state is lost on restart.

------------------------------------------------------------------------

# 16. Persistence Guarantees

On server restart:

-   Agents reload from DB
-   Conversations persist
-   Browser profiles persist
-   Terminal sessions restored
-   Memory namespaces preserved
-   Scheduled tasks resume

------------------------------------------------------------------------

# End of Backend Architecture Specification
