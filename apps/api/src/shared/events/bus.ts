/**
 * In-process event bus (ADR 0001). Contexts publish and subscribe to domain events through
 * this interface only; swapping in a broker later replaces the implementation, not the contexts.
 *
 * `M` maps an event type (past tense, e.g. `UserRegistered`) to its payload.
 */
export type EventMap = object;

export interface DomainEvent<M extends EventMap, K extends keyof M = keyof M> {
  type: K;
  payload: M[K];
  occurredAt: Date;
}

export type EventHandler<M extends EventMap, K extends keyof M> = (
  event: DomainEvent<M, K>,
) => void | Promise<void>;

export interface EventBus<M extends EventMap> {
  publish<K extends keyof M>(type: K, payload: M[K]): Promise<void>;
  subscribe<K extends keyof M>(type: K, handler: EventHandler<M, K>): void;
}

export type HandlerErrorReporter = (error: unknown, type: PropertyKey) => void;

export class InProcessEventBus<M extends EventMap> implements EventBus<M> {
  private readonly handlers = new Map<keyof M, EventHandler<M, keyof M>[]>();

  constructor(private readonly onHandlerError: HandlerErrorReporter = () => {}) {}

  subscribe<K extends keyof M>(type: K, handler: EventHandler<M, K>): void {
    const list = this.handlers.get(type) ?? [];
    list.push(handler as EventHandler<M, keyof M>);
    this.handlers.set(type, list);
  }

  /** Runs every handler; one failing handler never blocks the others or the publisher. */
  async publish<K extends keyof M>(type: K, payload: M[K]): Promise<void> {
    const event: DomainEvent<M, K> = { type, payload, occurredAt: new Date() };
    const results = await Promise.allSettled(
      (this.handlers.get(type) ?? []).map(async (handler) => handler(event)),
    );
    for (const result of results) {
      if (result.status === 'rejected') this.onHandlerError(result.reason, type);
    }
  }
}
