# Architecture

Short rules for every session. Full map: [docs/architecture-map.md](docs/architecture-map.md). Contexts and events: [docs/bc-map.md](docs/bc-map.md). Decisions: [docs/adr/](docs/adr/).

## Style

- **Modular monolith** (ADR 0001): one Fastify process in `apps/api`, plus the Angular SPA in `apps/web`, which the same process serves in production (ADR 0005).
- **Four bounded contexts:** Identity, Cash Flow, Investments, Market Data, in `apps/api/src/contexts/<context>/`.
- **Feature-first layers** inside each context: `handler/ → service/ → repo/` (bc-map D2).
- **Events only between contexts:** past tense, through the in-process `EventBus` in `shared/events`.

## Dependency rule

| From | May import | Must not import |
|---|---|---|
| `contexts/<X>/**` | its own files, `shared/**`, npm packages | any other context, `app.ts` |
| `contexts/<X>/handler` | own `service/`, `shared/` | own `repo/` directly |
| `contexts/<X>/service` | own `repo/`, `shared/` | `handler/`, Fastify request/reply |
| `contexts/<X>/repo` | `shared/db`, `shared/cache` | `service/`, `handler/` |
| `shared/**` | npm packages, other `shared/` | any context |
| `app.ts` | every context's `index.ts`, `shared/` | context internals |
| `apps/web/**` | Angular, `apps/web` | anything in `apps/api` |

`make lint` enforces the cross-context, `shared/`-to-context and web-to-API rules. Layer rules inside a context are checked in review.

## Where logic lives

- **HTTP parsing and zod validation:** `handler/`. No business decisions here.
- **Business rules, publishing events, PnL, summaries, conversion:** `service/`. Computed on request, never stored as events.
- **SQL and cache access:** `repo/` only. Parameterised SQL, every query scoped by `userId`, no logic in the DB.
- **Reacting to another context:** an event handler in `handler/` that calls its own `service/`.
- **Cross-cutting (auth guard, error envelope, config, bus, DB and Redis clients):** `shared/`.
- **Composition:** `app.ts` builds the shared deps and calls each context's `register<Context>(app, deps)`.
- **UI:** `apps/web/src/app/<page>/`, Angular Material, signals; no business rules in components.

## Invariants worth remembering

- A crypto trade never changes the Cash Flow balance (D1).
- UAH and USD are converted only at the NBU rate of each transaction's date (D3).
- Money is never JS `number` arithmetic.
