// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §13, Gravity_Claw_System_Integration_Map §2
// Purpose: Foundation bootstrap — initializes container and returns it
// Date: 2026-02-24

import { getContainer, AppContainer } from './container/app-container.js';
import { validateEnv } from './config/env.js';
import { createModuleLogger } from './logger/index.js';

const log = createModuleLogger('app-init');

let initialized = false;

/**
 * Bootstrap the foundation layer.
 * Called once on server startup.
 *
 * Sequence:
 *  1. Validate environment variables
 *  2. Initialize AppContainer (DB + EventBus)
 *  3. Emit system.ready
 */
export async function initializeApp(): Promise<AppContainer> {
  if (initialized) return getContainer();

  log.info('Bootstrapping Gravity Claw foundation...');

  // 1. Validate env
  const config = validateEnv();
  log.info(
    {
      port: config.PORT,
      dbPath: config.DB_PATH,
      env: config.NODE_ENV,
      logLevel: config.LOG_LEVEL,
    },
    'Environment validated'
  );

  // 2. Initialize container
  const container = getContainer();
  await container.init();

  // 3. Emit system.ready
  container.eventBus.emit('system.ready', {
    state: 'ready',
    timestamp: Date.now(),
  });

  initialized = true;
  log.info('Gravity Claw foundation bootstrap complete ✓');

  return container;
}

/**
 * Get the already-initialized container.
 * Auto-initializes if not yet started.
 */
export async function getApp(): Promise<AppContainer> {
  if (!initialized) {
    return initializeApp();
  }
  return getContainer();
}

/**
 * Graceful shutdown.
 */
export async function shutdownApp(): Promise<void> {
  log.info('Shutting down Gravity Claw...');
  const container = getContainer();
  await container.shutdown();
  initialized = false;
  log.info('Gravity Claw shutdown complete');
}

/**
 * Reset state (for testing).
 */
export function resetInit(): void {
  initialized = false;
}
