---
status: Accepted
owner: "Dmytro Levchenko"
reviewers: []
updated_at: "2026-12-22"
stage: "00"
ticket: ""
---

# 0002 — Use Fastify and TypeScript in npm workspaces

- **Status:** Accepted
- **Date:** 2026-12-22
- **Deciders:** Dmytro Levchenko, with Claude during `map-architecture`

## Context

The README fixes Node.js + TypeScript for the backend and Angular 22 for the frontend, but not the backend framework or the repo layout. The framework must fit the feature-first `handler/service/repo` structure (bc-map D2) rather than impose its own.

## Decision drivers

- Feature-first layout per context is already decided (bc-map D2)
- TypeScript end to end, one developer
- One `npm install` and one CI job for both apps

## Considered options

1. **Fastify** — light, fast, first-class TypeScript support, plugin-based routing.
2. **Express** — the most familiar option, but weaker typing and slower.
3. **NestJS** — full framework with its own module/DI structure that would override D2.

Repo layout: **npm workspaces** (`apps/api`, `apps/web`) vs. two separate repositories.

## Decision outcome

**Chosen:** Fastify in an npm-workspaces monorepo, with zod for request validation. Fastify adds routing and plugins without dictating folder structure, so D2 stays intact. One repo keeps docs, both apps and CI together.

## Consequences

**Positive**
- The layout matches D2 directly
- Shared tooling (ESLint, Prettier, Vitest, CI) across both apps

**Negative**
- No built-in DI: wiring is done by hand in `app.ts`
- Smaller ecosystem than Express

**Neutral**
- Node.js 24 LTS is the baseline runtime

## Links

- `README.md` — stack
- `docs/architecture-map.md` — Stack, Module inventory
- Related ADR: [0001](0001-use-a-modular-monolith-with-an-in-process-event-bus.md)
