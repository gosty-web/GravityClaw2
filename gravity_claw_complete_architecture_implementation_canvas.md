# Gravity Claw — Complete Architecture & Implementation

> A single, exhaustive technical blueprint for a local-first, multi-agent AI operating system. This canvas expands and unifies the uploaded feature lists into a complete, implementation-ready specification. It is intentionally detailed, covering every subsystem, schema, API, tool contract, security rule, deployment recipe, and implementation checklist.

---

# 1 Executive summary

Gravity Claw is a local-first AI operating system for building, running, and observing autonomous agents. It combines:

- a secure orchestrator and agent runtime
- a developer-grade tool registry and autonomous forge
- persistent browser and terminal environments per agent
- a hierarchical workspace/team/agency model
- multimodal memory with vector search
- full observability: live activity feed, universal canvas, mission control
- voice and telephony

Goals for this document:

- remove ambiguity
- provide exact API and schema contracts
- list tools and integrations with configuration details
- give a phased implementation plan with verification criteria

Non-goals:

- commercial SaaS features
- multi-tenant cloud account management

---

# 2 Design principles (guiding constraints)

1. Local-first security. Secrets never leave the host unless explicitly configured.
2. Modular composition. Clear boundaries and pluggable providers.
3. Observable execution. Every action emits events and diffs.
4. Sandboxed self-modification. Forge changes are validated in a sandbox only.
5. Deterministic core behavior. Reasoning and tool execution are auditable.
6. Worker safety: explicit confirmations for high-risk tools.

---

# 3 System topology (textual diagram)

User Interfaces
- Telegram Adapter (long-polling)
- Local Web UI (Next.js) with WebSocket

Control Plane
- Global Orchestrator
- Agency Orchestrator
- Team Orchestrator
- Agent Runtime Manager
- Event Dispatcher (WebSocket bus)

Execution
- Agent runtimes (isolated processes)
- Tool Registry (pluggable tool adapters)
- Provider adapters (OpenAI, Anthropic, Gemini, Grok, Ollama, OpenRouter, etc.)
- Forge (auto skill generation sandbox)
- Browser Engine (Playwright persistent contexts)
- Terminal Engine (node-pty)
- Filesystem Engine (scoped workspaces)
- Voice Engine (Whisper + ElevenLabs)

Persistence
- SQLite (primary) with FTS5
- Local vector DB (Chroma / LanceDB) or Pinecone optional
- File store under `data/`
- Encrypted auth store `data/auth/`
- Audit diffs under `data/audit-diffs/`

---

# 4 Component specs

## 4.1 Orchestrator (global)

Responsibilities:
- route inbound messages to the correct workspace and agent
- manage lifecycle (spawn/pause/terminate) of agents
- inject SOUL.md into agent system prompt at runtime
- enforce iteration and reflection limits
- coordinate multi-agent workflows and mesh jobs
- upgrade agent bindings and apply workspace policies

API summary (internal):
- `orchestrator.spawnAgent(agentSpec)` -> agentId
- `orchestrator.terminateAgent(agentId)`
- `orchestrator.routeMessage({workspaceId, agentId, userMessage})`
- `orchestrator.delegateTask({fromAgent, toAgent, task})`
- events: `agent.spawned`, `agent.terminated`, `delegation.sent`, `delegation.completed`

Operational rules:
- orchestrator must not call provider APIs directly; it delegates provider calls to Agent Runtime via Provider Adapter.
- orchestrator maintains agent registry and health checks.

## 4.2 Agency and Team Orchestrators

- Agency orchestrator manages team topology, mission bootstrap, escalate stalled tasks.
- Team orchestrator routes intra-team messages, runs team discussion rounds, merges outputs.

Public API examples:
- `agency.bootstrap(mission, teamConfigs)`
- `agency.assignTask(task, teamId)`
- `team.discuss(topic, rounds)`

## 4.3 Agent Runtime

Data structures per agent:
- `agentId`, `workspaceId`, `soulOverlay` (SOUL.md), `config` (provider, model, temperature), `memoryNamespace`.

Runtime loop pseudocode:
```
for iter in 1..maxIterations:
  context = assembleContext(shortTermMemory, longTermMemory, conversation, tools)
  modelResponse = providerAdapter.callChat(context, params)
  parseResponse(modelResponse)
  if containsToolCall:
    runToolCall(toolName, args)
  if reflectionNeeded:
    runReflection()
  if completed:
    break
```

Key features:
- context assembler with RAG (vector + FTS results)
- reflection loop that runs on failure or low-confidence outputs
- tool access registry enforcing allow/block lists per workspace
- iteration and token accounting emitted to telemetry

WebSocket events emitted by runtime:
- `agent.thinking`, `agent.iteration.complete`, `agent.reflection.triggered`, `tool.called`, `tool.completed`, `tool.failed`, `memory.read`, `memory.write`, `provider.called`

## 4.4 Provider Abstraction

Interface for each provider adapter:
```
interface ProviderAdapter {
  id: string
  callChat(messages, options): Promise<ChatResponse>
  callEmbedding(texts): Promise<Embedding[]>
  supportsStreaming: boolean
  models(): Promise<ModelInfo[]>
}
```

Adapters to implement initially:
- `openai.ts` (GPT-5.2 family)
- `google-gemini.ts` (OAuth + API key flows)
- `anthropic.ts`
- `xai.ts` (Grok)
- `groq.ts`
- `openrouter.ts`
- `ollama.ts` (local)
- `deepseek.ts`

Failover behavior:
- registry has ordered provider/model list per workspace.
- on transient error or throttling, failover to next provider.
- emit `provider.failover` with reason and stats.

Security:
- adapters must not log raw API keys
- adapters must report token usage to telemetry

## 4.5 Tool Registry

- Tools are registered with a schema: `{name, description, parametersSchema, riskLevel, requiresConfirmation}`
- Tool execution pipeline:
  1. validate params
  2. check workspace/agent allowlist
  3. require confirmation if dangerous
  4. run tool in sandbox or designated runner
  5. persist logs and diffs

Builtin tool categories:
- filesystem (read/write/list/search)
- shell (execute in node-pty)
- browser (Playwright wrappers)
- web_search (SerpAPI / Brave / DuckDuckGo)
- embeddings/memory tools
- team/agency tools (team_message, agency_report)
- schedule/scheduler
- agent_send (agent-to-agent)
- speak (TTS)

Risk levels: `low`, `medium`, `high`, `dangerous`.

## 4.6 Forge (autonomous skill creator)

Trigger conditions:
- UnknownTask
- ToolFailure
- User request `/forge`

Forge pipeline:
1. Analyze failure and identify missing capability
2. Research: fetch API docs, code examples, test snippets
3. Generate proto-skill code in temporary sandbox repo
4. Run test harness (unit tests + integration smoke tests) inside sandbox
5. If tests pass, formalize into skill package with wrappers and schema
6. Register skill in tool registry as `skill.{name}` with audit log
7. Store source, training artifacts, and references in skill vault and vector DB

Sandbox rules:
- sandbox runs in separate container/process
- network access allowed only to whitelisted hosts (docs, API endpoints)
- no access to host secrets or production workspace
- human review gate optional but recommended for `dangerous` skills

## 4.7 Memory system

Stores:
- SQLite primary store with FTS5 index
- Vector store (Chroma local by default; optional Pinecone syncing)

Namespaces:
- `{workspaceId}:global`
- `{workspaceId}:team:{teamId}`
- `{workspaceId}:agent:{agentId}`

Types:
- short_term (session-scoped)
- long_term (persistent facts)
- multimodal (images/audio/docs)
- archival (cold storage)

APIs:
- `memory.write(namespace, entry)`
- `memory.search(namespace, query, limit)` → runs FTS and vector search, merge
- `memory.evolve()` → runs summarization, deduplication, decay

Embedding pipeline:
- choose an embeddings provider per workspace
- chunk text with 500 token windows with overlap
- store vectors with metadata and file refs

## 4.8 Browser engine (Playwright)

Per-agent persistent context stored under `data/browser-profiles/{agentId}`.

AgentBrowser interface (key methods):
- `initialize(agentId)`
- `navigate(url)`
- `click(selector)`
- `type(selector, text)`
- `screenshot()` -> base64 PNG
- `extract(selector)` -> text
- `close()`

Security:
- no default navigation to local network addresses (configurable)
- evaluate script only in read-only sandbox unless explicit confirmation
- Profile wipe and domain session clearing endpoints with confirmation

UI:
- BrowserPreviewPanel requests `GET /api/agents/{agentId}/browser/screenshot` and updates at configurable interval

## 4.9 Terminal engine (node-pty)

Persistent PTY per agent.

AgentTerminal methods:
- `spawn(shell)`
- `execute(command, timeout)` -> returns stdout/stderr/exitCode
- `write(input)`
- `resize(cols, rows)`
- `getHistory(limit)`

Persistence:
- terminal_sessions table stores pid, shell, cwd
- terminal_history stores executed commands and output snippets

Security:
- shell_exec tool runs through allowlist and confirmation gates

## 4.10 Voice stack

- Inbound STT: Whisper (OpenAI) or local Whisper.cpp
- Outbound TTS: ElevenLabs streaming API
- Telegram voice support and Twilio outbound calls optional

APIs:
- `POST /api/voice/transcribe` -> returns transcript
- `POST /api/voice/speak` -> returns audio stream URL or chunks

Latency: stream audio via WebSocket for low-latency playback

---

# 5 Data model and SQL schemas (core)

Include these tables as immediate migrations.

## conversations
```sql
CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  agent_id TEXT NOT NULL,
  mode TEXT NOT NULL DEFAULT 'direct',
  title TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  message_count INTEGER NOT NULL DEFAULT 0,
  last_message_preview TEXT
);
```

## conversation_messages
```sql
CREATE TABLE IF NOT EXISTS conversation_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  role TEXT NOT NULL,
  agent_id TEXT,
  content TEXT NOT NULL,
  tool_calls TEXT,
  metadata TEXT,
  created_at INTEGER NOT NULL
);
```

## live_feed_events
```sql
CREATE TABLE IF NOT EXISTS live_feed_events (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  agent_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  icon TEXT NOT NULL,
  title TEXT NOT NULL,
  detail TEXT,
  metadata TEXT,
  level TEXT NOT NULL DEFAULT 'info',
  group_id TEXT,
  created_at INTEGER NOT NULL
);
```

## memory_entries (simplified)
```sql
CREATE TABLE IF NOT EXISTS memory_entries (
  id TEXT PRIMARY KEY,
  namespace TEXT NOT NULL,
  type TEXT NOT NULL,
  content TEXT NOT NULL,
  summary TEXT,
  embeddings_id TEXT,
  metadata JSON,
  access_count INTEGER DEFAULT 0,
  last_accessed INTEGER,
  created_at INTEGER NOT NULL
);
```

## terminal_sessions, terminal_history — see earlier section

Other tables: mission_tasks, mission_task_events, agency_workspaces, team_workspaces, team_members, scheduled_tasks, providers, provider_tokens (encrypted store reference), skills, audit_log

Notes:
- All JSON columns stored as TEXT in SQLite but validated by zod on write.
- FTS5 virtual tables must be created alongside memory_entries for full-text search.

---

# 6 API surface (representative endpoints)

All APIs under `/api` and protected by runtime auth token for local use.

Core endpoints:
- `GET /api/agents` — list agents
- `POST /api/agents` — create agent
- `POST /api/agents/{agentId}/message` — send user message
- `GET /api/conversations` — list conversations
- `GET /api/conversations/{id}/messages` — paginate messages
- `POST /api/tools/{toolName}/invoke` — call a tool
- `GET /api/providers` — list configured providers
- `POST /api/providers/auth/google/initiate` — start OAuth PKCE
- `GET /api/agents/{agentId}/browser/screenshot` — snapshot
- `POST /api/voice/transcribe` — upload audio and return transcript
- `POST /api/forge/trigger` — manual forge run
- `GET /api/livefeed?workspaceId=` — paginated feed

WebSocket events:
- `connect`/`disconnect`
- `live_feed_event` (push of live_feed_events)
- `agent_status` updates
- `sse:chat:{conversationId}` for streaming chat tokens

Auth:
- local `AUTH_TOKEN` used for API and WebSocket connection. UI stores token in local storage.

---

# 7 Tool contracts (detailed examples)

### browser_navigate
```json
{
  "name": "browser_navigate",
  "description": "Navigate the agent browser to a URL.",
  "parameters": {"url": "string", "wait_for": "load|networkidle|domcontentloaded"}
}
```

Preconditions: workspace allows browser automation. Postconditions: emits `browser.navigated`.

### terminal_execute
```json
{
  "name": "terminal_execute",
  "parameters": {"command":"string","timeout_ms":"number","cwd":"string"}
}
```
Requires: explicit allowlist or confirmation. Emits `terminal.command` and `terminal.output`.

### file_write
- validates path under workspace root
- writes diff to `data/audit-diffs/` and emits `file.write`

### agent_send
- `target_agent_id`, `message`, `await_response`.
- used for agent-to-agent synchronous or asynchronous comms.

### speak
- `text`, `voice_id`
- returns streaming URL for audio and sends message to chat as well

---

# 8 Security and threat model (detailed)

Threats considered:
- accidental exfiltration of secrets
- tool misuse (rm -rf, privileged shell commands)
- provider key leakage
- malicious skill generation via Forge

Mitigations:
1. Secrets stored encrypted using AES-256-GCM. Key derived from machine-id + salt in `.env`.
2. All tool calls that touch host filesystem, execute shell, or evaluate scripts require either:
   - explicit per-workspace allowlist, or
   - user confirmation (UI confirmation queue), or
   - pre-approved automation policy for trusted agents.
3. Forge sandbox: no access to production workspaces or auth store.
4. Audit trail: every sensitive action stored in `audit_log` with hash chaining.
5. Rate limiting on endpoints that can be abused (voice, browser automation).
6. CORS default deny; in development only `localhost` allowed.
7. Twilio webhook signatures validated.
8. UI masking of API keys and only showing last 4 characters.
9. Model failover logs and temporary deprioritization for flapping providers.

Emergency controls:
- global pause toggle that stops all agent iterations
- revoke OAuth tokens from UI
- workspace quarantine that freezes all agents and prevents external networking

---

# 9 Deployment and operations

## 9.1 Supported deployment modes
- Local dev: `npm install && npm run dev`
- Docker: image builds with Node 20, Playwright installed, volume mounts for `data/`
- VPS: systemd unit that runs Node server and optional docker sidecar for Forge sandbox
- Railway/Cloud run: use persistent volume for `data/` and ensure `AUTH_ENCRYPTION_SALT` set

## 9.2 Required processes
- main web server (Next.js) with API + WebSocket
- worker pool for forge sandboxes (containerized)
- cron/heartbeat worker
- optional background process for Pinecone sync

## 9.3 Backup and restore
- backup `data/` directory and SQLite DB nightly
- export/import workspace via `POST /api/workspace/export` and `POST /api/workspace/import`

## 9.4 Monitoring
- expose metrics endpoint `/metrics` (Prometheus format) for: active agents, queues, provider failures, token usage

---

# 10 Folder structure (initial repo layout)

```
gravity-claw/
├── app/ (Next.js UI)
├── src/
│  ├── core/
│  │  ├── orchestrator/
│  │  ├── runtime/
│  │  ├── providers/
│  │  ├── tools/
│  │  ├── memory/
│  │  ├── browser/
│  │  ├── terminal/
│  │  ├── forge/
│  │  └── telemetry/
│  ├── ui/
│  └── api/
├── scripts/
├── data/
│  ├── workspaces/
│  ├── browser-profiles/
│  ├── auth/
│  └── audit-diffs/
├── docs/
├── .env.example
├── package.json
└── README.md
```

---

# 11 Implementation roadmap (phases, with exact deliverables)

Phase 0 — research & scaffolding
- produce architecture summary (this canvas)
- create repo with folder structure and CI

Phase 1 — Core runtime
- DB migrations for core tables
- provider registry + one adapter (OpenAI) with hot-swap
- basic agent runtime loop, conversation persistence
- minimal web UI: agent list, chat, live feed
- tests: unit for provider adapter and runtime loop

Phase 2 — Tools & Persistence
- filesystem tool, terminal tool (safe), browser tool (read-only), web search
- conversation streaming SSE
- live feed persistence
- basic memory write & search (FTS)

Phase 3 — Agents & Workspaces
- agency/team model, workspace scoping enforced
- agent spawning, sub-agent lifecycle and tabs
- canvas D3 graph and live timeline
- persistent Playwright profiles per agent

Phase 4 — Forge, Voice, Proactive
- forge sandbox + prototype skill lifecycle
- whisper transcription, ElevenLabs TTS, talk mode
- heartbeat, scheduler, proactive recommendations

Phase 5 — Hardening & Docs
- OAuth flows (Google PKCE, GitHub device), encrypted token store
- audit log hash chain, rate limits, policy gates
- DEVLOG, GRAVITY_CONTEXT.md, DEVELOPER_GUIDE.md autoupdate
- full E2E verification checks

Phase 6 — polish & extend
- pinecone/chroma vector sync, Ollama integration, OpenRouter
- additional providers per list
- performance tuning and usability polish

Each phase ends with a verification checklist; run `npm run check` and `npm run build` before marking complete.

---

# 12 Verification checklists (detailed)

For each major feature, include acceptance criteria, tests to run, and manual validation steps. Example: Browser tool

Acceptance criteria:
- `browser_navigate` returns page title and URL
- `browser_screenshot` returns valid PNG base64
- Profile persists across server restart

Unit tests:
- mock Playwright and validate navigation calls

Integration tests:
- end-to-end: spawn agent, call `browser_navigate('https://example.com')`, verify screenshot present

Manual:
- open Canvas, open agent node, open browser preview and verify live screenshot

(Include similar checklists for terminal, voice pipeline, forge, memory evolution, mesh workflows.)

---

# 13 Developer guidelines and conventions

- TypeScript strict mode
- zod for runtime schema validation on all API inputs
- all DB writes via a single `db` module that emits events to live feed
- tests: jest for unit, playwright for integration
- linting: eslint + prettier
- all feature branches must include migration scripts and DEVLOG entry

Naming conventions:
- files: kebab-case
- classes: PascalCase
- functions: camelCase
- env vars: UPPER_SNAKE

---

# 14 Files to generate automatically on first run

- `GRAVITY_CONTEXT.md` — canonical architecture snapshot
- `DEVLOG.md` — chronological changes
- `DEVELOPER_GUIDE.md` — API and extension docs
- `SOUL.md` — default agent persona template

Each file must be written with a diff entry appended to `data/audit-diffs/`.

---

# 15 Final notes and next actions

- This canvas is intentionally exhaustive but must be converted into incremental PRs.
- Start with Phase 1 deliverables and ensure `npm run dev` boots a minimal, working system.
- Use `data/` as authoritative runtime storage and never commit it.

If you want, I will now:
1. scaffold the repository structure and generate initial migration SQL + `package.json` (fully wired, not placeholders), or
2. produce a phase-1 implementation plan with exact file-level TODO-to-PR mapping and initial code stubs that are runnable.

Pick 1 or 2 and I will create the artifacts. No half-steps.

---

*Canvas created by the Gravity Claw architecture generator.*

