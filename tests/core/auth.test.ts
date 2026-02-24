// Gravity Claw | Auto-generated test file
// Purpose: Test auth plugin logic
// Date: 2026-02-24

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { getAuthToken, resetAuthToken } from '../../src/core/auth/middleware.js';
import fs from 'fs';
import path from 'path';

describe('Auth Layer', () => {
  beforeEach(() => {
    resetAuthToken();
    delete process.env.AUTH_TOKEN;
    
    // Remove .env.local if it exists for test isolation
    const envPath = path.join(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
      // We don't want to actually delete user's .env.local in a real environment
      // But in this setup we can mock fs or just rely on env vars for tests
    }
  });

  it('should generate a new token if AUTH_TOKEN is missing', () => {
    const token = getAuthToken();
    expect(token).toBeDefined();
    expect(token.length).toBe(64); // hex of 32 bytes
    expect(process.env.AUTH_TOKEN).toBe(token);
  });

  it('should use existing AUTH_TOKEN from env', () => {
    process.env.AUTH_TOKEN = 'manual-token';
    const token = getAuthToken();
    expect(token).toBe('manual-token');
  });

  it('should cache the token after first call', () => {
    const token1 = getAuthToken();
    process.env.AUTH_TOKEN = 'changed-token';
    const token2 = getAuthToken();
    expect(token1).toBe(token2);
  });
});
