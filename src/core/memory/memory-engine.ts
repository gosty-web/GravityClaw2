// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Feature_Implementation_Manual §5, Gravity_Claw_Dependencies_Stack_Declaration §6
// Purpose: Basic memory engine with FTS5 full-text search
// Date: 2026-02-24

import { v4 as uuidv4 } from 'uuid';
import Database from 'better-sqlite3';
import { SystemEventBus } from '@/src/core/events/event-bus';
import { createModuleLogger } from '@/src/core/logger';

const log = createModuleLogger('memory-engine');

export interface MemoryEntry {
  id: string;
  workspaceId: string;
  agentId: string;
  namespace: string;
  content: string;
  metadata: Record<string, unknown>;
  importance: number;
  accessCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface MemoryWriteParams {
  workspaceId: string;
  agentId?: string;
  namespace: string;
  content: string;
  metadata?: Record<string, unknown>;
  importance?: number;
}

export interface MemorySearchParams {
  query: string;
  namespace?: string;
  workspaceId?: string;
  limit?: number;
}

/**
 * MemoryEngine — Basic memory system with FTS5 search.
 *
 * Per Feature Implementation Manual §5:
 * - Write memories to SQLite with namespace isolation
 * - Search using FTS5 full-text search
 * - Vector search deferred to Phase 2 (LanceDB/sqlite-vss)
 */
export class MemoryEngine {
  private db: Database.Database;
  private eventBus: SystemEventBus;

  constructor(db: Database.Database, eventBus: SystemEventBus) {
    this.db = db;
    this.eventBus = eventBus;
  }

  /**
   * Write a memory entry.
   */
  write(params: MemoryWriteParams): string {
    const id = uuidv4();

    this.db
      .prepare(
        `INSERT INTO memory_entries (id, workspace_id, agent_id, namespace, content, metadata, importance)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        params.workspaceId,
        params.agentId || '',
        params.namespace,
        params.content,
        JSON.stringify(params.metadata || {}),
        params.importance || 0.5
      );

    this.eventBus.emit('memory.write', {
      agentId: params.agentId || '',
      workspaceId: params.workspaceId,
      namespace: params.namespace,
      entryId: id,
      operation: 'write',
      timestamp: Date.now(),
    });

    log.debug({ id, namespace: params.namespace }, 'Memory written');
    return id;
  }

  /**
   * Search memories using FTS5 full-text search.
   */
  search(params: MemorySearchParams): MemoryEntry[] {
    let sql = `
      SELECT m.*, rank
      FROM memory_entries m
      JOIN memory_entries_fts fts ON m.rowid = fts.rowid
      WHERE memory_entries_fts MATCH ?
    `;
    const sqlParams: (string | number)[] = [params.query];

    if (params.namespace) {
      sql += ' AND m.namespace = ?';
      sqlParams.push(params.namespace);
    }

    if (params.workspaceId) {
      sql += ' AND m.workspace_id = ?';
      sqlParams.push(params.workspaceId);
    }

    sql += ' ORDER BY rank LIMIT ?';
    sqlParams.push(params.limit || 10);

    const rows = this.db.prepare(sql).all(...sqlParams) as any[];

    // Update access counts
    const updateStmt = this.db.prepare(
      "UPDATE memory_entries SET access_count = access_count + 1, updated_at = datetime('now') WHERE id = ?"
    );
    for (const row of rows) {
      updateStmt.run(row.id);
    }

    return rows.map(this.mapRow);
  }

  /**
   * Get memories by namespace.
   */
  getByNamespace(
    namespace: string,
    limit: number = 20
  ): MemoryEntry[] {
    const rows = this.db
      .prepare(
        'SELECT * FROM memory_entries WHERE namespace = ? ORDER BY created_at DESC LIMIT ?'
      )
      .all(namespace, limit) as any[];

    return rows.map(this.mapRow);
  }

  /**
   * Delete a memory entry.
   */
  delete(id: string): void {
    const entry = this.db
      .prepare('SELECT * FROM memory_entries WHERE id = ?')
      .get(id) as any;

    if (entry) {
      this.db.prepare('DELETE FROM memory_entries WHERE id = ?').run(id);

      this.eventBus.emit('memory.write', {
        agentId: entry.agent_id,
        workspaceId: entry.workspace_id,
        namespace: entry.namespace,
        entryId: id,
        operation: 'delete',
        timestamp: Date.now(),
      });
    }
  }

  private mapRow(row: any): MemoryEntry {
    return {
      id: row.id,
      workspaceId: row.workspace_id,
      agentId: row.agent_id,
      namespace: row.namespace,
      content: row.content,
      metadata: JSON.parse(row.metadata || '{}'),
      importance: row.importance,
      accessCount: row.access_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
