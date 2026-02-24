// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §1-2
// Purpose: Fastify server entry point — health, metrics, auth, rate limiting
// Date: 2026-02-24

import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { initializeApp, shutdownApp } from './core/init.js';
import { getConfig } from './core/config/env.js';
import { getMetrics, getMetricsContentType } from './core/telemetry/index.js';
import authPlugin from './core/auth/middleware.js';
import rateLimitPlugin from './core/auth/rate-limiter.js';
import { createModuleLogger } from './core/logger/index.js';

const log = createModuleLogger('server');

/**
 * Build and configure the Fastify server instance.
 * Exported for testing (inject mode).
 */
export async function buildServer() {
  // Bootstrap foundation services
  const container = await initializeApp();
  const config = getConfig();

  // Create Fastify instance with pino logging
  const server = Fastify({
    logger: {
      level: config.LOG_LEVEL,
      transport:
        config.NODE_ENV === 'development'
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'SYS:standard',
                ignore: 'pid,hostname',
              },
            }
          : undefined,
    },
  });

  // ── Plugins ──────────────────────────────────────────────────────────────

  await server.register(cors, {
    origin: true,
    credentials: true,
  });

  await server.register(helmet, {
    contentSecurityPolicy: false, // Disable for API-only server
  });

  // Auth + Rate Limiting (applied globally)
  await server.register(authPlugin);
  await server.register(rateLimitPlugin, {
    maxRequestsPerMinute: config.RATE_LIMIT_RPM,
  });

  // ── Health Check ─────────────────────────────────────────────────────────

  server.get('/health', async (_request, _reply) => {
    return {
      status: 'ok',
      version: '0.2.0',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      services: {
        database: container.isInitialized,
        eventBus: container.isInitialized,
      },
    };
  });

  // ── Metrics ──────────────────────────────────────────────────────────────

  server.get('/metrics', async (_request, reply) => {
    const metrics = await getMetrics();
    reply.header('Content-Type', getMetricsContentType());
    return metrics;
  });

  // ── Readiness / Liveness (k8s) ───────────────────────────────────────────

  server.get('/ready', async (_request, _reply) => {
    if (!container.isInitialized) {
      _reply.code(503);
      return { status: 'not_ready' };
    }
    return { status: 'ready' };
  });

  // ── Graceful Shutdown ────────────────────────────────────────────────────

  const shutdown = async (signal: string) => {
    log.info({ signal }, 'Received shutdown signal');
    await shutdownApp();
    await server.close();
    log.info('Server closed');
    process.exit(0);
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));

  return server;
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  try {
    const config = (await import('./core/config/env.js')).validateEnv();
    const server = await buildServer();

    await server.listen({
      port: config.PORT,
      host: '0.0.0.0',
    });

    log.info(
      `\n  🦀 Gravity Claw running at http://localhost:${config.PORT}\n  📊 Metrics: http://localhost:${config.PORT}/metrics\n  💚 Health:  http://localhost:${config.PORT}/health\n`
    );
  } catch (err) {
    log.error({ error: err }, 'Failed to start server');
    process.exit(1);
  }
}

main();
