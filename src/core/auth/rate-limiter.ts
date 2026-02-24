// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §6
// Purpose: Token bucket rate limiter + Fastify preHandler plugin
// Date: 2026-02-24

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import fp from 'fastify-plugin';
import { createModuleLogger } from '../logger/index.js';

const log = createModuleLogger('rate-limiter');

// ─── Token Bucket (framework-agnostic) ───────────────────────────────────────

interface BucketEntry {
  tokens: number;
  lastRefill: number;
}

/**
 * TokenBucketRateLimiter — In-memory rate limiter.
 *
 * Per Backend Architecture §6:
 * Default: 60 requests/minute per client (identified by IP or auth token).
 */
export class TokenBucketRateLimiter {
  private buckets: Map<string, BucketEntry> = new Map();
  private maxTokens: number;
  private refillRate: number; // tokens per ms
  private cleanupInterval: ReturnType<typeof setInterval> | null = null;

  constructor(
    maxRequestsPerMinute: number = 60,
    cleanupIntervalMs: number = 60_000
  ) {
    this.maxTokens = maxRequestsPerMinute;
    this.refillRate = maxRequestsPerMinute / 60_000;

    // Periodic cleanup of stale buckets
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      for (const [key, entry] of this.buckets.entries()) {
        if (now - entry.lastRefill > 120_000) {
          this.buckets.delete(key);
        }
      }
    }, cleanupIntervalMs);
  }

  /**
   * Try to consume a token. Returns true if allowed, false if rate-limited.
   */
  consume(key: string): boolean {
    const now = Date.now();
    let entry = this.buckets.get(key);

    if (!entry) {
      entry = { tokens: this.maxTokens - 1, lastRefill: now };
      this.buckets.set(key, entry);
      return true;
    }

    // Refill tokens based on elapsed time
    const elapsed = now - entry.lastRefill;
    const refill = elapsed * this.refillRate;
    entry.tokens = Math.min(this.maxTokens, entry.tokens + refill);
    entry.lastRefill = now;

    if (entry.tokens >= 1) {
      entry.tokens -= 1;
      return true;
    }

    return false;
  }

  /**
   * Get remaining tokens for a key.
   */
  remaining(key: string): number {
    const entry = this.buckets.get(key);
    return entry ? Math.floor(entry.tokens) : this.maxTokens;
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
    this.buckets.clear();
  }
}

// ─── Fastify Plugin ──────────────────────────────────────────────────────────

export interface RateLimitPluginOptions {
  maxRequestsPerMinute?: number;
}

/**
 * Fastify rate limit preHandler hook.
 * Uses auth token as key, falls back to IP.
 */
function createRateLimitHook(limiter: TokenBucketRateLimiter) {
  return async function rateLimitPreHandler(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    // Skip rate limit for health and metrics
    if (request.url === '/health' || request.url === '/metrics') {
      return;
    }

    const authHeader = request.headers.authorization;
    const key =
      authHeader?.split(' ')[1] ||
      request.ip ||
      'anonymous';

    if (!limiter.consume(key)) {
      log.warn({ key: key.substring(0, 8) + '...' }, 'Rate limit exceeded');
      reply
        .code(429)
        .headers({
          'Retry-After': '60',
          'X-RateLimit-Remaining': '0',
        })
        .send({ error: 'Rate limit exceeded. Try again later.' });
      return;
    }

    // Attach remaining count as header
    reply.header(
      'X-RateLimit-Remaining',
      String(limiter.remaining(key))
    );
  };
}

async function rateLimitPlugin(
  fastify: FastifyInstance,
  opts: RateLimitPluginOptions
): Promise<void> {
  const limiter = new TokenBucketRateLimiter(opts.maxRequestsPerMinute ?? 60);

  fastify.addHook('preHandler', createRateLimitHook(limiter));

  // Cleanup on close
  fastify.addHook('onClose', () => {
    limiter.destroy();
  });
}

export default fp(rateLimitPlugin, {
  name: 'gravity-claw-rate-limit',
  fastify: '5.x',
});
