// Gravity Claw | Auto-generated test file
// Purpose: Test token bucket rate limiting logic
// Date: 2026-02-24

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { TokenBucketRateLimiter } from '../../src/core/auth/rate-limiter.js';

describe('TokenBucketRateLimiter', () => {
  let limiter: TokenBucketRateLimiter;

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    if (limiter) limiter.destroy();
    vi.useRealTimers();
  });

  it('should allow initial requests up to max tokens', () => {
    limiter = new TokenBucketRateLimiter(5);
    const key = 'user1';

    expect(limiter.consume(key)).toBe(true); // 1
    expect(limiter.consume(key)).toBe(true); // 2
    expect(limiter.consume(key)).toBe(true); // 3
    expect(limiter.consume(key)).toBe(true); // 4
    expect(limiter.consume(key)).toBe(true); // 5
    expect(limiter.consume(key)).toBe(false); // 6th should fail
  });

  it('should track remaining tokens correctly', () => {
    limiter = new TokenBucketRateLimiter(10);
    const key = 'user1';

    expect(limiter.remaining(key)).toBe(10);
    limiter.consume(key);
    expect(limiter.remaining(key)).toBe(9);
    limiter.consume(key);
    expect(limiter.remaining(key)).toBe(8);
  });

  it('should refill tokens over time', () => {
    // 60 tokens per minute = 1 token per second
    limiter = new TokenBucketRateLimiter(60);
    const key = 'user1';

    // Consume all tokens
    for (let i = 0; i < 60; i++) limiter.consume(key);
    expect(limiter.consume(key)).toBe(false);

    // Advance 1 second
    vi.advanceTimersByTime(1000);
    expect(limiter.consume(key)).toBe(true);
    expect(limiter.consume(key)).toBe(false);

    // Advance 10 seconds
    vi.advanceTimersByTime(10000);
    expect(limiter.remaining(key)).toBe(10);
  });

  it('should cap tokens at maxRequestsPerMinute', () => {
    limiter = new TokenBucketRateLimiter(5);
    const key = 'user1';

    vi.advanceTimersByTime(10 * 60 * 1000); // Wait 10 minutes
    expect(limiter.remaining(key)).toBe(5);
  });

  it('should isolate buckets by key', () => {
    limiter = new TokenBucketRateLimiter(2);
    
    expect(limiter.consume('user1')).toBe(true);
    expect(limiter.consume('user1')).toBe(true);
    expect(limiter.consume('user1')).toBe(false);

    expect(limiter.consume('user2')).toBe(true);
    expect(limiter.consume('user2')).toBe(true);
    expect(limiter.consume('user2')).toBe(false);
  });

  it('should cleanup stale buckets', () => {
    limiter = new TokenBucketRateLimiter(10, 1000); // cleanup every 1s
    limiter.consume('user1');

    vi.advanceTimersByTime(130000); // 130s > 120s threshold
    // Force cleanup interval to fire
    vi.runOnlyPendingTimers();

    // Key should have been deleted, so next consume should behave like a new bucket
    expect(limiter.remaining('user1')).toBe(10);
  });
});
