import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import fastifyStatic from '@fastify/static';
import Fastify, { type FastifyInstance } from 'fastify';
import { registerCashFlow } from './contexts/cash-flow/index.js';
import { registerIdentity } from './contexts/identity/index.js';
import { registerInvestments } from './contexts/investments/index.js';
import { registerMarketData } from './contexts/market-data/index.js';
import { registerAuth } from './shared/auth/index.js';
import { checkCache, createCache } from './shared/cache.js';
import type { Config } from './shared/config.js';
import type { ContextDeps } from './shared/context.js';
import { checkDb, createDbPool } from './shared/db.js';
import { envelope, registerErrorHandling } from './shared/errors/index.js';
import { type DomainEventMap, InProcessEventBus } from './shared/events/index.js';

const DEFAULT_WEB_DIST = resolve(
  dirname(fileURLToPath(import.meta.url)),
  '../../web/dist/web/browser',
);

export async function buildApp(config: Config): Promise<FastifyInstance> {
  const app = Fastify({
    logger: config.NODE_ENV === 'test' ? false : { level: 'info' },
  });

  registerErrorHandling(app);
  await registerAuth(app, config.JWT_SECRET);

  const deps: ContextDeps = {
    config,
    bus: new InProcessEventBus<DomainEventMap>((error, type) =>
      app.log.error({ err: error, event: String(type) }, 'event handler failed'),
    ),
    db: createDbPool(config.DATABASE_URL),
    cache: createCache(config.REDIS_URL),
  };
  app.addHook('onClose', async () => {
    await deps.db?.end();
    deps.cache?.disconnect();
  });

  app.get('/health', async () => ({
    status: 'ok',
    db: await checkDb(deps.db),
    redis: await checkCache(deps.cache),
  }));

  await registerIdentity(app, deps);
  await registerCashFlow(app, deps);
  await registerInvestments(app, deps);
  await registerMarketData(app, deps);

  await serveWebApp(app, config.WEB_DIST_DIR ?? DEFAULT_WEB_DIST);

  return app;
}

/** Serves the built Angular app from the same origin (ADR 0005), with SPA fallback. */
async function serveWebApp(app: FastifyInstance, distDir: string): Promise<void> {
  const hasWebApp = existsSync(join(distDir, 'index.html'));
  if (hasWebApp) {
    await app.register(fastifyStatic, { root: distDir, wildcard: false });
  }

  app.setNotFoundHandler((request, reply) => {
    const isApiCall = request.url.startsWith('/api/') || request.url === '/health';
    if (hasWebApp && request.method === 'GET' && !isApiCall) {
      return reply.sendFile('index.html');
    }
    return reply
      .status(404)
      .send(envelope('NOT_FOUND', `Route ${request.method} ${request.url} not found`));
  });
}
