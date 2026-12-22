import { Redis } from 'ioredis';
import type { DependencyStatus } from './db.js';

/** Shared Redis client (Upstash). Used only by the Market Data `repo/` layer. */
export function createCache(url: string | undefined): Redis | null {
  return url ? new Redis(url, { lazyConnect: true, maxRetriesPerRequest: 1 }) : null;
}

export async function checkCache(cache: Redis | null): Promise<DependencyStatus> {
  if (!cache) return 'not_configured';
  try {
    if (cache.status === 'wait') await cache.connect();
    return (await cache.ping()) === 'PONG' ? 'ok' : 'unreachable';
  } catch {
    return 'unreachable';
  }
}
