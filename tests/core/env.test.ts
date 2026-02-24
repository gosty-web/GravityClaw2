// Gravity Claw | Auto-generated test file
// Purpose: Test environment validation logic
// Date: 2026-02-24

import { describe, it, expect, beforeEach } from 'vitest';
import { validateEnv, getConfig, resetConfig } from '../../src/core/config/env.js';

describe('Environment Validation', () => {
  beforeEach(() => {
    resetConfig();
    // Clear relevant env vars
    delete process.env.AUTH_TOKEN;
    delete process.env.PORT;
    delete process.env.DB_PATH;
    delete process.env.NODE_ENV;
    delete process.env.LOG_LEVEL;
    delete process.env.RATE_LIMIT_RPM;
  });

  it('should validate and return default config when no env vars are set', () => {
    const config = validateEnv({});
    expect(config.PORT).toBe(4000);
    expect(config.NODE_ENV).toBe('development');
    expect(config.AUTH_TOKEN).toBeDefined();
    expect(config.AUTH_TOKEN.length).toBeGreaterThan(0);
    expect(config.DB_PATH).toBe('data/gravity-claw.db');
  });

  it('should use provided env vars', () => {
    const config = validateEnv({
      AUTH_TOKEN: 'test-token',
      PORT: '5000',
      NODE_ENV: 'production',
      LOG_LEVEL: 'debug',
      RATE_LIMIT_RPM: '100',
    });

    expect(config.AUTH_TOKEN).toBe('test-token');
    expect(config.PORT).toBe(5000);
    expect(config.NODE_ENV).toBe('production');
    expect(config.LOG_LEVEL).toBe('debug');
    expect(config.RATE_LIMIT_RPM).toBe(100);
  });

  it('should throw error on invalid port', () => {
    expect(() => validateEnv({ PORT: 'not-a-number' })).toThrow();
    expect(() => validateEnv({ PORT: '70000' })).toThrow();
  });

  it('should throw error on invalid node_env', () => {
    expect(() => validateEnv({ NODE_ENV: 'invalid' as any })).toThrow();
  });

  it('should throw error if getConfig is called before validateEnv', () => {
    expect(() => getConfig()).toThrow('Config not initialized');
  });

  it('should return the same config on multiple getConfig calls', () => {
    const config1 = validateEnv({ AUTH_TOKEN: 'fixed-token' });
    const config2 = getConfig();
    expect(config1).toBe(config2);
  });
});
