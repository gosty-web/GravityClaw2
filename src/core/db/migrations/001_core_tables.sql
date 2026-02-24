-- Gravity Claw | Auto-generated migration
-- Source spec references: Gravity_Claw_Backend_Architecture §4, Gravity_Claw_Feature_Implementation_Manual §1-16
-- Purpose: Core database tables for Phase 1
-- Date: 2026-02-24

-- ─── Workspaces ───────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS workspaces (
  id           TEXT PRIMARY KEY,
  name         TEXT NOT NULL,
  description  TEXT DEFAULT '',
  config       TEXT DEFAULT '{}',    -- JSON
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─── Agents ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS agents (
  id            TEXT PRIMARY KEY,
  workspace_id  TEXT NOT NULL REFERENCES workspaces(id),
  name          TEXT NOT NULL,
  role          TEXT DEFAULT 'assistant',
  soul          TEXT DEFAULT '',       -- SOUL.md content override
  model         TEXT DEFAULT 'gpt-4o',
  provider_id   TEXT DEFAULT 'openai',
  config        TEXT DEFAULT '{}',     -- JSON: temperature, maxTokens, etc.
  state         TEXT DEFAULT 'idle',   -- idle | thinking | streaming | error | terminated
  max_iterations INTEGER DEFAULT 25,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_agents_workspace ON agents(workspace_id);

-- ─── Conversations ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS conversations (
  id            TEXT PRIMARY KEY,
  agent_id      TEXT NOT NULL REFERENCES agents(id),
  workspace_id  TEXT NOT NULL REFERENCES workspaces(id),
  title         TEXT DEFAULT 'New Conversation',
  metadata      TEXT DEFAULT '{}',     -- JSON
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_conversations_agent ON conversations(agent_id);

-- ─── Conversation Messages ───────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS conversation_messages (
  id               TEXT PRIMARY KEY,
  conversation_id  TEXT NOT NULL REFERENCES conversations(id),
  role             TEXT NOT NULL,       -- user | assistant | system | tool
  content          TEXT NOT NULL DEFAULT '',
  tool_calls       TEXT DEFAULT '[]',   -- JSON array of tool calls
  tool_results     TEXT DEFAULT '[]',   -- JSON array of tool results
  token_usage      TEXT DEFAULT '{}',   -- JSON: promptTokens, completionTokens
  model            TEXT DEFAULT '',
  provider_id      TEXT DEFAULT '',
  metadata         TEXT DEFAULT '{}',   -- JSON
  created_at       TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON conversation_messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_created ON conversation_messages(created_at);

-- ─── Live Feed Events ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS live_feed_events (
  id            TEXT PRIMARY KEY,
  workspace_id  TEXT NOT NULL,
  agent_id      TEXT DEFAULT '',
  event_type    TEXT NOT NULL,
  icon          TEXT DEFAULT '📌',
  title         TEXT NOT NULL,
  detail        TEXT DEFAULT '',
  metadata      TEXT DEFAULT '{}',      -- JSON
  level         TEXT DEFAULT 'info',    -- info | warn | error | debug
  group_id      TEXT DEFAULT '',
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_feed_workspace ON live_feed_events(workspace_id);
CREATE INDEX IF NOT EXISTS idx_feed_created ON live_feed_events(created_at);
CREATE INDEX IF NOT EXISTS idx_feed_agent ON live_feed_events(agent_id);

-- ─── Memory Entries ───────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS memory_entries (
  id            TEXT PRIMARY KEY,
  workspace_id  TEXT NOT NULL,
  agent_id      TEXT DEFAULT '',
  namespace     TEXT NOT NULL,          -- agent:<id>, workspace:<id>, global
  content       TEXT NOT NULL,
  embedding     BLOB DEFAULT NULL,      -- float32 vector (Phase 2)
  metadata      TEXT DEFAULT '{}',      -- JSON: source, tags, importance
  importance    REAL DEFAULT 0.5,
  access_count  INTEGER DEFAULT 0,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_memory_namespace ON memory_entries(namespace);
CREATE INDEX IF NOT EXISTS idx_memory_workspace ON memory_entries(workspace_id);

-- ─── Providers ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS providers (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  adapter_type  TEXT NOT NULL,          -- openai | gemini | anthropic | xai
  config        TEXT DEFAULT '{}',      -- JSON: apiKey (encrypted), baseUrl, models
  is_default    INTEGER DEFAULT 0,
  is_active     INTEGER DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─── Skills ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS skills (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL UNIQUE,
  description   TEXT DEFAULT '',
  source_code   TEXT NOT NULL,
  version       TEXT DEFAULT '1.0.0',
  author_agent  TEXT DEFAULT '',
  test_results  TEXT DEFAULT '{}',      -- JSON
  is_approved   INTEGER DEFAULT 0,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─── Terminal Sessions ────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS terminal_sessions (
  id            TEXT PRIMARY KEY,
  agent_id      TEXT NOT NULL REFERENCES agents(id),
  workspace_id  TEXT NOT NULL,
  shell         TEXT DEFAULT '',
  cwd           TEXT DEFAULT '',
  is_alive      INTEGER DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─── Terminal History ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS terminal_history (
  id            TEXT PRIMARY KEY,
  session_id    TEXT NOT NULL REFERENCES terminal_sessions(id),
  command       TEXT NOT NULL,
  output        TEXT DEFAULT '',
  exit_code     INTEGER DEFAULT NULL,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_terminal_history_session ON terminal_history(session_id);

-- ─── Audit Log ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS audit_log (
  id            TEXT PRIMARY KEY,
  workspace_id  TEXT DEFAULT '',
  agent_id      TEXT DEFAULT '',
  action        TEXT NOT NULL,
  resource_type TEXT DEFAULT '',
  resource_id   TEXT DEFAULT '',
  detail        TEXT DEFAULT '{}',      -- JSON
  level         TEXT DEFAULT 'info',
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_agent ON audit_log(agent_id);

-- ─── Scheduled Tasks ─────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS scheduled_tasks (
  id            TEXT PRIMARY KEY,
  workspace_id  TEXT NOT NULL,
  agent_id      TEXT DEFAULT '',
  task_type     TEXT NOT NULL,
  config        TEXT DEFAULT '{}',      -- JSON
  cron_expr     TEXT DEFAULT '',
  next_run_at   TEXT DEFAULT '',
  last_run_at   TEXT DEFAULT '',
  is_active     INTEGER DEFAULT 1,
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─── Agency Workspaces (Phase 3 prep) ─────────────────────────────────────────

CREATE TABLE IF NOT EXISTS agency_workspaces (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  description   TEXT DEFAULT '',
  config        TEXT DEFAULT '{}',      -- JSON
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─── Team Workspaces (Phase 3 prep) ───────────────────────────────────────────

CREATE TABLE IF NOT EXISTS team_workspaces (
  id            TEXT PRIMARY KEY,
  agency_id     TEXT REFERENCES agency_workspaces(id),
  name          TEXT NOT NULL,
  description   TEXT DEFAULT '',
  config        TEXT DEFAULT '{}',      -- JSON
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ─── Team Members (Phase 3 prep) ──────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS team_members (
  team_id       TEXT NOT NULL REFERENCES team_workspaces(id),
  agent_id      TEXT NOT NULL REFERENCES agents(id),
  role          TEXT DEFAULT 'member',
  joined_at     TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (team_id, agent_id)
);
