import type { FastifyInstance } from 'fastify';
import { afterEach, describe, expect, it } from 'vitest';
import { buildApp } from './app.js';
import { loadConfig } from './shared/config.js';

const testConfig = () =>
  loadConfig({ NODE_ENV: 'test', WEB_DIST_DIR: '/nonexistent', JWT_SECRET: 'x'.repeat(32) });

describe('app smoke test', () => {
  let app: FastifyInstance;
  afterEach(async () => app?.close());

  it('boots and answers GET /health', async () => {
    app = await buildApp(testConfig());

    const res = await app.inject({ method: 'GET', url: '/health' });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ status: 'ok', db: 'not_configured', redis: 'not_configured' });
  });

  it('answers unknown routes with the error envelope', async () => {
    app = await buildApp(testConfig());

    const res = await app.inject({ method: 'GET', url: '/api/unknown' });

    expect(res.statusCode).toBe(404);
    expect(res.json()).toMatchObject({ error: { code: 'NOT_FOUND' } });
  });
});
