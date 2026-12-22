---
status: current
mode: greenfield-bootstrap
updated_at: "2026-12-22"
reflects_commit: "9a41144"
---

# Architecture map — GeldTrack

> The **target foundation** for GeldTrack, produced by `map-architecture` in greenfield mode. No code
> exists yet: everything below is the baseline the scaffold (`docs/features/_scaffold/tasks/tasks.json`)
> will create, and the rule set every feature follows. Refresh with `/sdlc:map-architecture` once the
> scaffold lands, which switches this map to `mode: current` with real `file:line` anchors.

## Stack

- Language / runtime: TypeScript on Node.js 24 LTS, both workspaces — [ADR 0002](adr/0002-use-fastify-and-typescript-in-npm-workspaces.md)
- Repo layout: npm workspaces, `apps/api` + `apps/web`
- Backend: Fastify, zod for request validation, `pg` driver (raw SQL), `ioredis`, `@fastify/jwt` + `@fastify/cookie`, argon2
- Frontend: Angular 22 (standalone components, signals), Angular Material + SCSS, Chart.js via ng2-charts
- Build / test / lint (target root scripts, run via workspaces):
  - `npm run build` — builds `apps/web`, then `apps/api`
  - `npm test` — Vitest in both workspaces
  - `npm run lint` — ESLint (typescript-eslint, angular-eslint) + Prettier check
  - `npm run typecheck` — `tsc --noEmit` per workspace
  - `npm run migrate` / `npm run migrate:down` — Postgrator in `apps/api`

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

| Module | Path (target) | Layers | Wired at (target) | Responsibility |
|---|---|---|---|---|
| Identity | `apps/api/src/contexts/identity/` | handler / service / repo | `apps/api/src/app.ts` | Register, login, JWT issue |
| Cash Flow | `apps/api/src/contexts/cash-flow/` | handler / service / repo | `apps/api/src/app.ts` | Transactions, categories, balance, UAH/USD conversion |
| Investments | `apps/api/src/contexts/investments/` | handler / service / repo | `apps/api/src/app.ts` | Spot trades, positions, PnL |
| Market Data | `apps/api/src/contexts/market-data/` | handler / service / repo | `apps/api/src/app.ts` | Coin rates (Binance), NBU rates |
| Shared kernel | `apps/api/src/shared/` | — | `apps/api/src/app.ts` | Event bus, auth guard, error envelope, config, DB and Redis clients |
| Web | `apps/web/src/app/` | feature folders per page | `apps/web/src/main.ts` | Angular SPA |

## Conventions (the rules a new feature must match)

- **Module wiring / registration:** each context exports one `register<Context>(app, deps)` function that adds its Fastify routes and subscribes its event handlers; `apps/api/src/app.ts` calls all four. Contexts never import each other's code, only event types from `shared/events`.
- **Inter-module communication:** domain events only, past tense, through the in-process bus (`shared/events/bus.ts`, interface `EventBus { publish, subscribe }`). Services publish, handlers subscribe — [ADR 0001](adr/0001-use-a-modular-monolith-with-an-in-process-event-bus.md).
- **Auth:** `shared/auth` verifies the JWT cookie on every non-public route and puts `userId` on the request; every repo query is scoped by `userId` — [ADR 0004](adr/0004-authenticate-with-a-jwt-in-an-httponly-cookie.md).
- **Validation:** zod schemas at the handler boundary; services receive typed, validated input.
- **Error handling:** domain errors are typed classes in `shared/errors`; one Fastify error handler maps them to `{ "error": { "code": "<UPPER_SNAKE>", "message": "<text>" } }` with the right HTTP status.
- **IDs:** UUIDv7 generated in the service (`uuid` package), stored as `uuid` columns.
- **Money:** amounts stored as `numeric` and handled as strings or a decimal type in code, never as JS floats.
- **Persistence / DB access:** raw parameterised SQL via a shared `pg` pool, only inside `repo/`; no ORM, no business logic in the DB — [ADR 0003](adr/0003-use-raw-sql-on-neon-with-postgrator-migrations.md).
- **Migrations:** Postgrator, files in `apps/api/migrations/` named `<YYYYMMDDHHMMSS>.do.<name>.sql` and `<YYYYMMDDHHMMSS>.undo.<name>.sql`; every `do` has an `undo`.
- **Tests:** Vitest. `*.test.ts` next to the code. Services unit-tested with in-memory fakes of repos and the bus; repos integration-tested against a dedicated Neon test branch (`DATABASE_URL_TEST`); one API smoke test boots the app and hits `/health`.
- **Config:** environment variables only, validated at startup with zod in `shared/config`; `.env.example` lists every key, `.env` is never committed.
- **UI / styling:** Angular Material components + SCSS theme; see §Frontend.

## Datastores

| Store | Engine | Accessed via | Notes |
|---|---|---|---|
| Neon Postgres | PostgreSQL (serverless, free tier) | `pg` pool in `shared/db`, used only by `repo/` | One schema; a separate Neon branch for tests |
| Upstash Redis | Redis (serverless, free tier) | `ioredis` client in `shared/cache`, used only by Market Data `repo/` | Coin rates (60 s freshness), NBU rates keyed by date |

## Frontend / UI foundation

Target, not yet built. Can be revised by `/sdlc:design-system` before the first UI feature.

- **Component library / design system:** Angular Material — `apps/web/` (target)
- **Design tokens:** Angular Material theme in `apps/web/src/styles/theme.scss` (target)
- **Styling approach:** SCSS with Material theming; no second styling system
- **Shared primitives:** Material components (button, form field, table, toolbar, button toggle for UAH/USD) wrapped only when reused 3+ times, in `apps/web/src/app/shared/ui/`
- **State / data-fetching:** Angular signals + `HttpClient` services per page; the Investments page polls every 60 s while it is open (`interval` + `takeUntilDestroyed`)
- **Charts:** Chart.js via ng2-charts
- **Closest UI precedent:** none yet; the first screen built becomes the precedent

## Where things live / closest precedents

- A new backend capability inside an existing context → `apps/api/src/contexts/<context>/{handler,service,repo}`; no precedent yet.
- A new event → type in `apps/api/src/shared/events/`, published by the owning service, then update `docs/bc-map.md` and `README.md` (see `CLAUDE.md`).
- A new page → `apps/web/src/app/<page>/`, composed from Angular Material.
- A new table or column → a Postgrator migration pair in `apps/api/migrations/`.

## Constraints & known tech-debt

- **Binance blocks some regions (including the US):** the API must be hosted in the EU — [ADR 0005](adr/0005-deploy-as-one-render-service-in-the-eu.md).
- **Free tiers:** Render free services sleep when idle (first request is slow); Neon and Upstash have storage and request caps, which are fine for ~5 users.
- **In-process bus:** events are not persisted; an event in flight is lost if the process crashes. Acceptable at this scale; revisit if a lost `NbuRateFetched` causes gaps (a retry on read can backfill missing rates).
- **Money precision:** never use JS `number` arithmetic for amounts or rates.

## Reconciliation with the authored architecture doc

Authored sources: `README.md`, `docs/bc-map.md`, `CLAUDE.md`. This map adopts them without change:

- Stack (Angular 22, Node.js + TypeScript, SQL on Neon, Redis for rates) — matches README.
- Four contexts, events, D1–D3 — matches `bc-map.md`; module paths implement D2 (feature-first).
- No drift found. `bc-map.md` stays authoritative for events and decisions; this map adds only the technical foundation.
