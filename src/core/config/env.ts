// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §2, §5
// Purpose: Zod-based environment validation — validates and exports typed config
// Date: 2026-02-24

import { z } from 'zod';
import { randomBytes } from 'crypto';

// ─── Schema ──────────────────────────────────────────────────────────────────

const envSchema = z.object({
  /** Bearer token for API auth. Auto-generated if empty. */
  AUTH_TOKEN: z
    .string()
    .min(1)
    .default(() => randomBytes(32).toString('hex')),

  /** Server port */
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),

  /** Path to SQLite database file */
  DB_PATH: z.string().default('data/gravity-claw.db'),

  /** Runtime environment */
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  /** Minimum log level */
  LOG_LEVEL: z
    .enum(['trace', 'debug', 'info', 'warn', 'error', 'fatal'])
    .default('info'),

  /** Rate limit: max requests per minute per client */
  RATE_LIMIT_RPM: z.coerce.number().int().min(1).default(60),
});

export type EnvConfig = z.infer<typeof envSchema>;

// ─── Validation ──────────────────────────────────────────────────────────────

let _config: EnvConfig | null = null;

/**
 * Validate environment variables and return typed config.
 * Throws a descriptive error if validation fails.
 *
 * Per Backend Architecture §2:
 * "All configuration must be validated at startup."
 */
export function validateEnv(
  env: Record<string, string | undefined> = process.env
): EnvConfig {
  const result = envSchema.safeParse(env);

  if (!result.success) {
    const formatted = result.error.issues
      .map((i) => `  • ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(
      `Environment validation failed:\n${formatted}\n\nSee .env.example for required variables.`
    );
  }

  _config = result.data;
  return _config;
}

/**
 * Get the validated config. Must call validateEnv() first.
 */
export function getConfig(): EnvConfig {
  if (!_config) {
    throw new Error(
      'Config not initialized. Call validateEnv() during startup.'
    );
  }
  return _config;
}

/**
 * Reset config (for testing).
 */
export function resetConfig(): void {
  _config = null;
}
