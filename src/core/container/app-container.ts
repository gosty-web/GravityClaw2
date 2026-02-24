// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §13
// Purpose: Simplified DI container — foundation services only (DB, EventBus)
// Date: 2026-02-24

import Database from 'better-sqlite3';
import { SystemEventBus } from '../events/event-bus.js';
import { initDB, closeDB } from '../db/index.js';
import { createModuleLogger } from '../logger/index.js';
import { getConfig } from '../config/env.js';

const log = createModuleLogger('container');

/**
 * AppContainer — Service registry for foundation layer.
 *
 * Per Backend Architecture §13:
 * Central DI container that initializes and holds service singletons.
 * Foundation-only: DB + EventBus. Agent services added in later phases.
 */
export class AppContainer {
  private _db: Database.Database | null = null;
  private _eventBus: SystemEventBus | null = null;
  private _initialized = false;

  get db(): Database.Database {
    if (!this._db) throw new Error('Container not initialized — DB unavailable');
    return this._db;
  }

  get eventBus(): SystemEventBus {
    if (!this._eventBus)
      throw new Error('Container not initialized — EventBus unavailable');
    return this._eventBus;
  }

  get isInitialized(): boolean {
    return this._initialized;
  }

  /**
   * Initialize all foundation services.
   */
  async init(): Promise<void> {
    if (this._initialized) return;

    log.info('Initializing AppContainer...');

    // 1. EventBus — must be first (other services emit events)
    this._eventBus = new SystemEventBus();

    // 2. Database — init + run migrations
    const config = getConfig();
    this._db = initDB({ dbPath: config.DB_PATH });

    this._initialized = true;
    log.info('AppContainer initialized ✓');
  }

  /**
   * Graceful shutdown: close DB, remove event listeners.
   */
  async shutdown(): Promise<void> {
    log.info('Shutting down AppContainer...');

    if (this._eventBus) {
      this._eventBus.emit('system.shutting_down', {
        state: 'shutting_down',
        timestamp: Date.now(),
      });
      this._eventBus.removeAllListeners();
      this._eventBus = null;
    }

    closeDB();
    this._db = null;
    this._initialized = false;

    log.info('AppContainer shutdown complete');
  }
}

// ─── Singleton ───────────────────────────────────────────────────────────────

let container: AppContainer | null = null;

export function getContainer(): AppContainer {
  if (!container) {
    container = new AppContainer();
  }
  return container;
}

/**
 * Reset the container singleton (for testing).
 */
export function resetContainer(): void {
  container = null;
}
