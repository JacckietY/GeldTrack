import type { FastifyError, FastifyInstance } from 'fastify';

/** Base class for every expected error; mapped to the error envelope by `registerErrorHandling`. */
export class AppError extends Error {
  override name = 'AppError';

  constructor(
    readonly statusCode: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

export interface ErrorEnvelope {
  error: { code: string; message: string };
}

export const envelope = (code: string, message: string): ErrorEnvelope => ({
  error: { code, message },
});

export function registerErrorHandling(app: FastifyInstance): void {
  app.setErrorHandler((error: FastifyError | AppError, request, reply) => {
    if (error instanceof AppError) {
      return reply.status(error.statusCode).send(envelope(error.code, error.message));
    }
    if ('validation' in error && error.validation) {
      return reply.status(400).send(envelope('VALIDATION_ERROR', error.message));
    }
    const status = error.statusCode && error.statusCode < 500 ? error.statusCode : 500;
    if (status >= 500) request.log.error(error);
    const message = status >= 500 ? 'Internal server error' : error.message;
    return reply.status(status).send(envelope(error.code ?? 'INTERNAL_ERROR', message));
  });
}
