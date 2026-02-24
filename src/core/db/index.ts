// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §3-4, Gravity_Claw_Dependencies_Stack_Declaration §3
// Purpose: SQLite database singleton with migration system and event emission
// Date: 2026-02-24

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { createModuleLogger } from '../logger/index.js';

const log = createModuleLogger('database');

// ─── Types ───────────────────────────────────────────────────────────────────

export interface DBConfig {
  dbPath: string;
  migrationsDir: string;
}

// ─── Database Singleton ──────────────────────────────────────────────────────

let dbInstance: Database.Database | null = null;

const DEFAULT_DB_PATH = path.join(process.cwd(), 'data', 'gravity-claw.db');
const DEFAULT_MIGRATIONS_DIR = path.join(
  process.cwd(),
  'src',
  'core',
  'db',
  'migrations'
);

/**
 * Get or create the database singleton.
 *
 * Per Backend Architecture §3: SQLite via better-sqlite3 with WAL mode
 * for concurrent read performance.
 */
export function getDB(config?: Partial<DBConfig>): Database.Database {
  if (dbInstance) return dbInstance;

  const dbPath = config?.dbPath || process.env.DB_PATH || DEFAULT_DB_PATH;
  const resolvedPath = path.isAbsolute(dbPath)
    ? dbPath
    : path.join(process.cwd(), dbPath);

  // Ensure data directory exists
  const dir = path.dirname(resolvedPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    log.info({ dir }, 'Created data directory');
  }

  dbInstance = new Database(resolvedPath);

  // Enable WAL mode for better concurrent read performance
  dbInstance.pragma('journal_mode = WAL');
  dbInstance.pragma('foreign_keys = ON');
  dbInstance.pragma('busy_timeout = 5000');

  log.info({ path: resolvedPath }, 'Database initialized');

  return dbInstance;
}

/**
 * Run all migrations in order.
 * Tracks applied migrations in a `_migrations` meta-table.
 */
export function runMigrations(
  db: Database.Database,
  migrationsDir?: string
): void {
  const dir = migrationsDir || DEFAULT_MIGRATIONS_DIR;

  // Create migrations tracking table
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id    INTEGER PRIMARY KEY AUTOINCREMENT,
      name  TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // Read and sort migration files
  if (!fs.existsSync(dir)) {
    log.warn({ dir }, 'Migrations directory does not exist');
    return;
  }

  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  const applied = new Set(
    db
      .prepare('SELECT name FROM _migrations')
      .all()
      .map((row: any) => row.name)
  );

  const applyMigration = db.transaction((name: string, sql: string) => {
    db.exec(sql);
    db.prepare('INSERT INTO _migrations (name) VALUES (?)').run(name);
  });

  for (const file of files) {
    if (applied.has(file)) continue;

    const sql = fs.readFileSync(path.join(dir, file), 'utf-8');
    log.info({ migration: file }, 'Applying migration');

    try {
      applyMigration(file, sql);
      log.info({ migration: file }, 'Migration applied successfully');
    } catch (err) {
      log.error({ migration: file, error: err }, 'Migration failed');
      throw err;
    }
  }
}

/**
 * Initialize database: get instance and run migrations.
 */
export function initDB(config?: Partial<DBConfig>): Database.Database {
  const db = getDB(config);
  runMigrations(db, config?.migrationsDir);
  return db;
}

/**
 * Close the database connection (for graceful shutdown).
 */
export function closeDB(): void {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
    log.info('Database connection closed');
  }
}

/**
 * Reset the singleton (for testing).
 */
export function resetDB(): void {
  closeDB();
}
