import fastifyCookie from '@fastify/cookie';
import fastifyJwt from '@fastify/jwt';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { AppError } from '../errors/index.js';

export const AUTH_COOKIE = 'token';

declare module '@fastify/jwt' {
  interface FastifyJWT {
    payload: { sub: string };
    user: { sub: string };
  }
}

declare module 'fastify' {
  interface FastifyInstance {
    /** preHandler for every non-public route: verifies the JWT cookie (ADR 0004). */
    authenticate: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
  interface FastifyRequest {
    /** Set by `authenticate`; every repo query is scoped by it. */
    userId: string;
  }
}

export async function registerAuth(app: FastifyInstance, jwtSecret: string): Promise<void> {
  await app.register(fastifyCookie);
  await app.register(fastifyJwt, {
    secret: jwtSecret,
    cookie: { cookieName: AUTH_COOKIE, signed: false },
  });

  app.decorateRequest('userId', '');
  app.decorate('authenticate', async (request: FastifyRequest) => {
    try {
      const { sub } = await request.jwtVerify<{ sub: string }>();
      request.userId = sub;
    } catch {
      throw new AppError(401, 'UNAUTHORIZED', 'Authentication required');
    }
  });
}
