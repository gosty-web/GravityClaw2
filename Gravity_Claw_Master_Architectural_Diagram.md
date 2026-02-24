# Gravity Claw --- Master Architectural Diagram

This document provides a complete architectural diagram of Gravity Claw.
It connects all major subsystems, runtime layers, storage systems,
plugins, external services, and frontend components.

The diagram is written in Mermaid format so it can be rendered in
GitHub, Notion, or any Markdown viewer that supports Mermaid.

------------------------------------------------------------------------

## 1. High-Level System Architecture

``` mermaid
flowchart TB

%% Frontend Layer
subgraph FRONTEND
    UI[Next.js UI]
    STATE[State Management<br/>Zustand + React Query]
    WS_CLIENT[WebSocket Client]
    REST_CLIENT[REST Client]
end

%% Backend API Layer
subgraph BACKEND_API
    API[API Routes]
    AUTH[Auth Middleware]
    RATE[Rate Limiter]
end

%% Core Control Plane
subgraph CONTROL_PLANE
    ORCH[Global Orchestrator]
    AGENCY[Agency Orchestrator]
    TEAM[Team Orchestrator]
    RUNTIME[Agent Runtime]
    EVENTBUS[Event Bus]
end

%% Execution Layer
subgraph EXECUTION
    TOOLS[Tool Registry]
    BROWSER[Browser Engine<br/>Playwright]
    TERMINAL[Terminal Engine<br/>node-pty]
    MEMORY[Memory Engine<br/>FTS + Vector]
    PROVIDER[Provider Abstraction]
    FORGE[Forge Sandbox]
    VOICE[Voice Engine]
end

%% Persistence Layer
subgraph STORAGE
    SQLITE[(SQLite DB)]
    VECTOR[(Vector DB)]
    FILES[(Workspace Filesystem)]
    BROWSER_PROFILES[(Browser Profiles)]
    AUTH_STORE[(Encrypted Auth Store)]
end

%% External Services
subgraph EXTERNAL
    OPENAI[OpenAI / GPT]
    GEMINI[Google Gemini]
    ANTHROPIC[Anthropic]
    XAI[xAI Grok]
    ELEVEN[ElevenLabs]
    OAUTH[OAuth Providers]
end

%% Connections

UI --> REST_CLIENT --> API
UI --> WS_CLIENT --> EVENTBUS

API --> AUTH --> RATE --> ORCH

ORCH --> RUNTIME
ORCH --> AGENCY
AGENCY --> TEAM
TEAM --> RUNTIME

RUNTIME --> PROVIDER
RUNTIME --> TOOLS
RUNTIME --> MEMORY
RUNTIME --> EVENTBUS

TOOLS --> BROWSER
TOOLS --> TERMINAL
TOOLS --> MEMORY
TOOLS --> FILES

PROVIDER --> OPENAI
PROVIDER --> GEMINI
PROVIDER --> ANTHROPIC
PROVIDER --> XAI

VOICE --> ELEVEN
API --> OAUTH

MEMORY --> SQLITE
MEMORY --> VECTOR

RUNTIME --> SQLITE
TOOLS --> SQLITE
EVENTBUS --> SQLITE

BROWSER --> BROWSER_PROFILES
TOOLS --> AUTH_STORE
```

------------------------------------------------------------------------

## 2. Detailed Runtime Execution Flow

``` mermaid
sequenceDiagram
    participant User
    participant UI
    participant API
    participant Orchestrator
    participant Runtime
    participant Provider
    participant Tool
    participant DB
    participant WS

    User->>UI: Send Message
    UI->>API: POST /agents/{id}/message
    API->>Orchestrator: routeMessage()
    Orchestrator->>Runtime: enqueue iteration
    Runtime->>DB: fetch conversation + memory
    Runtime->>Provider: callChat()
    Provider-->>Runtime: response/tool_calls
    Runtime->>Tool: execute (optional)
    Tool->>DB: persist changes
    Runtime->>DB: save message
    Runtime->>WS: emit events
    WS-->>UI: stream tokens + updates
```

------------------------------------------------------------------------

## 3. Plugin System Integration

``` mermaid
flowchart LR

PLUGIN[Plugin]
MANIFEST[gravity-plugin.json]
SDK[@gravity-claw/sdk]
SANDBOX[Plugin Sandbox]
REGISTRY[Plugin Registry]
CORE[Core System]

PLUGIN --> MANIFEST
PLUGIN --> SDK
PLUGIN --> SANDBOX
SANDBOX --> REGISTRY
REGISTRY --> CORE
CORE --> SANDBOX
```

------------------------------------------------------------------------

## 4. State Machine Integration Overview

``` mermaid
flowchart TD

SYSTEM_STATE[Global System State]
AGENT_STATE[Agent Runtime State]
TOOL_STATE[Tool Execution State]
FORGE_STATE[Forge State]

SYSTEM_STATE --> AGENT_STATE
AGENT_STATE --> TOOL_STATE
AGENT_STATE --> FORGE_STATE
TOOL_STATE --> AGENT_STATE
FORGE_STATE --> TOOL_STATE
```

------------------------------------------------------------------------

## 5. Deployment Topology

``` mermaid
flowchart TB

UserBrowser --> ReverseProxy
ReverseProxy --> NodeServer
NodeServer --> SQLiteDB
NodeServer --> VectorDB
NodeServer --> FileStorage
NodeServer --> ExternalAPIs

subgraph NodeServer
    API_LAYER
    ORCHESTRATOR
    RUNTIME_ENGINE
    TOOL_ENGINE
    MEMORY_ENGINE
    PLUGIN_ENGINE
end
```

------------------------------------------------------------------------

# Architectural Summary

Gravity Claw consists of:

Frontend Layer\
→ API Layer\
→ Control Plane\
→ Execution Engines\
→ Storage Systems\
→ External Services

Everything flows through the Orchestrator and Runtime.

No component bypasses: - Authentication - Authorization - Event
emission - Persistence logging

This is the unified architectural map of Gravity Claw.
