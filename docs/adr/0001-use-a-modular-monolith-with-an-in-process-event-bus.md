---
status: Accepted
owner: "Dmytro Levchenko"
reviewers: []
updated_at: "2026-12-22"
stage: "00"
ticket: ""
---

# 0001 — Use a modular monolith with an in-process event bus

- **Status:** Accepted
- **Date:** 2026-12-22
- **Deciders:** Dmytro Levchenko, with Claude during `map-architecture`

## Context

GeldTrack has four bounded contexts (Identity, Cash Flow, Investments, Market Data) that must communicate only through past-tense domain events (`docs/bc-map.md`). The project needs a runtime shape for these contexts before any code exists. It serves about five users and is built and run by one person.

## Decision drivers

- One developer, ~5 users, free hosting tiers (`idea-brief.md` §3, §12)
- Contexts must stay decoupled and talk only through events (`CLAUDE.md`, `bc-map.md`)
- The course demo should show the event-driven design working end to end

## Considered options

1. **Modular monolith + in-process event bus** — one process, contexts as folders, a typed bus inside the process.
2. **Modular monolith + external broker** — one process, but events go through a hosted queue.
3. **Microservices** — one deployable service per context, events over a broker.

## Decision outcome

**Chosen:** Option 1. It keeps the context boundaries and the event flow visible in code, with one deployment and no extra infrastructure. The bus sits behind an `EventBus` interface, so moving to a broker later replaces one implementation, not the contexts.

## Consequences

**Positive**
- One process to run, debug and deploy
- Event flow is synchronous-in-process and easy to test with an in-memory bus

**Negative**
- Events are not persisted: an event in flight is lost if the process crashes
- Nothing stops a context from importing another's code except convention and review

**Neutral**
- Switching to a broker later is possible behind the same interface

## Links

- `docs/bc-map.md` — contexts, events, D2
- `docs/architecture-map.md` — Conventions
- Related ADR: [0002](0002-use-fastify-and-typescript-in-npm-workspaces.md)
