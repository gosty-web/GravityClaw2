# Gravity Claw --- System Integration Map

## Complete Cross-Layer Integration Blueprint

This document explains how the entire Gravity Claw system works together
as a unified architecture.

It covers:

-   Frontend ↔ Backend interaction
-   Feature-to-database mapping
-   Full request lifecycle
-   Authentication lifecycle
-   User journey flow
-   Admin flow
-   End-to-end system state behavior

This document describes how every layer connects.

------------------------------------------------------------------------

# 1. High-Level System Overview

Gravity Claw consists of:

Frontend (Next.js + React) ↕ Backend (Node.js + API + WebSocket) ↕
Execution Layer (Orchestrator + Runtime + Tools) ↕ Persistence Layer
(SQLite + Vector DB + File System) ↕ External Services (Model Providers,
ElevenLabs, OAuth, etc.)

All system behavior flows through these layers in a controlled and
observable way.

------------------------------------------------------------------------

# 2. Frontend ↔ Backend Interaction Model

## 2.1 Communication Channels

1.  REST API (HTTP)
    -   CRUD operations
    -   Configuration updates
    -   Data retrieval
2.  WebSocket
    -   Live feed events
    -   Streaming model tokens
    -   Tool confirmation prompts
    -   Agent status updates
3.  Server-Sent Events (Optional)
    -   Streaming chat responses

Frontend never directly manipulates backend state. All state mutation
flows through validated API routes.

------------------------------------------------------------------------

# 3. Request Lifecycle (Detailed)

## Example: User Sends Message to Agent

Step 1 --- Frontend User submits message in Chat UI.

Frontend: - Updates optimistic UI state - Sends POST request: POST
/api/agents/{agentId}/message

Step 2 --- API Route - Validate AUTH_TOKEN - Validate payload with zod -
Pass to GlobalOrchestrator.routeMessage()

Step 3 --- Orchestrator - Validate workspace + agent - Load agent
configuration - Create or fetch conversation - Enqueue runtime iteration

Step 4 --- Agent Runtime - Emit agent.thinking - Assemble context -
Query memory - Call ProviderAdapter - Parse response - Execute tool if
required - Persist conversation message - Write memory if needed - Emit
agent.iteration.complete

Step 5 --- Persistence - Insert into conversation_messages - Insert into
live_feed_events - Update memory_entries - Store embeddings

Step 6 --- WebSocket Push - Push live_feed_event - Push streaming token
chunks

Step 7 --- Frontend - liveFeedStore updates - conversation UI updates -
agent status indicator updates

Lifecycle complete.

------------------------------------------------------------------------

# 4. Feature → Database Mapping

## Agents

Feature: Spawn Agent\
Tables: - agents - workspaces

Feature: Agent Chat\
Tables: - conversations - conversation_messages - memory_entries

Feature: Agent Settings\
Tables: - agents (config JSON)

------------------------------------------------------------------------

## Agency & Teams

Feature: Create Agency\
Tables: - agency_workspaces

Feature: Create Team\
Tables: - team_workspaces - team_members

Feature: Agency Task\
Tables: - agency_tasks - team_messages

------------------------------------------------------------------------

## Live Feed

Feature: Activity Feed\
Table: - live_feed_events

Every tool execution, provider call, memory access inserts a row here.

------------------------------------------------------------------------

## Memory System

Feature: Long-Term Memory\
Table: - memory_entries

Feature: Vector Embeddings\
Storage: - Local vector DB directory

------------------------------------------------------------------------

## Terminal

Feature: Persistent Terminal\
Tables: - terminal_sessions - terminal_history

------------------------------------------------------------------------

## Browser

Feature: Persistent Browser Sessions\
Storage: - data/browser-profiles/{agentId}

------------------------------------------------------------------------

## OAuth Providers

Feature: Google OAuth\
Storage: - data/auth/google-oauth.json (encrypted)

------------------------------------------------------------------------

# 5. Authentication Lifecycle

## First Launch

1.  Backend generates AUTH_TOKEN
2.  Token stored in .env
3.  Frontend login page prompts for token

## Login Flow

1.  User enters token
2.  Token stored in localStorage
3.  All API requests include Authorization header
4.  Backend validates token per request

## WebSocket Auth

1.  WebSocket connection includes token
2.  Backend verifies before accepting connection

## OAuth (Provider Authentication)

1.  User initiates OAuth from Providers page
2.  Backend generates PKCE challenge
3.  Browser redirected to provider
4.  Provider returns auth code
5.  Backend exchanges for access_token
6.  Token encrypted and stored
7.  Provider status updated in DB

------------------------------------------------------------------------

# 6. User Journey Flow

## Normal User Flow

1.  Login with AUTH_TOKEN
2.  Land on Dashboard
3.  Spawn Agent
4.  Chat with Agent
5.  Observe live feed updates
6.  Use browser or terminal tools
7.  Create Agency
8.  Assign tasks
9.  Monitor Canvas graph

At each step: - State persisted in SQLite - Events emitted - UI updates
in real time

------------------------------------------------------------------------

# 7. Admin Flow

Admin (default user) can:

-   Configure providers
-   Connect OAuth accounts
-   Manage tool allowlists
-   Pause all agents
-   Clear browser sessions
-   Delete workspace
-   Trigger Forge manually
-   View audit logs
-   Export workspace snapshot

Admin actions always:

-   Write audit_log entry
-   Emit live_feed_event
-   Persist config changes

------------------------------------------------------------------------

# 8. Data Flow Across Layers

Frontend Action → API Route Validation → Orchestrator Routing → Runtime
Execution → Tool Execution (optional) → Memory Update → DB Commit →
Event Emission → WebSocket Broadcast → Frontend State Update

No layer bypasses another.

------------------------------------------------------------------------

# 9. State Persistence Model

Persistent Data: - SQLite DB file - Vector DB directory -
data/workspaces - data/browser-profiles - data/auth - audit-diffs

On Restart: - Agents reloaded from DB - Conversations restored - Browser
profiles intact - Terminal sessions reattached - Scheduled tasks resume

No critical execution state lost.

------------------------------------------------------------------------

# 10. Error Handling Flow

Example: Provider Failure

ProviderAdapter throws error → emit provider.error → attempt failover →
if failover success: continue runtime → else: emit
provider.failover_failed → send error response to frontend → show UI
error banner

------------------------------------------------------------------------

# 11. Confirmation Flow for Dangerous Actions

Agent requests terminal_execute

1.  Backend emits tool.confirmation.required
2.  Frontend opens ConfirmToolExecutionModal
3.  User approves
4.  Backend resumes tool execution
5.  Tool executes and logs audit

------------------------------------------------------------------------

# 12. Monitoring and Observability Flow

Subsystem emits event → eventBus.emit() → insert into live_feed_events →
broadcast via WebSocket → persist in DB → visible in Feed and Canvas

Metrics endpoint aggregates: - token usage - active agents - queue
depth - provider health

------------------------------------------------------------------------

# 13. Complete System Interaction Summary

Every feature in Gravity Claw follows this rule:

User → Frontend → API → Orchestrator → Runtime → Tools → Memory → DB →
Event → WebSocket → UI

Authentication gates entry. Authorization gates actions. Persistence
guarantees continuity. Live feed guarantees observability. Audit logs
guarantee accountability.

------------------------------------------------------------------------

# End of System Integration Map
