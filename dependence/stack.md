# Generate both required documents again

# -----------------------------

# FILE 1 — Dependencies & Stack

# -----------------------------

stack_doc = """

# Gravity Claw — Required Dependencies & Open-Source Stack Declaration

This document defines the officially approved technology stack
for building Gravity Claw.

The system must remain local-first, self-contained, and open-source powered,
except for AI model providers and explicitly optional integrations.

---

# 1. Runtime Environment

Node.js 20+
TypeScript (strict mode enabled)

---

# 2. Backend Core

Web Framework:

- Fastify (preferred) or Express

Validation:

- zod

Logging:

- pino

WebSocket:

- ws

State & Events:

- Node EventEmitter or lightweight pub/sub abstraction

---

# 3. Database & Persistence

Primary Database:

- SQLite (better-sqlite3)

Full-Text Search:

- SQLite FTS5

Vector Storage (Local):

- LanceDB
  or
- sqlite-vss

Migrations:

- Custom migration layer or drizzle ORM

---

# 4. Browser Control Layer

Browser Engine:

- Chromium

Transport Layer:

- Chrome DevTools Protocol (CDP)

Automation Abstraction:

- Playwright Core (CDP transport only)
  or
- Puppeteer (CDP direct)

Browser Requirements:

- Dedicated user data directories
- Persistent profile storage
- Loopback-only control server
- SSRF protection layer

No hosted browser APIs allowed.

---

# 5. Terminal Engine

Backend:

- node-pty

Frontend:

- xterm.js

Persistent session per agent required.

---

# 6. Memory System

Embedding Provider:

- External AI model provider (OpenAI, Gemini, etc.)

Storage:

- SQLite + FTS5
- LanceDB or sqlite-vss

No hosted vector DB allowed by default.

---

# 7. Frontend

Framework:

- Next.js (App Router)

State Management:

- Zustand

Server State:

- React Query

Graph Visualization:

- D3.js
  or
- React Flow

UI:

- TailwindCSS
- Accessible component system

---

# 8. Observability

Logging:

- pino

Metrics:

- prom-client

Optional Local Monitoring:

- Prometheus
- Grafana

---

# 9. Optional Integrations (Explicit Only)

AI Providers:

- OpenAI
- Gemini
- Anthropic
- xAI

Voice (Optional):

- Local Whisper
  or
- ElevenLabs (API-based)

OAuth (Optional):

- Google OAuth
- GitHub OAuth

---

# 10. Deployment

Local-first deployment must work without:

- Supabase
- Firebase
- Pinecone
- Managed WebSocket services
- Hosted browser automation services

Docker support required.
Persistent volume required for data directory.

---

# 11. Architectural Rule

Gravity Claw must function fully offline except for AI model calls
and explicitly enabled optional integrations.

All major infrastructure components must be open-source
and self-hosted by default.

---

# End of Required Dependencies & Stack Declaration

"""

stack_path = "/mnt/data/Gravity_Claw_Dependencies_Stack_Declaration.md"
with open(stack_path, "w") as f:
f.write(stack_doc)
