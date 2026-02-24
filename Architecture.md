# Create the complete System Architecture Blueprint for Gravity Claw

# This is YOUR framework - comprehensive technical specification

architecture_blueprint = """# FILE 2 — SYSTEM ARCHITECTURE BLUEPRINT

## Gravity Claw: Complete Technical Architecture

### Engineer-Ready Implementation Guide

---

**Document Classification:** Technical Architecture Specification  
**Framework:** Gravity Claw  
**Version:** Phase 3 (Master Implementation)  
**Date:** February 2026  
**Status:** Design Complete / Implementation Ready

---

## EXECUTIVE SUMMARY

Gravity Claw is a **local-first, self-hosted AI operating system** for autonomous agents. Unlike OpenClaw's Gateway-centric hub-and-spoke model, Gravity Claw implements a **hierarchical agency architecture** with three distinct tiers: Agency Workspaces (top-level missions), Team Workspaces (specialized squads), and Agent Workspaces (individual execution environments).

**Core Architectural Philosophy:**

- **Deterministic + Probabilistic Hybrid:** Tool execution is deterministic and auditable; reasoning is probabilistic and flexible
- **Security-First by Design:** 9-layer security model learned from OpenClaw's mistakes
- **Observable Everything:** Every action emits events, produces diffs, and leaves audit trails
- **Persistent State:** Agents maintain browser sessions, terminal sessions, and filesystem state across restarts
- **Hierarchical Agency:** Multi-agent coordination through formal team structures, not ad-hoc delegation

**Key Differentiators from OpenClaw:**

1. **Agency Model:** Formal team/workspace hierarchy vs. flat agent list
2. **Persistent Environment:** Per-agent browser, terminal, filesystem vs. stateless execution
3. **Live Observability:** Real-time canvas, mission control, live feed vs. log-based debugging
4. **Forge Integration:** Autonomous skill generation as core feature vs. manual skill creation
5. **Voice Native:** Built-in bidirectional voice vs. text-only foundation
6. **Enterprise Ready:** RBAC, audit trails, compliance features from day one

---

## 1. HIGH-LEVEL ARCHITECTURE

### 1.1 System Topology

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           USER INTERFACE LAYER                               │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │   Telegram   │  │   Web UI     │  │   Voice      │  │   API        │    │
│  │   Adapter    │  │   (Next.js)  │  │   Interface  │  │   (REST)     │    │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘    │
└─────────┼─────────────────┼─────────────────┼─────────────────┼──────────────┘
          │                 │                 │                 │
          └─────────────────┴─────────────────┴─────────────────┘
                                    │
                    ┌───────────────┴───────────────┐
                    │     INTERFACE GATEWAY         │
                    │   (WebSocket Event Bus)       │
                    └───────────────┬───────────────┘
                                    │
┌───────────────────────────────────┼───────────────────────────────────────────┐
│                      CONTROL PLANE (Core Services)                             │
├───────────────────────────────────┼───────────────────────────────────────────┤
│                                   │                                           │
│  ┌───────────────────┐  ┌────────┴────────┐  ┌───────────────────┐           │
│  │ Global            │  │   Agency          │  │   Team            │           │
│  │ Orchestrator      │  │   Orchestrator    │  │   Orchestrator    │           │
│  │                   │  │                   │  │                   │           │
│  │ • Message routing │  │ • Mission mgmt    │  │ • Intra-team      │           │
│  │ • Agent lifecycle │  │ • Team spawning   │  │   coordination    │           │
│  │ • SOUL injection  │  │ • Task routing    │  │ • Shared files    │           │
│  │ • Workspace mgmt  │  │ • Escalation      │  │ • Discussion      │           │
│  └─────────┬─────────┘  └────────┬────────┘  └────────┬─────────┘           │
│            │                       │                      │                     │
│            └───────────────────────┼──────────────────────┘                     │
│                                    │                                           │
│                    ┌───────────────┴───────────────┐                          │
│                    │    Agent Runtime Manager      │                          │
│                    │   (Spawn/Monitor/Terminate)   │                          │
│                    └───────────────┬───────────────┘                          │
│                                    │                                           │
└────────────────────────────────────┼───────────────────────────────────────────┘
                                     │
┌────────────────────────────────────┼───────────────────────────────────────────┐
│                      EXECUTION LAYER (Per-Agent Services)                      │
├────────────────────────────────────┼───────────────────────────────────────────┤
│                                    │                                           │
│         ┌──────────────────────────┴──────────────────────────┐              │
│         │                    Agent Runtime                      │              │
│         │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │              │
│         │  │   Context   │ │   Provider  │ │   Tool      │       │              │
│         │  │   Assembler │ │   Adapter   │ │   Registry  │       │              │
│         │  └──────┬──────┘ └──────┬──────┘ └──────┬──────┘       │              │
│         │         │               │               │              │              │
│         │         └───────────────┼───────────────┘              │              │
│         │                         │                              │              │
│         │              ┌──────────┴──────────┐                   │              │
│         │              │   Agentic Loop     │                   │              │
│         │              │  (6-stage pipeline) │                   │              │
│         │              └──────────┬──────────┘                   │              │
│         └─────────────────────────┼─────────────────────────────┘              │
│                                   │                                            │
│  ┌────────────────────────────────┼────────────────────────────────────────┐│
│  │           PERSISTENT SERVICES (Per-Agent Isolation)                     ││
│  ├────────────────────────────────┼────────────────────────────────────────┤│
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ││
│  │  │   Browser    │  │   Terminal   │  │ Filesystem   │  │   Voice      │  ││
│  │  │   Engine     │  │   Engine     │  │   Engine     │  │   Engine     │  ││
│  │  │              │  │              │  │              │  │              │  ││
│  │  │ • Playwright │  │ • node-pty   │  │ • Scoped     │  │ • Whisper    │  ││
│  │  │   persistent │  │   persistent │  │   workspace  │  │   STT        │  ││
│  │  │   context    │  │   session    │  │ • Path       │  │ • ElevenLabs │  ││
│  │  │ • Screenshot │  │ • History    │  │   traversal  │  │   TTS        │  ││
│  │  │   streaming  │  │   logging    │  │   protection │  │ • Talk Mode  │  ││
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘  ││
│  └────────────────────────────────────────────────────────────────────────────┘│
│                                                                                │
└────────────────────────────────────────────────────────────────────────────────┘
                                     │
┌────────────────────────────────────┼───────────────────────────────────────────┐
│                      PERSISTENCE LAYER (Data & State)                          │
├────────────────────────────────────┼───────────────────────────────────────────┤
│                                    │                                           │
│  ┌─────────────────────────────────┼─────────────────────────────────────────┐│
│  │         PRIMARY STORAGE          │                                         ││
│  ├─────────────────────────────────┼─────────────────────────────────────────┤│
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ││
│  │  │   SQLite     │  │   FTS5       │  │   Vector     │  │   File       │  ││
│  │  │   (Core DB)  │  │   (Search)   │  │   Store      │  │   Store      │  ││
│  │  │              │  │              │  │              │  │              │  ││
│  │  │ • Agents     │  │ • Full-text  │  │ • ChromaDB   │  │ • Browser    │  ││
│  │  │ • Teams      │  │   memory     │  │   (local)    │  │   profiles   │  ││
│  │  │ • Workspaces │  │ • Hybrid     │  │ • Pinecone   │  │ • Terminal   │  ││
│  │  │ • Conversa-  │  │   RAG        │  │   (optional) │  │   history    │  ││
│  │  │   tions      │  │              │  │              │  │ • Audit      │  ││
│  │  │ • Live feed  │  │              │  │              │  │   diffs      │  ││
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘  ││
│  └────────────────────────────────────────────────────────────────────────────┘│
│                                                                                │
│  ┌────────────────────────────────────────────────────────────────────────────┐│
│  │                    SECURITY & AUDIT LAYER                                   ││
│  ├────────────────────────────────────────────────────────────────────────────┤│
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   ││
│  │  │   OAuth      │  │   Audit      │  │   Rate       │  │   Secret     │   ││
│  │  │   Manager    │  │   Logger     │  │   Limiter    │  │   Vault      │   ││
│  │  │              │  │              │  │              │  │              │   ││
│  │  │ • Google     │  │ • JSONL      │  │ • Token      │  │ • AES-256    │   ││
│  │  │   OAuth      │  │   transcripts│  │   bucket     │  │   encryption │   ││
│  │  │ • GitHub     │  │ • Diff logs  │  │ • Request    │  │ • Machine    │   ││
│  │  │   Copilot    │  │ • Event      │  │   throttling │  │   ID + salt  │   ││
│  │  │ • Encrypted  │  │   chain      │  │ • Endpoint   │  │              │   ││
│  │  │   storage    │  │              │  │   limits     │  │              │   ││
│  │  └──────────────┘  └──────────────┘  └──────────────┘  └──────────────┘   ││
│  └────────────────────────────────────────────────────────────────────────────┘│
└────────────────────────────────────────────────────────────────────────────────┘
```

### 1.2 Service Separation Strategy

**Monolith with Modular Boundaries**

Gravity Claw uses a **modular monolith** architecture rather than microservices. This choice optimizes for:

- **Local-first deployment:** Single binary/container for easy self-hosting
- **Performance:** In-memory communication between components
- **Consistency:** Single database transaction boundary
- **Simplicity:** One codebase, one deployment unit

**However, clear modular boundaries enforce separation of concerns:**

| Module                  | Responsibility          | Communication                 |
| ----------------------- | ----------------------- | ----------------------------- |
| **Interface Layer**     | User-facing adapters    | WebSocket, HTTP, Telegram API |
| **Orchestration Layer** | Coordination & routing  | Internal event bus            |
| **Runtime Layer**       | Agent execution         | Direct function calls         |
| **Persistence Layer**   | Data storage            | SQL queries, file I/O         |
| **Security Layer**      | Auth, audit, encryption | Interceptor pattern           |

**When to Split to Microservices:**

- Gateway service (if horizontal scaling needed beyond single instance)
- Voice processing service (GPU-intensive, could be separate container)
- Browser farm (if scaling beyond 1000+ agents)

**Current Phase:** Monolith with clear module boundaries. Split only when single-instance limits reached.

---

## 2. DETAILED COMPONENT ARCHITECTURE

### 2.1 Interface Layer

#### 2.1.1 Telegram Adapter

**Purpose:** Long-polling integration with Telegram Bot API

**Architecture:**

```
Telegram Servers ←→ Telegram Adapter ←→ Event Bus ←→ Orchestrator
```

**Key Design Decisions:**

- **Long polling only** (no webhooks) — simplifies deployment behind NAT/firewall
- **User ID whitelist** — only authorized Telegram users can interact
- **Message normalization** — converts all Telegram formats to internal message schema

**Components:**

```typescript
class TelegramAdapter {
  private bot: Bot;
  private allowedUserIds: Set<string>;
  private eventBus: EventBus;

  async startPolling(): Promise<void>;
  private handleMessage(msg: TelegramMessage): Promise<void>;
  private normalizeMessage(msg: TelegramMessage): InternalMessage;
  async sendMessage(
    chatId: string,
    content: string,
    options?: MessageOptions,
  ): Promise<void>;
  async sendVoice(chatId: string, audioBuffer: Buffer): Promise<void>;
}
```

**Security:**

- Whitelist check before processing any message
- Rate limiting per user ID
- No webhook exposure (reduces attack surface)

#### 2.1.2 Web UI (Next.js)

**Purpose:** Local control plane interface

**Architecture:**

```
Browser ←→ Next.js App Router ←→ API Routes ←→ Services
                ↓
         WebSocket Client ←→ Event Bus
                ↓
         React State (Zustand)
```

**Key Pages:**
| Route | Purpose | Real-time Updates |
|-------|---------|-------------------|
| `/dashboard` | System overview | WebSocket (KPIs, charts) |
| `/chat` | Primary interaction | WebSocket (messages, typing) |
| `/canvas` | Universal agent view | WebSocket (graph, timeline) |
| `/mission` | Kanban task board | WebSocket (task updates) |
| `/feed` | Live event stream | WebSocket (all events) |
| `/agency` | Team management | WebSocket (team changes) |
| `/agents` | Agent configuration | REST + WebSocket |
| `/providers` | AI provider setup | REST |
| `/memory` | Memory inspection | REST + WebSocket |
| `/settings` | System configuration | REST |

**State Management:**

- **Zustand** for global state (workspaces, agents, user preferences)
- **React Query** for server state (conversations, memory entries)
- **WebSocket** for real-time events (live feed, agent status)

#### 2.1.3 Voice Interface

**Purpose:** Bidirectional voice communication

**Architecture:**

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Browser    │────→│   Whisper    │────→│   Agent      │
│ MediaRecorder│     │   (STT)      │     │   Runtime    │
└──────────────┘     └──────────────┘     └──────┬───────┘
                                                  │
┌──────────────┐     ┌──────────────┐     ┌──────┴───────┐
│   Browser    │←────│  ElevenLabs  │←────│   Response   │
│ Audio Player │     │   (TTS)      │     │   Text       │
└──────────────┘     └──────────────┘     └──────────────┘
```

**Talk Mode Pipeline:**

1. Browser records audio (MediaRecorder API)
2. Audio uploaded via WebSocket binary frame
3. Whisper transcribes to text
4. Text processed by agent runtime
5. Response text sent to ElevenLabs
6. Audio chunks streamed back via WebSocket
7. Browser plays audio with waveform visualization

### 2.2 Control Plane Layer

#### 2.2.1 Global Orchestrator

**Purpose:** Central coordination hub

**Responsibilities:**

- Message routing to correct workspace/agent
- Agent lifecycle management (spawn/pause/terminate)
- SOUL.md injection into agent context
- Workspace switching and management
- Model failover coordination

**Architecture:**

```typescript
class GlobalOrchestrator {
  private workspaces: Map<string, Workspace>;
  private agencies: Map<string, AgencyOrchestrator>;
  private eventBus: EventBus;
  private providerRegistry: ProviderRegistry;

  async routeMessage(message: UserMessage): Promise<void> {
    // 1. Identify target workspace
    const workspace = this.workspaces.get(message.workspaceId);

    // 2. Get or create agent session
    const agent = await this.getOrCreateAgent(message.agentId, workspace);

    // 3. Inject SOUL.md overlay
    const context = await this.assembleContext(agent, message);

    // 4. Route to agent runtime
    await agent.runtime.processMessage(context);
  }

  async spawnAgent(config: AgentConfig): Promise<Agent>;
  async terminateAgent(agentId: string): Promise<void>;
  async delegateTask(from: Agent, to: Agent, task: Task): Promise<void>;
}
```

**Event Handlers:**

- `user.message.received` → Route to appropriate agent
- `agent.iteration.complete` → Update metrics, check for delegation
- `tool.confirmation.required` → Queue for user approval
- `provider.failover` → Update active provider, notify UI

#### 2.2.2 Agency Orchestrator

**Purpose:** Multi-team mission management

**Hierarchical Model:**

```
Agency Workspace (Mission: "Build SaaS Product")
├── Team: Development
│   ├── Lead Dev Agent
│   ├── Frontend Agent
│   ├── Backend Agent
│   └── DevOps Agent
├── Team: Marketing
│   ├── Strategy Agent
│   ├── Content Agent
│   └── Social Media Agent
└── Team: Client Relations
    ├── Account Manager Agent
    └── Support Agent
```

**Responsibilities:**

- Mission bootstrap (create teams from mission description)
- Inter-team task routing
- Cross-team synthesis (merge outputs from multiple teams)
- Escalation handling (stalled tasks, failures)
- Agency heartbeat (15-minute health checks)

**Key Methods:**

```typescript
class AgencyOrchestrator {
  async bootstrap(mission: string, teamConfigs?: TeamConfig[]): Promise<void>;
  async assignTask(task: string, priority: TaskPriority): Promise<string>;
  async route(request: string): Promise<RoutingDecision>;
  async synthesize(taskIds: string[]): Promise<string>;
  async heartbeat(): Promise<AgencyStatus>;
  async spawnTeam(config: TeamConfig): Promise<string>;
}
```

**Bootstrap Process:**

1. Analyze mission with LLM
2. Propose team structure (if not provided)
3. Create team workspaces
4. Spawn team lead agents
5. Spawn member agents
6. Configure memory namespaces
7. Initialize collaboration channels
8. Emit `agency.bootstrapped` event

#### 2.2.3 Team Orchestrator

**Purpose:** Intra-team coordination

**Responsibilities:**

- Broadcast messages to team members
- Assign subtasks to specific agents
- Facilitate team discussions
- Merge outputs from multiple agents
- Manage shared team files

**Collaboration Flow:**

```
Agent A sends message → TeamOrchestrator
                           ↓
              ┌────────────┼────────────┐
              ↓            ↓            ↓
          Agent B      Agent C      Agent D
              │            │            │
              └────────────┼────────────┘
                           ↓
                    TeamOrchestrator.merge()
                           ↓
                    Synthesized output
```

### 2.3 Execution Layer

#### 2.3.1 Agent Runtime

**Purpose:** Core agent execution engine

**6-Stage Pipeline (Gravity Claw Enhanced):**

| Stage | Component                | Function                                       | OpenClaw Equivalent |
| ----- | ------------------------ | ---------------------------------------------- | ------------------- |
| 1     | **Context Assembly**     | Assemble SOUL + memory + conversation + skills | Similar             |
| 2     | **Provider Resolution**  | Select model, handle failover, track tokens    | Similar             |
| 3     | **Agentic Loop**         | LLM reasoning → tool selection → execution     | Similar             |
| 4     | **Reflection Engine**    | Self-correction on failure/low confidence      | Enhanced            |
| 5     | **Memory Consolidation** | Store learnings, update long-term memory       | Enhanced            |
| 6     | **Event Emission**       | Broadcast all actions to live feed             | Enhanced            |

**Runtime Loop Pseudocode:**

```typescript
class AgentRuntime {
  async runIteration(): Promise<IterationResult> {
    // Stage 1: Context Assembly
    this.emit("agent.thinking");
    const context = await this.contextAssembler.build();

    // Stage 2: Provider Call
    const response = await this.provider.callChat(context);
    this.telemetry.logTokens(response.usage);

    // Stage 3: Tool Execution (if needed)
    if (response.toolCalls) {
      for (const toolCall of response.toolCalls) {
        this.emit("tool.called", toolCall);
        const result = await this.toolRegistry.execute(toolCall);
        this.emit("tool.completed", result);

        // Stage 4: Reflection (if failure)
        if (result.error) {
          const reflection = await this.reflectionEngine.analyze(result);
          if (reflection.shouldRetry) {
            return this.runIteration(); // Retry with reflection context
          }
        }
      }
    }

    // Stage 5: Memory Consolidation
    await this.memory.consolidate(response.content);

    // Stage 6: Event Emission
    this.emit("agent.iteration.complete");

    return response;
  }
}
```

#### 2.3.2 Context Assembler

**Purpose:** Build complete context for LLM calls

**Context Layers (in order of injection):**

```
1. System Base ("You are an AI assistant...")
2. Global SOUL.md (base persona)
3. Agency Context Block (mission, agency name)
4. Team Context Block (team specialty, members, current task)
5. Agent Role Block (specific role, expertise tags)
6. Agent SOUL Override (if configured)
7. Short-term Memory (current conversation)
8. Long-term Memory (retrieved facts)
9. Skill Instructions (available tools)
10. Current Task (user message)
```

**Memory Retrieval:**

- **FTS5 Search:** Full-text search on memory content
- **Vector Search:** Semantic similarity on embeddings
- **Hybrid Ranking:** Combine FTS and vector scores
- **Recency Boost:** Recent memories weighted higher
- **Access Pattern:** Frequently accessed memories prioritized

#### 2.3.3 Provider Adapter Layer

**Purpose:** Unified interface to multiple LLM providers

**Supported Providers:**

| Provider       | Models                                 | Auth Method      | Special Features            |
| -------------- | -------------------------------------- | ---------------- | --------------------------- |
| **OpenAI**     | GPT-5.2 family, GPT-4o, o3, o4-mini    | API Key          | Function calling, streaming |
| **Anthropic**  | Claude Opus 4.6, Sonnet 4.6, Haiku 4.5 | API Key          | Extended thinking, vision   |
| **Google**     | Gemini 3 Pro, 3 Flash                  | API Key or OAuth | 1M context, multimodal      |
| **xAI**        | Grok 4, 4.1, 4 Fast                    | API Key          | Real-time X/Twitter access  |
| **DeepSeek**   | DeepSeek-V3, R1                        | API Key          | Cost-effective reasoning    |
| **Groq**       | Llama 3.3 70B, Mixtral, etc.           | API Key          | Ultra-fast inference        |
| **OpenRouter** | 200+ models                            | API Key          | Model aggregation           |
| **Ollama**     | Local models                           | None             | Offline operation           |

**Failover Logic:**

```typescript
class ProviderRegistry {
  async callWithFailover(
    messages: Message[],
    priority: ProviderPriority[],
  ): Promise<Response> {
    for (const provider of priority) {
      try {
        const response = await provider.callChat(messages);
        return response;
      } catch (error) {
        if (error.isTransient) {
          this.emit("provider.failover", { from: provider, to: nextProvider });
          continue;
        }
        throw error;
      }
    }
    throw new AllProvidersFailedError();
  }
}
```

### 2.4 Persistent Services Layer

#### 2.4.1 Browser Engine (AgentBrowser)

**Purpose:** Per-agent persistent browser automation

**Architecture:**

```
Agent → BrowserManager.getOrCreate(agentId)
           ↓
    Playwright.launchPersistentContext(profilePath)
           ↓
    BrowserContext (cookies, localStorage, IndexedDB persisted)
           ↓
    Page instances for navigation
```

**Key Features:**

- **Persistent Profiles:** `data/browser-profiles/{agentId}/`
- **Session Survival:** Logins survive server restarts
- **Screenshot Streaming:** Real-time view to UI
- **Session Management:** Per-domain cookie clearing

**API:**

```typescript
class AgentBrowser {
  async navigate(url: string): Promise<NavigateResult>;
  async click(selector: string): Promise<void>;
  async type(selector: string, text: string): Promise<void>;
  async screenshot(): Promise<string>; // base64
  async extractContent(selector?: string): Promise<string>;
  async evaluate(script: string): Promise<unknown>;
  async getCookies(domain?: string): Promise<Cookie[]>;
  async clearSession(domain?: string): Promise<void>;
}
```

**Security:**

- No navigation to local network (configurable)
- `browser_evaluate` requires confirmation (high risk)
- Profile isolation per agent
- Auto-close after 5min inactivity

#### 2.4.2 Terminal Engine (AgentTerminal)

**Purpose:** Per-agent persistent terminal session

**Architecture:**

```
Agent → TerminalManager.getOrCreate(agentId)
           ↓
    node-pty.spawn(shell)
           ↓
    PTY process (bash/zsh/powershell)
           ↓
    Stream I/O via WebSocket
```

**Persistence:**

- **Session Table:** `terminal_sessions` stores PID, shell, CWD
- **History Table:** `terminal_history` stores commands and output
- **Reattachment:** On server restart, check PID viability, respawn if dead
- **Output Buffer:** Last 500 lines restored on reattach

**API:**

```typescript
class AgentTerminal {
  async spawn(shell?: string): Promise<void>;
  async execute(command: string, timeout?: number): Promise<CommandResult>;
  async write(input: string): Promise<void>;
  async resize(cols: number, rows: number): Promise<void>;
  onOutput(callback: (data: string) => void): () => void;
}
```

**Security:**

- Shell commands require confirmation (high risk)
- Allowlist of permitted commands (optional)
- Execution timeout (default 60s)
- Output size limits

#### 2.4.3 Filesystem Engine (AgentFilesystem)

**Purpose:** Scoped file operations per workspace/agent

**Directory Structure:**

```
data/workspaces/{workspaceId}/
├── home/                    # Shared workspace home
│   ├── projects/            # Code and files
│   ├── downloads/           # Browser downloads
│   ├── exports/             # Generated reports
│   └── tmp/                 # Temporary files
├── agents/{agentId}/
│   ├── home/                # Agent's personal directory
│   ├── notes/               # Agent's self-written notes
│   └── scratch/             # Temporary work
└── shared/                  # Cross-agent shared files
```

**Path Traversal Protection:**

```typescript
class AgentFilesystem {
  private resolvePath(inputPath: string): string {
    const resolved = path.resolve(this.basePath, inputPath);
    if (!resolved.startsWith(this.basePath)) {
      throw new PathTraversalError();
    }
    return resolved;
  }
}
```

**Audit Trail:**

- All writes logged with before/after diff
- Diffs stored in `data/audit-diffs/`
- Emits `file.write` event to live feed

#### 2.4.4 Voice Engine

**Purpose:** Bidirectional voice processing

**Pipeline:**

```
┌─────────────────────────────────────────────────────────────┐
│                      INBOUND (STT)                          │
├─────────────────────────────────────────────────────────────┤
│  Audio File → Whisper API → Transcript Text → Agent Runtime  │
│     (ogg/webm)   (OpenAI)    (string)       (processing)   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                     OUTBOUND (TTS)                          │
├─────────────────────────────────────────────────────────────┤
│  Response Text → ElevenLabs API → Audio Chunks → Browser     │
│    (string)      (streaming)     (binary)      (playback)  │
└─────────────────────────────────────────────────────────────┘
```

**Features:**

- **Per-agent voice selection:** Different ElevenLabs voices per agent
- **Talk Mode:** Continuous conversation mode
- **Telegram voice:** OGG format support
- **Twilio integration:** Outbound calls (optional)

### 2.5 Tool Registry

**Purpose:** Manage and execute agent tools

**Tool Schema:**

```typescript
interface Tool {
  name: string;
  description: string;
  parameters: JSONSchema;
  riskLevel: "low" | "medium" | "high" | "dangerous";
  requiresConfirmation: boolean;
  execute: (args: any, context: ToolContext) => Promise<ToolResult>;
}
```

**Risk Levels:**
| Level | Examples | Confirmation |
|-------|----------|--------------|
| **Low** | `web_search`, `memory_read` | No |
| **Medium** | `file_read`, `browser_navigate` | No (configurable) |
| **High** | `file_write`, `browser_click` | Yes |
| **Dangerous** | `shell_exec`, `browser_evaluate` | Yes + audit log |

**Builtin Tools:**

- `web_search` — Search the web
- `browser_navigate`, `browser_click`, `browser_screenshot`, `browser_extract`
- `file_read`, `file_write`, `file_delete`, `list_directory`
- `shell_exec`, `terminal_write`, `terminal_read_output`
- `memory_store`, `memory_search`, `memory_consolidate`
- `team_message`, `team_share_file`, `agency_report`
- `agent_send` (agent-to-agent communication)
- `speak` (text-to-speech)
- `schedule_task`, `list_tasks`, `cancel_task`

**MCP Bridge:**

- Connects to external MCP (Model Context Protocol) servers
- Reads `mcp.json` configuration
- Registers external tools with `mcp_[server]_[tool]` prefix

---

## 3. DATA FLOW DIAGRAMS

### 3.1 User Message to Agent Response

```
User sends message
       │
       ▼
┌──────────────────┐
│ Interface Layer  │
│ (Telegram/Web)   │
└────────┬─────────┘
         │ normalize
         ▼
┌──────────────────┐
│ Global           │
│ Orchestrator     │
└────────┬─────────┘
         │ route to workspace/agent
         ▼
┌──────────────────┐
│ Context          │
│ Assembler        │
└────────┬─────────┘
         │ query memory, load SOUL
         ▼
┌──────────────────┐
│ Provider         │
│ Adapter          │
└────────┬─────────┘
         │ LLM call
         ▼
┌──────────────────┐
│ Response has     │
│ tool calls?      │
└────────┬─────────┘
         │
    ┌────┴────┐
    ▼         ▼
   Yes        No
    │         │
    ▼         ▼
┌────────┐  ┌────────┐
│ Tool   │  │ Send   │
│ Registry│  │ response│
│ executes│  │ to user │
└───┬────┘  └────────┘
    │
    ▼
┌────────┐
│ Result │
│ fed    │
│ back   │
└───┬────┘
    │
    └────────────────┐
                     │ (loop continues)
                     ▼
              ┌──────────────┐
              │ Next iteration│
              │ (if needed)   │
              └───────────────┘
```

### 3.2 Agency Task Assignment Flow

```
User creates agency task
         │
         ▼
┌─────────────────────┐
│ AgencyOrchestrator  │
│ assignTask()        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Analyze task type     │
│ Match to team         │
│ specialty             │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Route to              │
│ TeamOrchestrator      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Select best agent     │
│ based on role/tags    │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Assign to agent       │
│ (enqueue task)        │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Agent executes        │
│ (iterative loop)      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Report completion     │
│ to agency             │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Synthesize results  │
│ (if multi-agent)      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Return to user        │
└─────────────────────┘
```

### 3.3 Forge (Autonomous Skill Generation) Flow

```
Agent encounters unknown task
           │
           ▼
┌─────────────────────┐
│ Detect capability gap │
│ (tool failure or      │
│  unknown intent)      │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Trigger Forge         │
│ emit forge.triggered  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Forge.analyze()       │
│ • Identify missing    │
│   capability          │
│ • Research APIs       │
│ • Find documentation  │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Forge.generate()      │
│ • Write proto-skill   │
│ • Create test cases   │
└──────────┬──────────┘
           │
           ▼
┌─────────────────────┐
│ Sandbox test          │
│ • Isolated env        │
│ • Run tests           │
│ • Validate safety     │
└──────────┬──────────┘
           │
      ┌────┴────┐
      ▼         ▼
    Pass       Fail
      │         │
      ▼         ▼
┌─────────┐  ┌─────────┐
│Register │  │ Retry   │
│in Tool  │  │ with    │
│Registry │  │ fixes   │
└───┬─────┘  │(max 3)  │
    │        └────┬────┘
    ▼             │
┌─────────┐       │
│Update   │       │
│DEVLOG   │       │
│Update   │       │
│GRAVITY_ │       │
│CONTEXT  │       │
└─────────┘       │
                  ▼
            ┌─────────┐
            │ Report  │
            │ failure │
            │ to user │
            └─────────┘
```

### 3.4 Live Feed Event Flow

```
Any subsystem
   │
   ▼
┌──────────────────┐
│ eventBus.emit()  │
│ (eventType,      │
│  payload)        │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Persist to       │
│ live_feed_events │
│ table (SQLite)   │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ Broadcast via    │
│ WebSocket to     │
│ all connected    │
│ clients          │
└────────┬─────────┘
         │
         ▼
┌──────────────────┐
│ UI updates:      │
│ • Live Feed page │
│ • Canvas graph   │
│ • Mission Kanban │
│ • Agent status   │
└──────────────────┘
```

---

## 4. API RELATIONSHIPS

### 4.1 Internal API Structure

**Layer 1: Interface Adapters**

```
TelegramAdapter
├── handleMessage(msg) → normalize → eventBus.emit('user.message')
├── sendMessage(chatId, content)
└── sendVoice(chatId, audioBuffer)

WebSocketServer
├── onConnection(ws) → authenticate → register client
├── onMessage(ws, data) → route to handler
└── broadcast(event, payload)

VoiceHandler
├── transcribe(audioBuffer) → Whisper → text
└── synthesize(text, voiceId) → ElevenLabs → audioStream
```

**Layer 2: Orchestration Services**

```
GlobalOrchestrator
├── routeMessage(message) → workspace → agent
├── spawnAgent(config) → Agent
├── terminateAgent(agentId)
└── delegateTask(from, to, task)

AgencyOrchestrator
├── bootstrap(mission, teams)
├── assignTask(task, priority) → taskId
├── route(request) → RoutingDecision
├── synthesize(taskIds) → mergedResult
└── heartbeat() → AgencyStatus

TeamOrchestrator
├── broadcast(message, fromAgent)
├── assignToMember(agentId, task)
├── discuss(topic, rounds) → DiscussionResult
└── merge(agentOutputs) → synthesized
```

**Layer 3: Runtime Services**

```
AgentRuntime
├── runIteration() → IterationResult
├── pause()
├── resume()
└── terminate()

ContextAssembler
├── build() → Context
├── loadSOUL(agentId) → SOULContent
├── queryMemory(namespace, query) → MemoryEntries
└── loadSkills(agentId) → SkillDefinitions

ProviderRegistry
├── callChat(messages, provider) → Response
├── callEmbedding(texts) → Embeddings
├── failover(primary, fallback) → Response
└── getAvailableModels() → ModelList
```

**Layer 4: Persistent Services**

```
AgentBrowser
├── navigate(url) → PageResult
├── click(selector)
├── type(selector, text)
├── screenshot() → base64
├── extractContent(selector) → text
└── evaluate(script) → result

AgentTerminal
├── spawn(shell) → Session
├── execute(command, timeout) → CommandResult
├── write(input)
├── resize(cols, rows)
└── onOutput(callback) → unsubscribe

AgentFilesystem
├── readFile(path) → content
├── writeFile(path, content)
├── deleteFile(path)
├── listDirectory(path) → FileEntries
└── searchFiles(query) → SearchResults
```

### 4.2 External API Integrations

**AI Providers (Unified Interface)**

```typescript
interface ProviderAdapter {
  id: string;
  name: string;

  // Core
  callChat(messages: Message[], options: ChatOptions): Promise<ChatResponse>;
  callEmbedding(texts: string[]): Promise<Embedding[]>;

  // Capabilities
  supportsStreaming(): boolean;
  supportsVision(): boolean;
  supportsFunctionCalling(): boolean;

  // Management
  getAvailableModels(): Promise<ModelInfo[]>;
  validateCredentials(): Promise<boolean>;
}
```

**Voice Services**

```
Whisper API (OpenAI)
POST https://api.openai.com/v1/audio/transcriptions
├── file: audio_file
├── model: whisper-1
└── response_format: json

ElevenLabs API
POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/stream
├── text: string
├── voice_settings: object
└── stream: true (for chunked response)
```

**OAuth Providers**

```
Google OAuth
├── Auth endpoint: https://accounts.google.com/o/oauth2/v2/auth
├── Token endpoint: https://oauth2.googleapis.com/token
├── Scopes: generative-language.retriever, cloud-platform
└── Flow: PKCE

GitHub Copilot OAuth
├── Device endpoint: https://github.com/login/device/code
├── Token endpoint: https://github.com/login/oauth/access_token
├── Copilot token: https://api.github.com/copilot_internal/v2/token
└── Flow: Device flow
```

---

## 5. EVENT FLOWS & MESSAGE BUS

### 5.1 Event Bus Architecture

**Implementation:** EventEmitter with async support

```typescript
class EventBus {
  private emitter: EventEmitter;
  private persistence: EventPersistence;

  emit(event: string, payload: any): void {
    // 1. Persist to database
    this.persistence.save(event, payload);

    // 2. Broadcast to WebSocket clients
    this.broadcastToClients(event, payload);

    // 3. Notify local listeners
    this.emitter.emit(event, payload);
  }

  on(event: string, handler: Function): () => void;
  once(event: string, handler: Function): () => void;
}
```

### 5.2 Event Categories

**Agent Lifecycle Events**

```
agent.spawned
agent.terminated
agent.paused
agent.resumed
agent.error
```

**Agent Runtime Events**

```
agent.thinking
agent.iteration.start
agent.iteration.complete
agent.reflection.triggered
agent.reflection.resolved
agent.responding
```

**Tool Events**

```
tool.called
tool.completed
tool.failed
tool.confirmation.required
tool.confirmation.approved
tool.confirmation.rejected
```

**Memory Events**

```
memory.read
memory.write
memory.search
memory.consolidated
memory.archived
```

**Browser Events**

```
browser.navigated
browser.action (click, type, etc.)
browser.screenshot.taken
browser.session.cleared
```

**Terminal Events**

```
terminal.command
terminal.output
terminal.session.created
terminal.session.resumed
```

**Delegation Events**

```
delegation.sent
delegation.received
delegation.completed
```

**Agency/Team Events**

```
agency.bootstrapped
agency.task.assigned
agency.task.completed
team.message
team.file.shared
```

**Forge Events**

```
forge.triggered
forge.stage.changed (analyze, research, generate, test, formalize)
forge.completed
forge.failed
```

**Provider Events**

```
provider.called
provider.failover
provider.error
```

**System Events**

```
heartbeat.tick
recommendation.new
workspace.switched
user.authenticated
```

### 5.3 Event Persistence

**Schema:**

```sql
CREATE TABLE live_feed_events (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  agent_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  icon TEXT NOT NULL,
  title TEXT NOT NULL,
  detail TEXT,
  metadata TEXT,
  level TEXT DEFAULT 'info',
  group_id TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX idx_feed_workspace ON live_feed_events(workspace_id, created_at DESC);
CREATE INDEX idx_feed_agent ON live_feed_events(agent_id, created_at DESC);
```

**Retention:**

- Keep last 10,000 events per workspace
- Archive older events to cold storage
- Prune hourly background job

---

## 6. BACKGROUND JOBS & SCHEDULING

### 6.1 Heartbeat System

**Purpose:** Proactive agent awareness

**Implementation:**

```typescript
class HeartbeatService {
  private interval: number = 60000; // 60 seconds

  async tick(): Promise<void> {
    // 1. Check for messages awaiting response
    await this.checkPendingMessages();

    // 2. Check proactive rules
    await this.checkProactiveRules();

    // 3. Check scheduled tasks
    await this.checkScheduledTasks();

    // 4. Check forge jobs awaiting review
    await this.checkForgeReviews();

    // 5. Check memory for flagged items
    await this.checkMemoryFlags();

    // 6. Emit heartbeat event
    this.eventBus.emit("heartbeat.tick", {
      timestamp: Date.now(),
      checks: ["messages", "rules", "tasks", "forge", "memory"],
    });
  }
}
```

**Schedule:** Every 60 seconds (configurable)

### 6.2 Memory Evolution Job

**Purpose:** Autonomous memory maintenance

**Schedule:** Every 6 hours

**Tasks:**

1. **Access Pattern Tracking:** Update `access_count` and `last_accessed`
2. **Decay:** Move unaccessed memories to archival tier
3. **Duplicate Detection:** FTS similarity comparison, merge duplicates
4. **Reorganization:** Re-cluster by topic using LLM
5. **Summarization:** Generate summaries for long entries

### 6.3 Agency Heartbeat

**Purpose:** Monitor agency health

**Schedule:** Every 15 minutes

**Tasks:**

1. Check all teams for stalled tasks (>30min no progress)
2. Escalate stalled tasks to agency orchestrator
3. Check agent health, restart crashed agents
4. Log heartbeat to DEVLOG.md

### 6.4 Daily Summary Job

**Purpose:** Agency accomplishment tracking

**Schedule:** Daily at midnight

**Tasks:**

1. Summarize day's completed tasks
2. Log issues encountered
3. Write to agency long-term memory
4. Append to DEVLOG.md

### 6.5 Cleanup Jobs

**Live Feed Pruning:**

- **Schedule:** Hourly
- **Task:** Delete events older than retention limit (10,000 per workspace)

**Audit Log Rotation:**

- **Schedule:** Daily
- **Task:** Compress old audit diffs, move to cold storage

**Browser Profile Cleanup:**

- **Schedule:** Weekly
- **Task:** Clear inactive browser profiles (>30 days unused)

---

## 7. CACHING LAYERS

### 7.1 Memory Caching Strategy

**No Distributed Cache:** Single-instance design makes distributed caching unnecessary

**In-Memory Caching:**

```typescript
class MemoryCache {
  private cache: Map<string, CacheEntry>;
  private ttl: number = 300000; // 5 minutes

  get(key: string): any | undefined;
  set(key: string, value: any, ttl?: number): void;
  invalidate(pattern: string): void;
}
```

**Cached Data:**

- **SOUL.md content:** Rarely changes, cache indefinitely
- **Provider model lists:** Cache for 1 hour
- **Skill definitions:** Cache until file changes
- **Agent configurations:** Cache until update
- **Memory embeddings:** Cache for 1 hour

### 7.2 Database Query Optimization

**SQLite Optimizations:**

```sql
-- WAL mode for better concurrency
PRAGMA journal_mode=WAL;

-- Synchronous mode for durability
PRAGMA synchronous=NORMAL;

-- Cache size (adjust based on available RAM)
PRAGMA cache_size=-64000; -- 64MB
```

**Index Strategy:**

- All foreign keys indexed
- All query patterns analyzed
- Composite indexes for common filters
- Partial indexes for soft-deleted records

### 7.3 Vector Store Caching

**ChromaDB (Local):**

- In-memory HNSW index for fast similarity search
- Persistent storage for durability
- Lazy loading of collections

**Pinecone (Optional):**

- Client-side caching of recent queries
- Batch upserts for efficiency

---

## 8. LOAD BALANCING & SCALABILITY

### 8.1 Current Architecture: Single Instance

**Design Choice:** Optimize for local-first deployment

**Single Instance Limits:**

- **Agents:** ~100 concurrent (depends on hardware)
- **Browser instances:** ~50 concurrent (memory intensive)
- **Terminal sessions:** ~200 concurrent
- **WebSocket connections:** ~1000 concurrent

**Hardware Requirements (Recommended):**

- **CPU:** 8+ cores (for parallel agent execution)
- **RAM:** 32GB+ (for browser contexts, vector search)
- **Storage:** 100GB+ SSD (for profiles, audit logs)
- **GPU:** Optional (for local models, faster embeddings)

### 8.2 Horizontal Scaling Strategy (Future)

**When to Scale:**

- Agent count > 100
- Browser instances > 50
- Multiple teams need isolation

**Scaling Approach:**

**Option 1: Gateway Sharding**

```
Load Balancer
    ├── Gateway Instance 1 (Agents 1-50)
    ├── Gateway Instance 2 (Agents 51-100)
    └── Gateway Instance 3 (Agents 101-150)

Shared:
    ├── SQLite (with WAL mode, single writer)
    ├── File storage (NFS/shared volume)
    └── Event bus (Redis pub/sub)
```

**Option 2: Microservices Split**

```
API Gateway
    ├── Interface Service (Telegram, WebSocket)
    ├── Orchestration Service (stateless)
    ├── Agent Runtime Service (stateful, sharded)
    ├── Browser Farm (Playwright grid)
    ├── Terminal Service (node-pty pool)
    └── Persistence Service (DB, file storage)
```

**Current Phase:** Single instance with clear module boundaries. Split only when limits reached.

### 8.3 Performance Optimizations

**WebSocket Batching:**

- Events within 50ms window batched into single frame
- Reduces network overhead
- Improves UI responsiveness

**Lazy Initialization:**

- Browser contexts created on first use
- Terminal sessions spawned on first command
- Skills loaded on first invocation

**Resource Pooling:**

- Reuse HTTP connections to AI providers
- Connection pooling for database
- Browser context pooling (if scaling)

**Virtualization:**

- React Virtual for long lists (live feed, conversations)
- D3 graph clustering for large agent graphs
- Paginated API responses

---

## 9. SECURITY MODEL

### 9.1 9-Layer Security Architecture

| Layer | Component              | Implementation                                                            |
| ----- | ---------------------- | ------------------------------------------------------------------------- |
| **1** | **Authentication**     | Telegram whitelist, OAuth for providers, API key masking                  |
| **2** | **Authorization**      | Workspace-scoped permissions, tool allowlists                             |
| **3** | **Encryption**         | AES-256-GCM for OAuth tokens, TLS for all connections                     |
| **4** | **Sandboxing**         | Tool execution in isolated contexts, browser profiles isolated            |
| **5** | **Confirmation Gates** | High-risk tools require explicit user approval                            |
| **6** | **Audit Logging**      | Every action logged with diff, JSONL transcripts                          |
| **7** | **Rate Limiting**      | Token bucket per user, per endpoint limits                                |
| **8** | **Input Validation**   | Zod schemas for all inputs, path traversal protection                     |
| **9** | **Network Security**   | Loopback-first, CORS restrictions, no local network access (configurable) |

### 9.2 Authentication Details

**Telegram Adapter:**

- Whitelist of allowed Telegram user IDs
- Only whitelisted users can interact
- No anonymous access

**Web UI:**

- No authentication required for local deployment (assumes physical security)
- Optional: HTTP Basic Auth or OAuth for remote access
- Session management via secure cookies

**AI Provider Authentication:**

- API keys stored in `.env` (never in code)
- OAuth tokens encrypted with AES-256-GCM
- Key derivation: PBKDF2(machine-id + salt, 100000 iterations)
- Token refresh handled automatically

### 9.3 Authorization Model

**Workspace Isolation:**

- Agents can only access their workspace resources
- Memory namespaces scoped to workspace
- File system chroot to workspace directory
- Browser profiles isolated per agent

**Tool Permissions:**

- Global allowlist/blocklist
- Per-workspace tool policy overrides
- Per-agent tool restrictions
- Risk-level based confirmation gates

**Delegation Permissions:**

- Parent agents can delegate to children
- Team leads can assign to members
- Cross-team delegation requires explicit grant

### 9.4 Data Protection

**Encryption at Rest:**

- OAuth tokens: AES-256-GCM
- API keys: Environment variables only (not in DB)
- Audit logs: Plaintext (integrity via hash chain)

**Encryption in Transit:**

- WebSocket: WSS (WebSocket Secure)
- API: HTTPS
- Telegram: Telegram's MTProto encryption

**Secrets Management:**

- `.env` file for all secrets
- `.env.example` for documentation
- Never commit secrets to git
- `.gitignore` includes `data/auth/`

### 9.5 Audit & Compliance

**Audit Trail:**

```typescript
interface AuditEntry {
  id: string;
  timestamp: number;
  actor: string; // agent or user
  action: string;
  resource: string;
  before?: any; // previous state
  after?: any; // new state
  diff?: string; // unified diff
  hash: string; // integrity hash
  prevHash: string; // chain to previous
}
```

**Compliance Features:**

- Complete execution replay (JSONL transcripts)
- Immutable audit logs (hash chain)
- Data retention policies (configurable)
- Export capabilities (GDPR/CCPA)

---

## 10. DEPLOYMENT ARCHITECTURE

### 10.1 Deployment Targets

**Local Development:**

```bash
# macOS/Linux
npm install
npm run dev

# Windows (WSL recommended)
wsl npm install
wsl npm run dev
```

**Production (VPS/Server):**

```bash
# Using PM2
npm install
npm run build
pm2 start ecosystem.config.js

# Using Docker
docker build -t gravity-claw .
docker run -p 3000:3000 -v $(pwd)/data:/app/data gravity-claw
```

**Railway (Platform-as-a-Service):**

- Connect GitHub repo
- Environment variables in Railway dashboard
- Automatic deploys on push
- Persistent volume for `data/` directory

### 10.2 Directory Structure

```
gravity-claw/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   ├── page.tsx              # Main pages
│   └── layout.tsx            # Root layout
├── src/
│   ├── core/                 # Core business logic
│   │   ├── orchestrator/     # Global, Agency, Team orchestrators
│   │   ├── providers/        # AI provider adapters
│   │   ├── agents/           # Agent runtime
│   │   ├── tools/            # Tool registry and implementations
│   │   ├── memory/           # Memory system
│   │   ├── browser/          # Browser engine
│   │   ├── terminal/         # Terminal engine
│   │   ├── filesystem/       # Filesystem engine
│   │   ├── voice/            # Voice engine
│   │   ├── forge/            # Autonomous skill generation
│   │   ├── proactive/        # Heartbeat and recommendations
│   │   ├── security/         # Auth, audit, encryption
│   │   └── interface/        # Telegram, WebSocket adapters
│   ├── ui/                   # React components
│   │   ├── components/       # Shared components
│   │   ├── pages/            # Page components
│   │   └── state/            # Zustand stores
│   └── lib/                  # Utilities
├── data/                     # Runtime data (gitignored)
├── skills/                   # Built-in skills
├── docs/                     # Documentation
├── .env                      # Secrets (gitignored)
├── .env.example              # Example environment
├── package.json
├── tsconfig.json
├── next.config.js
└── README.md
```

### 10.3 Environment Configuration

**Required Variables:**

```bash
# Core
NODE_ENV=production
PORT=3000
AUTH_TOKEN=min50charsrandomstring

# Telegram
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_ALLOWED_USER_IDS=123456789,987654321

# AI Providers (at least one required)
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=...

# OAuth Encryption
AUTH_ENCRYPTION_SALT=random32bytehex

# Optional
ELEVENLABS_API_KEY=...
PINECONE_API_KEY=...
TWILIO_ACCOUNT_SID=...
```

**Feature Flags:**

```bash
FORGE_ENABLED=true
PROACTIVE_ENABLED=true
BROWSER_AUTOMATION_ENABLED=true
SHELL_EXEC_ENABLED=false
MCP_ENABLED=true
PINECONE_ENABLED=false
OLLAMA_ENABLED=false
BROWSER_OPEN_DISABLED=false
```

### 10.4 Docker Deployment

**Dockerfile:**

```dockerfile
FROM node:20-alpine

# Install dependencies for node-pty and Playwright
RUN apk add --no-cache python3 make g++ chromium

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci

# Install Playwright browsers
RUN npx playwright install chromium

# Copy application
COPY . .
RUN npm run build

# Create data directory
RUN mkdir -p data

EXPOSE 3000

CMD ["npm", "start"]
```

**docker-compose.yml:**

```yaml
version: "3.8"
services:
  gravity-claw:
    build: .
    ports:
      - "3000:3000"
    volumes:
      - ./data:/app/data
    environment:
      - NODE_ENV=production
    env_file:
      - .env
```

### 10.5 Systemd Service (Linux)

**gravity-claw.service:**

```ini
[Unit]
Description=Gravity Claw AI Operating System
After=network.target

[Service]
Type=simple
User=gravity-claw
WorkingDirectory=/opt/gravity-claw
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10
Environment=NODE_ENV=production
Environment=PORT=3000

[Install]
WantedBy=multi-user.target
```

---

## 11. DATABASE SCHEMA

### 11.1 Core Tables

**workspaces:**

```sql
CREATE TABLE workspaces (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL DEFAULT 'standard', -- standard | agency | team
  parent_id TEXT REFERENCES workspaces(id),
  config TEXT, -- JSON
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

**agents:**

```sql
CREATE TABLE agents (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  name TEXT NOT NULL,
  role TEXT,
  provider TEXT NOT NULL,
  model TEXT NOT NULL,
  config TEXT, -- JSON: temperature, maxTokens, etc.
  soul_overlay TEXT, -- SOUL.md content override
  status TEXT NOT NULL DEFAULT 'idle', -- idle | active | paused | error
  parent_agent_id TEXT REFERENCES agents(id),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
```

**conversations:**

```sql
CREATE TABLE conversations (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  agent_id TEXT NOT NULL REFERENCES agents(id),
  mode TEXT NOT NULL DEFAULT 'direct', -- direct | delegated | group
  title TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  message_count INTEGER DEFAULT 0,
  last_message_preview TEXT
);

CREATE INDEX idx_conv_workspace ON conversations(workspace_id, updated_at DESC);
```

**conversation_messages:**

```sql
CREATE TABLE conversation_messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL REFERENCES conversations(id),
  role TEXT NOT NULL, -- user | assistant | agent | system
  agent_id TEXT,
  content TEXT NOT NULL,
  tool_calls TEXT, -- JSON
  metadata TEXT, -- JSON: iteration, reflection, tokens
  created_at INTEGER NOT NULL
);

CREATE INDEX idx_conv_msgs ON conversation_messages(conversation_id, created_at ASC);
```

**memory_entries:**

```sql
CREATE TABLE memory_entries (
  id TEXT PRIMARY KEY,
  namespace TEXT NOT NULL,
  type TEXT NOT NULL, -- short_term | long_term | archival
  content TEXT NOT NULL,
  summary TEXT,
  embedding_id TEXT,
  metadata TEXT, -- JSON
  access_count INTEGER DEFAULT 0,
  last_accessed INTEGER,
  created_at INTEGER NOT NULL
);

CREATE INDEX idx_memory_ns ON memory_entries(namespace, type);
CREATE VIRTUAL TABLE memory_fts USING fts5(content, namespace);
```

**live_feed_events:**

```sql
CREATE TABLE live_feed_events (
  id TEXT PRIMARY KEY,
  workspace_id TEXT NOT NULL,
  agent_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  icon TEXT NOT NULL,
  title TEXT NOT NULL,
  detail TEXT,
  metadata TEXT,
  level TEXT DEFAULT 'info',
  group_id TEXT,
  created_at INTEGER NOT NULL
);

CREATE INDEX idx_feed_workspace ON live_feed_events(workspace_id, created_at DESC);
CREATE INDEX idx_feed_agent ON live_feed_events(agent_id, created_at DESC);
```

**terminal_sessions:**

```sql
CREATE TABLE terminal_sessions (
  id TEXT PRIMARY KEY,
  agent_id TEXT NOT NULL,
  workspace_id TEXT NOT NULL,
  pid INTEGER,
  shell TEXT NOT NULL,
  cwd TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  last_active INTEGER NOT NULL,
  status TEXT DEFAULT 'active'
);

CREATE INDEX idx_term_agent ON terminal_sessions(agent_id, workspace_id);
```

**agency_tasks:**

```sql
CREATE TABLE agency_tasks (
  id TEXT PRIMARY KEY,
  agency_workspace_id TEXT NOT NULL REFERENCES workspaces(id),
  assigned_team_id TEXT REFERENCES workspaces(id),
  assigned_agent_id TEXT REFERENCES agents(id),
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending', -- pending | in_progress | review | done | failed
  priority TEXT DEFAULT 'medium',
  deliverables TEXT, -- JSON
  result TEXT, -- JSON
  started_at INTEGER,
  completed_at INTEGER,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX idx_agency_tasks ON agency_tasks(agency_workspace_id, status);
```

### 11.2 Indexes and Optimization

```sql
-- Enable WAL mode
PRAGMA journal_mode=WAL;
PRAGMA synchronous=NORMAL;

-- Optimize for query patterns
PRAGMA cache_size=-64000;
PRAGMA temp_store=memory;
PRAGMA mmap_size=30000000000;
```

---

## 12. TECHNOLOGY STACK SUMMARY

### 12.1 Core Runtime

| Component      | Technology                   | Purpose              |
| -------------- | ---------------------------- | -------------------- |
| **Runtime**    | Node.js 20+                  | JavaScript execution |
| **Language**   | TypeScript (strict)          | Type safety          |
| **Framework**  | Next.js App Router           | Web UI + API         |
| **Database**   | SQLite (better-sqlite3)      | Primary storage      |
| **Search**     | FTS5                         | Full-text search     |
| **Vectors**    | ChromaDB (local) or Pinecone | Semantic search      |
| **Validation** | Zod                          | Schema validation    |

### 12.2 AI Integration

| Component      | Technology                                                         | Purpose           |
| -------------- | ------------------------------------------------------------------ | ----------------- |
| **Providers**  | OpenAI, Anthropic, Google, xAI, Groq, DeepSeek, OpenRouter, Ollama | LLM access        |
| **Embeddings** | Provider-native or local                                           | Vector generation |
| **STT**        | Whisper (OpenAI)                                                   | Speech-to-text    |
| **TTS**        | ElevenLabs                                                         | Text-to-speech    |

### 12.3 Persistent Services

| Component      | Technology                          | Purpose                   |
| -------------- | ----------------------------------- | ------------------------- |
| **Browser**    | Playwright + Chromium               | Browser automation        |
| **Terminal**   | node-pty                            | Persistent shell sessions |
| **Filesystem** | Node.js fs + path                   | Scoped file operations    |
| **Voice**      | MediaRecorder (browser) + WebSocket | Bidirectional audio       |

### 12.4 Frontend

| Component        | Technology              | Purpose             |
| ---------------- | ----------------------- | ------------------- |
| **Framework**    | Next.js 14 (App Router) | React framework     |
| **Styling**      | Tailwind CSS            | Utility-first CSS   |
| **State**        | Zustand                 | Global state        |
| **Server State** | React Query             | Data fetching       |
| **Real-time**    | WebSocket (native)      | Live updates        |
| **Terminal**     | xterm.js                | Terminal emulator   |
| **Graph**        | D3.js                   | Agent visualization |
| **Icons**        | Lucide React            | Icon library        |

### 12.5 Security & Infrastructure

| Component          | Technology       | Purpose          |
| ------------------ | ---------------- | ---------------- |
| **Encryption**     | crypto (Node.js) | AES-256-GCM      |
| **Key Derivation** | PBKDF2           | Token encryption |
