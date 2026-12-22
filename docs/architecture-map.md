---
status: current
mode: greenfield-bootstrap
updated_at: "2026-12-22"
reflects_commit: "9a41144"
---

# Architecture map — GeldTrack

> The **foundation** for GeldTrack, produced by `map-architecture` in greenfield mode. The scaffold
> from `docs/features/_scaffold/tasks/tasks.json` is built (skeleton only, no business logic); the
> paths below exist. Items marked **(pending)** are decided but arrive with the first feature that
> needs them. Refresh with `/sdlc:map-architecture` after the scaffold is committed, which switches
> this map to `mode: current` with real `file:line` anchors.

## Stack

- Language / runtime: TypeScript on Node.js — [ADR 0002](adr/0002-use-fastify-and-typescript-in-npm-workspaces.md)
  - Target runtime: Node.js 24 LTS (`.nvmrc`, CI, Render)
  - Effective minimum: Node 22.22.3. The root `engines.node` says `>=22.12`, but Angular 22 requires `^22.22.3 || ^24.15.0`. The scaffold was verified on Node 22.23
  - TypeScript pinned to `~6.0` in both workspaces: Angular 22 requires `>=6.0 <6.1`, so TypeScript 7 is not usable yet
- Repo layout: npm workspaces, `apps/api` + `apps/web`
- Backend: Fastify, zod (config now, request validation with features), `pg` driver (raw SQL), `ioredis`, `@fastify/jwt` + `@fastify/cookie`, `@fastify/static`, Postgrator; argon2 and `uuid` **(pending)**
- Frontend: Angular 22 (standalone components, signals), Angular Material + SCSS; Chart.js via ng2-charts **(pending)**
- Build / test / lint — root npm scripts, wrapped by the `Makefile` (`make dev|test|lint|typecheck|build|start|migrate|migrate-down`):
  - `npm run dev` — API with `tsx watch` on :3000 + `ng serve` on :4200 (proxies `/api` and `/health`), via `concurrently`
  - `npm run build` — builds `apps/web`, then `apps/api`
  - `npm test` — Vitest in both workspaces
  - `npm run lint` — one root `eslint.config.js` (typescript-eslint, angular-eslint, context boundaries) + Prettier check (root `.prettierrc`)
  - `npm run typecheck` — `tsc --noEmit` per workspace
  - `npm run migrate` / `npm run migrate:down` — Postgrator runner in `apps/api`

## C4 — target baseline

```mermaid
C4Container
    title GeldTrack — target containers
    Person(user, "User", "Owner or a friend; sees only their own data")
    Container(web, "Web app", "Angular 22, Angular Material", "Cash Flow and Investments pages, UAH/USD switch, charts")
    Container_Boundary(api, "API process: Fastify modular monolith") {
        Container(identity, "Identity", "TypeScript module", "Register, login, issues JWT")
        Container(cashflow, "Cash Flow", "TypeScript module", "Transactions, categories, balance, NBU conversion")
        Container(investments, "Investments", "TypeScript module", "Spot trades, positions, PnL on request")
        Container(marketdata, "Market Data", "TypeScript module", "Coin rates and NBU rates")
        Container(bus, "Event bus", "In-process, typed", "Delivers domain events between modules")
    }
    ContainerDb(pg, "Neon Postgres", "PostgreSQL", "Users, transactions, categories, trades, positions")
    ContainerDb(cache, "Upstash Redis", "Redis", "Coin rate cache, NBU rates by date")
    System_Ext(binance, "Binance public API", "Coin prices in USDT, no key")
    System_Ext(nbu, "NBU exchange rate API", "Official USD/UAH rate by date")
    Rel(user, web, "Uses", "HTTPS")
    Rel(web, identity, "Register, login", "JSON/HTTPS")
    Rel(web, cashflow, "Records and summaries", "JSON/HTTPS")
    Rel(web, investments, "Trades and PnL, polled every minute", "JSON/HTTPS")
    Rel(identity, bus, "Publishes events")
    Rel(cashflow, bus, "Publishes and consumes events")
    Rel(investments, bus, "Publishes and consumes events")
    Rel(marketdata, bus, "Publishes and consumes events")
    Rel(identity, pg, "SQL")
    Rel(cashflow, pg, "SQL")
    Rel(investments, pg, "SQL")
    Rel(marketdata, cache, "Reads and writes")
    Rel(marketdata, binance, "Fetches coin prices", "HTTPS")
    Rel(marketdata, nbu, "Fetches rate by date", "HTTPS")
```

In production the Angular build is served by the same Fastify process, so there is one deployment and no CORS — [ADR 0005](adr/0005-deploy-as-one-render-service-in-the-eu.md).

## Module inventory

Each context follows D2 in [bc-map.md](bc-map.md): `handler → service → repo`. Events and responsibilities live in `bc-map.md`; the glossary lives in [CONTEXT.md](features/geldtrack-mvp/CONTEXT.md).

All modules exist as skeletons: empty `handler/`, `service/`, `repo/` folders, a `README.md`, and an `index.ts` with an empty `register<Context>` function.

| Module | Path | Layers | Wired at | Responsibility |
|---|---|---|---|---|
| Identity | `apps/api/src/contexts/identity/` | handler / service / repo | `apps/api/src/app.ts` | Register, login, JWT issue |
| Cash Flow | `apps/api/src/contexts/cash-flow/` | handler / service / repo | `apps/api/src/app.ts` | Transactions, categories, balance, UAH/USD conversion |
| Investments | `apps/api/src/contexts/investments/` | handler / service / repo | `apps/api/src/app.ts` | Spot trades, positions, PnL |
| Market Data | `apps/api/src/contexts/market-data/` | handler / service / repo | `apps/api/src/app.ts` | Coin rates (Binance), NBU rates |
| Shared kernel | `apps/api/src/shared/` | — | `apps/api/src/app.ts` | Event bus, auth guard, error envelope, config, DB and Redis clients |
| Web | `apps/web/src/app/` | feature folders per page | `apps/web/src/main.ts` | Angular SPA |

## Conventions (the rules a new feature must match)

- **Module wiring / registration:** each context's `index.ts` exports one async `register<Context>(app, deps: ContextDeps)` that adds its Fastify routes and subscribes its event handlers; `apps/api/src/app.ts` builds `ContextDeps` (`config`, `bus`, `db`, `cache` — see `shared/context.ts`) and calls all four. Contexts never import each other's code, only event types from `shared/events`.
- **Import boundaries:** enforced by `make lint` (`no-restricted-imports` in `eslint.config.js`): no context → other context, no context → `app.ts`, no `shared/` → context, no `apps/web` → `apps/api`. Layer rules inside a context are checked in review.
- **Inter-module communication:** domain events only, past tense, through the in-process bus (`shared/events/bus.ts`, interface `EventBus { publish, subscribe }`). Event payloads are declared in the `DomainEventMap` interface in `shared/events/index.ts`. Services publish, handlers subscribe — [ADR 0001](adr/0001-use-a-modular-monolith-with-an-in-process-event-bus.md).
- **Event delivery:** `publish` runs all handlers of an event concurrently and waits for them; a failing handler never blocks the other handlers or the publisher, and its error is logged.
- **HTTP routes:** API routes live under `/api/*`; `/health` is public. Any other GET is answered with the Angular `index.html` (SPA fallback) when the web build exists.
- **Health:** `GET /health` always returns 200 with `{ status, db, redis }`, where `db` and `redis` are `ok`, `unreachable` or `not_configured`.
- **Auth:** `shared/auth` registers the JWT cookie plugin (cookie name `token`) and the `app.authenticate` preHandler, which verifies the token on every non-public route and sets `request.userId`; every repo query is scoped by `userId` — [ADR 0004](adr/0004-authenticate-with-a-jwt-in-an-httponly-cookie.md). Cookie attributes (`httpOnly`, `SameSite=Strict`, `Secure` in production, short lifetime) are set by the Identity login handler **(pending)**.
- **Validation:** zod schemas at the handler boundary; services receive typed, validated input.
- **Error handling:** domain errors extend `AppError(statusCode, code, message)` in `shared/errors`; one Fastify error handler maps them to `{ "error": { "code": "<UPPER_SNAKE>", "message": "<text>" } }`. Built-in codes: `NOT_FOUND`, `UNAUTHORIZED`, `VALIDATION_ERROR`, `INTERNAL_ERROR` (5xx messages are never leaked).
- **IDs:** UUIDv7 generated in the service (`uuid` package, **pending** until the first entity), stored as `uuid` columns.
- **Money:** amounts stored as `numeric` and handled as strings or a decimal type in code, never as JS floats.
- **Persistence / DB access:** raw parameterised SQL via a shared `pg` pool, only inside `repo/`; no ORM, no business logic in the DB — [ADR 0003](adr/0003-use-raw-sql-on-neon-with-postgrator-migrations.md).
- **Migrations:** Postgrator, run programmatically by `apps/api/scripts/migrate.ts` (reads `DATABASE_URL` from the environment, no config file); version table `schema_version`. Files in `apps/api/migrations/` named `<YYYYMMDDHHMMSS>.do.<name>.sql` and `<YYYYMMDDHHMMSS>.undo.<name>.sql`; every `do` has an `undo`.
- **Tests:** Vitest. `*.test.ts` next to the code. Services unit-tested with in-memory fakes of repos and the bus; one API smoke test boots the app in-process and hits `/health`. Repo integration tests against a dedicated Neon test branch (`DATABASE_URL_TEST`) **(pending)**: the harness arrives with the first repo.
- **Config:** environment variables only, validated at startup with zod in `shared/config.ts`; empty values count as unset. In production `JWT_SECRET`, `DATABASE_URL` and `REDIS_URL` are required and the process exits with a clear message if any is missing. Outside production `DATABASE_URL` and `REDIS_URL` may be empty (the clients are `null`), and a missing `JWT_SECRET` is replaced by a random per-process secret. `.env.example` lists every key, `.env` is never committed.
- **UI / styling:** Angular Material components + SCSS theme; see §Frontend.

## Datastores

| Store | Engine | Accessed via | Notes |
|---|---|---|---|
| Neon Postgres | PostgreSQL (serverless, free tier) | `pg` pool in `shared/db`, used only by `repo/` | One schema; a separate Neon branch for tests |
| Upstash Redis | Redis (serverless, free tier) | `ioredis` client in `shared/cache`, used only by Market Data `repo/` | Coin rates (60 s freshness), NBU rates keyed by date |

## Frontend / UI foundation

The app shell is built (Material toolbar + router outlet in `apps/web/src/app/app.html`); no pages yet. Can be revised by `/sdlc:design-system` before the first UI feature.

- **Component library / design system:** Angular Material — `apps/web/`
- **Design tokens:** Angular Material theme (`mat.theme`, azure palette) in `apps/web/src/styles/theme.scss`, used through `--mat-sys-*` CSS variables
- **Styling approach:** SCSS with Material theming; no second styling system
- **Shared primitives:** Material components (button, form field, table, toolbar, button toggle for UAH/USD) wrapped only when reused 3+ times, in `apps/web/src/app/shared/ui/`
- **State / data-fetching:** Angular signals + `HttpClient` services per page (`provideHttpClient` **pending** until the first page calls the API); the Investments page polls every 60 s while it is open (`interval` + `takeUntilDestroyed`)
- **Dev proxy:** `apps/web/proxy.conf.json` forwards `/api` and `/health` to the API on :3000
- **Charts:** Chart.js via ng2-charts **(pending)**
- **Closest UI precedent:** none yet; the first screen built becomes the precedent

## Where things live / closest precedents

- A new backend capability inside an existing context → `apps/api/src/contexts/<context>/{handler,service,repo}`; no precedent yet.
- A new event → type in `apps/api/src/shared/events/`, published by the owning service, then update `docs/bc-map.md` and `README.md` (see `AGENTS.md`).
- A new page → `apps/web/src/app/<page>/`, composed from Angular Material.
- A new table or column → a Postgrator migration pair in `apps/api/migrations/`.

## Constraints & known tech-debt

- **Binance blocks some regions (including the US):** the API must be hosted in the EU — [ADR 0005](adr/0005-deploy-as-one-render-service-in-the-eu.md).
- **Free tiers:** Render free services sleep when idle (first request is slow); Neon and Upstash have storage and request caps, which are fine for ~5 users.
- **In-process bus:** events are not persisted; an event in flight is lost if the process crashes. Acceptable at this scale; revisit if a lost `NbuRateFetched` causes gaps (a retry on read can backfill missing rates).
- **Money precision:** never use JS `number` arithmetic for amounts or rates.
- **Toolchain pins:** TypeScript stays on `~6.0` until Angular supports 7; local Node 22.22.3+ works, but CI and Render use Node 24.
- **Unverified against real services:** migrations (`make migrate` / `make migrate-down`) and Redis reachability have not been run yet; they need Neon and Upstash connection strings in `.env`.

## Reconciliation with the authored architecture doc

Authored sources: `README.md`, `docs/bc-map.md`, `AGENTS.md` (project instructions; `CLAUDE.md` only imports it). `ARCHITECTURE.md` and `SPEC.md` are short summaries derived from this map, `bc-map.md` and the README. This map adopts the authored sources without change:

- Stack (Angular 22, Node.js + TypeScript, SQL on Neon, Redis for rates) — matches README.
- Four contexts, events, D1–D3 — matches `bc-map.md`; module paths implement D2 (feature-first).
- No drift found. `bc-map.md` stays authoritative for events and decisions; this map adds only the technical foundation.
