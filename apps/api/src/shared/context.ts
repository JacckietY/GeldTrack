import type { Pool } from 'pg';
import type { Redis } from 'ioredis';
import type { Config } from './config.js';
import type { DomainEventMap, EventBus } from './events/index.js';

/** Everything a context may use from the shared kernel. Contexts never receive each other. */
export interface ContextDeps {
  config: Config;
  bus: EventBus<DomainEventMap>;
  /** `null` until DATABASE_URL is configured. */
  db: Pool | null;
  /** `null` until REDIS_URL is configured. */
  cache: Redis | null;
}
