-- Gravity Claw | Auto-generated migration
-- Source spec references: Gravity_Claw_Dependencies_Stack_Declaration §3, Gravity_Claw_Feature_Implementation_Manual §5
-- Purpose: FTS5 virtual tables for full-text search on memory entries
-- Date: 2026-02-24

-- FTS5 virtual table for memory content search
CREATE VIRTUAL TABLE IF NOT EXISTS memory_entries_fts USING fts5(
  content,
  namespace,
  content='memory_entries',
  content_rowid='rowid'
);

-- Triggers to keep FTS5 in sync with memory_entries
CREATE TRIGGER IF NOT EXISTS memory_entries_ai AFTER INSERT ON memory_entries BEGIN
  INSERT INTO memory_entries_fts(rowid, content, namespace)
  VALUES (new.rowid, new.content, new.namespace);
END;

CREATE TRIGGER IF NOT EXISTS memory_entries_ad AFTER DELETE ON memory_entries BEGIN
  INSERT INTO memory_entries_fts(memory_entries_fts, rowid, content, namespace)
  VALUES ('delete', old.rowid, old.content, old.namespace);
END;

CREATE TRIGGER IF NOT EXISTS memory_entries_au AFTER UPDATE ON memory_entries BEGIN
  INSERT INTO memory_entries_fts(memory_entries_fts, rowid, content, namespace)
  VALUES ('delete', old.rowid, old.content, old.namespace);
  INSERT INTO memory_entries_fts(rowid, content, namespace)
  VALUES (new.rowid, new.content, new.namespace);
END;
