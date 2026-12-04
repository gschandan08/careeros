import { describe, expect, it } from 'vitest';
import { createRateLimiter } from './rateLimiter.mjs';

describe('bounded sliding-window rate limiter', () => {
  it('enforces the per-client request limit and releases it after the window', () => {
    let now = 1_000;
    const limiter = createRateLimiter({
      windowMs: 1_000,
      maxRequestsPerClient: 2,
      maxRequestsGlobal: 10,
      now: () => now,
    });

    expect(limiter.allow('student-1')).toBe(true);
    expect(limiter.allow('student-1')).toBe(true);
    expect(limiter.allow('student-1')).toBe(false);
    now += 1_001;
    expect(limiter.allow('student-1')).toBe(true);
  });

  it('enforces a shared per-process ceiling across different clients', () => {
    const limiter = createRateLimiter({
      maxRequestsPerClient: 5,
      maxRequestsGlobal: 2,
      now: () => 5_000,
    });

    expect(limiter.allow('student-1')).toBe(true);
    expect(limiter.allow('student-2')).toBe(true);
    expect(limiter.allow('student-3')).toBe(false);
    expect(limiter.globalRequestCount).toBe(2);
  });

  it('keeps client state bounded under high-cardinality traffic and evicts expired entries', () => {
    let now = 10_000;
    const limiter = createRateLimiter({
      windowMs: 1_000,
      maxRequestsPerClient: 5,
      maxRequestsGlobal: 1_000,
      maxClients: 3,
      now: () => now,
    });

    for (let index = 0; index < 20; index += 1) {
      expect(limiter.allow(`client-${index}`)).toBe(true);
      expect(limiter.clientCount).toBeLessThanOrEqual(3);
    }

    now += 1_001;
    expect(limiter.allow('fresh-client')).toBe(true);
    expect(limiter.clientCount).toBe(1);
  });
});
