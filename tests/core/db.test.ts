// Gravity Claw | Auto-generated test file
// Purpose: Test database initialization and migrations
// Date: 2026-02-24

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { getDB, initDB, closeDB, resetDB } from '../../src/core/db/index.js';
import fs from 'fs';
import path from 'path';

describe('Database Layer', () => {
  const testDbPath = 'data/test-gravity.db';

  beforeEach(() => {
    resetDB();
    if (fs.existsSync(testDbPath)) {
      fs.unlinkSync(testDbPath);
    }
  });

  afterEach(() => {
    closeDB();
    if (fs.existsSync(testDbPath)) {
      try {
        fs.unlinkSync(testDbPath);
      } catch (e) {}
    }
  });

  it('should initialize database and run migrations', () => {
    const db = initDB({ dbPath: testDbPath });
    
    // Check if _migrations table exists
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    const tableNames = tables.map((t: any) => t.name);
    
    expect(tableNames).toContain('_migrations');
    expect(tableNames).toContain('agents');
    expect(tableNames).toContain('conversations');
    
    // Check if migrations were recorded
    const migrationCount = db.prepare("SELECT COUNT(*) as count FROM _migrations").get() as any;
    expect(migrationCount.count).toBeGreaterThan(0);
  });

  it('should handle singleton instance correctly', () => {
    const db1 = getDB({ dbPath: testDbPath });
    const db2 = getDB({ dbPath: testDbPath });
    expect(db1).toBe(db2);
  });

  it('should enable WAL mode', () => {
    const db = getDB({ dbPath: testDbPath });
    const journalMode = db.pragma('journal_mode');
    // Result is usually [{journal_mode: 'wal'}] or just 'wal' depending on better-sqlite3 version/call
    expect(journalMode[0].journal_mode).toBe('wal');
  });
});
