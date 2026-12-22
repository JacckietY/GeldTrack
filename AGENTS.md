# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Skeleton only: the scaffold (`docs/features/_scaffold/tasks/tasks.json`) is in place, with no business logic yet. Features are built one module at a time in separate sessions. Don't add business logic outside the feature you were asked to build.

## Commands

Run from the repo root (everything is local npm, no global tools):

- `make dev` — API on :3000 (tsx watch) + Angular dev server on :4200 (proxies `/api` and `/health`)
- `make test` — Vitest in `apps/api` and `apps/web`
- `make lint` — ESLint, including the context import boundaries, plus a Prettier check
- `make typecheck`, `make build`, `make start`
- `make migrate` / `make migrate-down` — Postgrator migrations against `DATABASE_URL`
- Single API test: `npx vitest run src/shared/events/bus.test.ts` from `apps/api`

Environment variables: `.env.example` (copy to `.env`). Outside production, `DATABASE_URL` and `REDIS_URL` may be empty; `/health` then reports them as `not_configured`.

## Stack

Frontend: Angular 22. Backend: Node.js + TypeScript. DB: SQL (Neon or similar). Redis caches exchange rates.

## Architecture

Domain model, events and decisions: @docs/bc-map.md
Glossary, invariants and out-of-scope concepts (single owner, don't duplicate terms elsewhere): `docs/features/geldtrack-mvp/CONTEXT.md`

- There are four bounded contexts: Identity, Cash Flow, Investments and Market Data. They communicate only via domain events named in the past tense (`UserRegistered`, `CryptoRateUpdated`, ...). Contexts don't call each other directly.
- Feature-first layout: one folder per context, with `handler/`, `service/` and `repo/` inside. Services publish events, and handlers receive HTTP requests and incoming events.
- Crypto purchases and sales never change the Cash Flow balance. Cash Flow does not listen to `CryptoPurchaseRecorded` or `CryptoSaleRecorded`.
- PnL (Investments) and period summaries (Cash Flow) are computed on request inside the owning service. They are not events.
- If you add or change an event or context, update `docs/bc-map.md` (events table, Mermaid map, context structure) and the event list in `README.md` together.

@ARCHITECTURE.md

### Dependency rule

Allowed imports:
- `apps/api/src/contexts/<X>/**` → its own files, `apps/api/src/shared/**`, npm packages.
- Inside a context: `handler → service → repo`; `repo` uses only `shared/db` and `shared/cache`.
- `apps/api/src/shared/**` → other `shared/` files and npm packages.
- `apps/api/src/app.ts` → each context's `index.ts` (its `register<Context>` function) and `shared/`.
- `apps/web/**` → Angular and its own files.

Forbidden imports:
- A context importing another context (`identity` ↔ `cash-flow` ↔ `investments` ↔ `market-data`). Use a domain event from `shared/events` instead.
- A context importing `app.ts`.
- `shared/` importing any context.
- `handler/` calling `repo/` directly; `service/` touching Fastify request/reply; SQL outside `repo/`.
- `apps/web` importing anything from `apps/api`.

`make lint` fails on the cross-context, `shared/`-to-context and web-to-API rules (`eslint.config.js`). Layer rules inside a context are checked in review.

### Where the docs live

- `SPEC.md` — goals, non-goals, key decisions, v1 acceptance criteria
- `ARCHITECTURE.md` — short rules (imported above)
- `docs/architecture-map.md` — full architecture map: stack, C4, modules, conventions, constraints
- `docs/bc-map.md` — contexts, events, decisions D1–D3
- `docs/adr/` — foundational ADRs 0001–0005
- `docs/features/geldtrack-mvp/CONTEXT.md` — glossary, invariants, out of scope
- `docs/features/geldtrack-mvp/idea-brief.md` — product brief
- `docs/features/_scaffold/tasks/tasks.json` — scaffold plan
- `docs/mermaid-full.md` — detailed context diagram
- `apps/api/src/contexts/<context>/README.md` — purpose, terms, published and consumed events per context

## Conventions

- Write everything in English: docs, comments, commit messages.
- Solo project: commit straight to `main`, no feature branches or PRs.
