export * from './bus.js';

/**
 * Every domain event in the system, keyed by its past-tense name (see docs/bc-map.md §1).
 * Features add their events here, e.g. `UserRegistered: { userId: string }`.
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- filled in by features
export interface DomainEventMap {}
