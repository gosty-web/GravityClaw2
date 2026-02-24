// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §5, Gravity_Claw_System_Integration_Map §5
// Purpose: Fastify auth plugin — Bearer token validation as preHandler hook
// Date: 2026-02-24

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';
import { randomBytes } from 'crypto';
import fs from 'fs';
import path from 'path';
import { createModuleLogger } from '../logger/index.js';

const log = createModuleLogger('auth');

let cachedToken: string | null = null;

/**
 * Get or generate the auth token.
 *
 * Per Backend Architecture §5:
 * - Token is stored in AUTH_TOKEN env var
 * - If empty, auto-generated on first boot and persisted to .env.local
 */
export function getAuthToken(): string {
  if (cachedToken) return cachedToken;

  let token = process.env.AUTH_TOKEN || '';

  if (!token) {
    token = randomBytes(32).toString('hex');
    log.info('Auto-generated AUTH_TOKEN (no token was set)');

    // Persist to .env.local
    const envPath = path.join(process.cwd(), '.env.local');
    try {
      let content = '';
      if (fs.existsSync(envPath)) {
        content = fs.readFileSync(envPath, 'utf-8');
      }
      if (!content.includes('AUTH_TOKEN=')) {
        content += `\nAUTH_TOKEN=${token}\n`;
      } else {
        content = content.replace(/AUTH_TOKEN=.*/, `AUTH_TOKEN=${token}`);
      }
      fs.writeFileSync(envPath, content, 'utf-8');
      log.info('AUTH_TOKEN persisted to .env.local');
    } catch (err) {
      log.warn({ error: err }, 'Could not persist AUTH_TOKEN to .env.local');
    }

    process.env.AUTH_TOKEN = token;
  }

  cachedToken = token;
  return token;
}

/**
 * Reset cached token (for testing).
 */
export function resetAuthToken(): void {
  cachedToken = null;
}

/**
 * Fastify auth preHandler hook.
 *
 * Per System Integration Map §5:
 * All API endpoints require Bearer token authentication.
 */
export async function authPreHandler(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  // Skip auth for health and metrics endpoints
  if (request.url === '/health' || request.url === '/metrics') {
    return;
  }

  const authHeader = request.headers.authorization;

  if (!authHeader) {
    reply.code(401).send({ error: 'Missing Authorization header' });
    return;
  }

  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    reply
      .code(401)
      .send({ error: 'Invalid authorization format. Use: Bearer <token>' });
    return;
  }

  const expected = getAuthToken();

  if (token !== expected) {
    log.warn('Invalid auth token attempt');
    reply.code(401).send({ error: 'Invalid token' });
    return;
  }
}

/**
 * Fastify plugin that registers auth as a global preHandler.
 */
async function authPlugin(fastify: FastifyInstance): Promise<void> {
  fastify.addHook('preHandler', authPreHandler);
}

export default fp(authPlugin, {
  name: 'gravity-claw-auth',
  fastify: '5.x',
});
