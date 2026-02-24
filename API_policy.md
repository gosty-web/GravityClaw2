# -----------------------------

# FILE 2 — Zero External API Policy

# -----------------------------

api_policy_doc = """

# Gravity Claw — Zero External API Policy

This document defines the external API usage policy for Gravity Claw.

The purpose is to prevent unnecessary SaaS dependency,
reduce operational cost, and maintain architectural sovereignty.

---

# 1. Core Principle

Gravity Claw must not depend on external APIs for:

- Browser automation
- Terminal execution
- Vector storage
- Database storage
- Real-time communication
- State management
- Event streaming
- Logging
- Monitoring
- File storage

These systems must be local-first and open-source powered.

---

# 2. Approved External API Categories

The following external APIs are permitted:

1. AI Model Providers
   - Used only for inference and embeddings

2. Optional Voice Providers
   - Only if user explicitly enables

3. Optional OAuth Providers
   - Only for user authentication convenience

All other SaaS integrations require explicit architectural review.

---

# 3. Explicitly Disallowed Dependencies

The system must not require:

- Hosted vector databases (Pinecone, etc.)
- Managed database services by default
- Hosted browser automation APIs
- Managed real-time infrastructure services
- Cloud-only storage requirements
- Mandatory external telemetry services

---

# 4. Local-First Guarantee

Gravity Claw must be runnable via:

npm install
npm run dev

With only:

- Node.js
- SQLite
- Chromium

AI providers are the only required internet dependency.

---

# 5. Security Justification

Reducing external API usage:

- Reduces attack surface
- Prevents credential sprawl
- Avoids vendor lock-in
- Improves data sovereignty
- Improves long-term sustainability

---

# 6. Gemini Enforcement Directive

Gemini agents operating inside Antigravity must:

- Prefer open-source tools
- Reject unnecessary SaaS integrations
- Justify any external API usage
- Document all new external dependencies
- Never introduce hidden service dependencies

---

# 7. Future Scalability

If distributed scaling is introduced:

- Redis may be allowed (self-hosted)
- External vector DB allowed only if self-hosted
- Load balancer allowed (Nginx, Caddy, etc.)

SaaS services remain optional, not mandatory.

---

# End of Zero External API Policy

"""

api_policy_path = "/mnt/data/Gravity_Claw_Zero_External_API_Policy.md"
with open(api_policy_path, "w") as f:
f.write(api_policy_doc)

stack_path, api_policy_path
