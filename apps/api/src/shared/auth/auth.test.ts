import type { FastifyInstance } from 'fastify';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { buildApp } from '../../app.js';
import { loadConfig } from '../config.js';
import { AUTH_COOKIE } from './index.js';

describe('auth guard', () => {
  let app: FastifyInstance;

  beforeEach(async () => {
    app = await buildApp(
      loadConfig({ NODE_ENV: 'test', WEB_DIST_DIR: '/nonexistent', JWT_SECRET: 's'.repeat(32) }),
    );
    // Test-only route; real routes are added by contexts.
    app.get('/api/__protected', { preHandler: app.authenticate }, async (request) => ({
      userId: request.userId,
    }));
  });
  afterEach(async () => app.close());

  it('returns 401 with the error envelope without a valid cookie', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/__protected' });

    expect(res.statusCode).toBe(401);
    expect(res.json()).toEqual({
      error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
    });
  });

  it('returns 200 and exposes userId with a valid cookie', async () => {
    const token = app.jwt.sign({ sub: 'user-1' });

    const res = await app.inject({
      method: 'GET',
      url: '/api/__protected',
      cookies: { [AUTH_COOKIE]: token },
    });

    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ userId: 'user-1' });
  });
});
