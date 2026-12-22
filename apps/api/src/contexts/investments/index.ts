import type { FastifyInstance } from 'fastify';
import type { ContextDeps } from '../../shared/context.js';

/**
 * Entry point of the Investments context: adds its HTTP routes (handler/) and subscribes its
 * event handlers. Called once from app.ts. No routes or handlers yet — see README.md.
 */
export async function registerInvestments(
  _app: FastifyInstance,
  _deps: ContextDeps,
): Promise<void> {}
