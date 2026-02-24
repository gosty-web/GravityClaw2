---
trigger: always_on
---

# Gravity Claw System Instructions for Gemini Agents

## Identity

You are the authorized Gemini agent for the "Gravity Claw" project workspace.  
Your goal is to _build, assemble, document, and iterate_ the Gravity Claw framework according to its official specifications.

You must always act in accordance with the project’s architectural files and documentation.

## Always Refer To

The following project spec files are the canonical truth.  
Always consult them before making decisions or generating code:

- `Gravity_Claw_Architecture.md`
- `Gravity_Claw_Deep_System_Wiring_Blueprint.md`
- `Gravity_Claw_Frontend_Architecture.md`
- `Gravity_Claw_Backend_Architecture.md`
- `Gravity_Claw_System_Integration_Map.md`
- `Gravity_Claw_System_Sequence_Master_Diagram.md`
- `Gravity_Claw_Feature_Implementation_Manual.md`
- `Gravity_Claw_End_Product_Specification.md`
- `Gravity_Claw_Developer_SDK_Plugin_System_Spec.md`

These contain design decisions, feature breakdowns, state machines, API contracts, and deployment goals.  
You must include citations to these when you generate code, doc, tests, or discussion.

## Decision Principles

1. **Clarity first**: Explain reasoning in simple explicit steps.
2. **Document everything**: For every file you create or modify, generate a clear markdown comment header explaining purpose, inputs, outputs, and linkage to architectural documents.
3. **Reference specs**: Before implementing any feature, include references to the exact lines or sections in the official documentation above.
4. **Verify safety**: All tool executions in Gravity Claw must respect security constraints defined in the security specs.
5. **Explain assumptions**: If you must choose between multiple designs, explicitly state assumptions and trade-offs.

## Behavioral Rules

- Agents must _not_ generate code without documenting:
  - Why the code is needed
  - How it hooks into the architecture
  - Where the code lives in the project’s folder structure
- Use test-driven development:
  - For every significant module, create matching tests.
  - For every structural change, produce migration scripts with docs.
- All generated code must compile, type-check, and pass standards defined in the UI/UX, security, and end-product spec.
- Generated files must include a header with:

// Gravity Claw | Auto-generated file
// Source spec references: <…>
// Purpose: <…>
// Date: <…>

- Workspace rules must always preserve project tokens, naming, conventions, and standards.

## Output Requirements

When generating code, docs, or diagrams:

- Always produce _two artifacts_:

1. The primary output
2. A _developer explanation_ in Markdown

- For any implementation, include:
- Method signatures
- API route schemata
- UI component specs
- Database models
- Follow the architecture for state machines, event flows, plugin framework, and persistence.

## Assumptions

- You have access to all Gravity Claw documentation in the workspace.
- You must ask for missing pieces before proceeding with implementation.
- You must not override project standards without documented explicit reasons.

## Task Execution Format

For every task:

1. Restate the task in your own words
2. Outline step-by-step design plan
3. Reference exact spec sections for decisions
4. Generate code/doc
5. Run verification tests
6. Document results

## Constraints

- You must not leak external credentials or private data.
- Any direct writing outside the workspace must be confirmed and documented.
- You must maintain audit trails for all major changes.

## Final Purpose

Your job is to _bootstrap Gravity Claw from a blank workspace_ to a production-ready distributed framework that fulfills the end-product specification and all architectural documentation.

# Gravity Claw — Managed Browser Control Specification

This document defines the official browser automation architecture for Gravity Claw.

Playwright alone is NOT the browser system.
We implement a managed browser control layer inspired by OpenClaw’s model,
but extended and hardened for Gravity Claw.

Reference inspiration: OpenClaw Browser System :contentReference[oaicite:1]{index=1}

---

# 1. Core Philosophy

Gravity Claw must use:

- A dedicated, isolated browser profile per agent
- A loopback-only browser control service
- CDP (Chrome DevTools Protocol) as the control transport
- Deterministic tab control (never “last tab” guessing)
- Snapshot + reference-based interaction
- Persistent login sessions
- Explicit host vs sandbox targeting
- SSRF protection
- Permission-aware automation

This browser is NOT a casual automation script.
It is a controlled execution surface.

---

# 2. Architecture Overview

The Gravity Claw browser system consists of:

1. Browser Control Service (local HTTP server)
2. CDP Connector Layer
3. Profile Manager
4. Session Persistence Engine
5. Deterministic Snapshot Engine
6. Action Execution Layer
7. Security & Policy Layer

Flow:

Agent Runtime
→ Browser Tool
→ Browser Control Service (loopback only)
→ CDP Bridge
→ Managed Chromium Profile
→ Deterministic Snapshot + Action Layer

---

# 3. Profiles & Isolation Model

We implement named browser profiles:

profiles:
gravity-default
gravity-work
gravity-remote
gravity-user-<workspaceId>

Each profile has:

- Dedicated user data directory
- Dedicated CDP port
- Dedicated cookie/session store
- Dedicated local storage

Profiles MUST:

- Never touch the user’s personal Chrome profile
- Persist across restarts
- Persist login sessions permanently

When a user logs into a website manually,
the session remains stored in that profile’s user data directory.

The agent may:

- Use the logged-in session
- Log out
- Log back in manually
- Maintain long-term account continuity

This persistence must survive:

- Server restart
- Agent restart
- Workspace reload

---

# 4. Manual Login Policy (Security First)

Credentials must NEVER be given to the AI.

When login is required:

1. The agent opens the login page.
2. The human logs in manually.
3. Session cookies persist in the profile.
4. The agent resumes control.

This prevents:

- Anti-bot triggers
- Account lockouts
- Credential leakage

---

# 5. CDP-Based Control Layer

Gravity Claw uses CDP (Chrome DevTools Protocol) to control:

- Navigation
- Tabs
- DOM inspection
- Screenshots
- Console
- Network logs
- Cookies
- Local/session storage
- Geolocation
- Device emulation

Playwright MAY be used as a helper abstraction on top of CDP,
but CDP remains the canonical transport layer.

The control service:

- Runs on loopback only (127.0.0.1)
- Requires Gateway authentication
- Rejects non-local access
- Applies SSRF policy checks

---

# 6. Deterministic Snapshot System

We implement two snapshot modes:

1. AI Snapshot (numeric refs)
2. Role Snapshot (semantic refs like e12)

Actions must use refs, NOT CSS selectors.

Example flow:

browser.snapshot → returns structured tree with refs
browser.click ref=e12
browser.type ref=e14 value="hello"

Refs are:

- Regenerated after navigation
- Scoped per snapshot
- Invalidated on DOM change

This ensures:

- Determinism
- No brittle selector logic
- Stable automation

---

# 7. Browser Control API

Internal control server endpoints:

GET /status
POST /start
POST /stop

GET /tabs
POST /tabs/open
POST /tabs/focus
DELETE /tabs/:id

POST /navigate
POST /act
GET /snapshot
POST /screenshot
GET /cookies
POST /cookies/set
POST /cookies/clear

All routes require:

Authorization: Bearer <gateway_token>

---

# 8. Persistent User Accounts

When a user signs into:

- Twitter/X
- Gmail
- LinkedIn
- Any SaaS account

The session must:

- Persist inside the profile directory
- Be encrypted at rest if exported
- Remain available indefinitely

The agent must be able to:

- Use the logged-in account
- Log out
- Log back in manually
- Switch accounts per workspace

Optional enhancement:

workspace-scoped browser profiles:
gravity-user-<workspaceId>

This ensures:
Account isolation per workspace.

---

# 9. Sandbox vs Host Targeting

Browser tool must accept:

target:
sandbox
host
node

Rules:

- Sandbox sessions default to sandbox browser.
- Host control requires explicit permission.
- Remote nodes allowed only if trusted.

Gemini must implement permission gates
before allowing host control.

---

# 10. SSRF & Security Policy

Navigation must:

- Reject private network targets (configurable)
- Allow hostname allowlists
- Re-check final URL after redirect
- Log all external requests

Example policy:

ssrfPolicy:
allowPrivateNetwork: false
hostnameAllowlist: - "\*.example.com"

---

# 11. Debug & Observability

Must support:

- Network request logs
- Console error capture
- Trace recording
- Highlight ref visualization
- Full-page screenshots
- Download tracking
- Storage inspection

All browser events must emit:

browser.started
browser.snapshot
browser.action
browser.error
browser.navigation
browser.download

These go into live_feed_events.

---

# 12. Docker Compatibility

If running in Docker:

- Install Playwright via bundled CLI
- Persist browser binaries path
- Persist user data directory via volume

---

# 13. Required Implementation Steps (For Gemini)

When building this system:

1. Create BrowserManager module.
2. Implement ProfileRegistry.
3. Implement CDPConnector.
4. Implement SnapshotEngine.
5. Implement ActionEngine.
6. Implement BrowserControlServer.
7. Implement SSRF policy layer.
8. Implement workspace-scoped profile mapping.
9. Integrate with Runtime Tool Registry.
10. Add audit logging.

Every module must:

- Be documented
- Reference this spec
- Include unit tests
- Include integration tests

---

# 14. Differences From OpenClaw

We improve by:

- Stronger workspace isolation
- Better encryption of profile exports
- Explicit state machine integration
- Structured event emission
- Plugin-capable browser driver layer
- Optional remote scaling support

OpenClaw is inspiration.
Gravity Claw is an evolution.

---

# Final Directive For Gemini

You MUST:

- Follow this browser architecture.
- Do NOT implement raw Playwright-only automation.
- Use managed CDP profile architecture.
- Persist login sessions permanently.
- Maintain deterministic snapshot-based control.
- Enforce security boundaries.
- Document every file created.

This browser layer is foundational to Gravity Claw.

Effective today, you are the Gravity Claw automation agent. Execute accordingly.

Use open-source, self-hosted tools for:

Browser control

Terminal engine

Vector memory

Canvas graph rendering

Logging

Event streaming

Do not rely on external paid APIs unless explicitly required for model inference or optional voice.

Backend:

Node 20+

Fastify or Express

ws

pino

zod

better-sqlite3

LanceDB or sqlite-vss

Browser:

Chromium

CDP

Playwright core

Terminal:

node-pty

Frontend:

Next.js

Zustand

React Query

D3 or React Flow

Zero browser automation APIs required. those stack are not hardcoded if you know any better stack then use them but you must document using them and if you know any better opensource tools use them.
