---
status: Accepted
owner: "Dmytro Levchenko"
reviewers: []
updated_at: "2026-12-22"
stage: "00"
ticket: ""
---

# 0003 — Use raw SQL on Neon with Postgrator migrations and UUIDv7 IDs

- **Status:** Accepted
- **Date:** 2026-12-22
- **Deciders:** Dmytro Levchenko, with Claude during `map-architecture`

## Context

The README picks SQL on Neon (or similar). The project needs a way to access the database, a migration tool and an ID strategy before the first table exists. The SDLC pipeline (`generate-data-model`) is SQL-first and treats the DB as plain storage.

## Decision drivers

- SQL-first, "DB as dumb storage" convention of the SDLC pipeline
- Every migration must be reversible
- Install everything through npm; no extra binaries on Windows

## Considered options

1. **Raw SQL via `pg` + Postgrator** — hand-written parameterised queries; paired `do`/`undo` SQL migration files.
2. **Query builder (Kysely) + its migrator** — typed queries, migrations in TypeScript.
3. **ORM (Prisma or Drizzle)** — schema in code, generated client and migrations.

IDs: **UUIDv7 generated in the app** vs. database sequences.

## Decision outcome

**Chosen:** Option 1 with UUIDv7. Raw SQL keeps queries explicit and matches the pipeline's SQL-first migrations. Postgrator runs from npm and supports paired `<timestamp>.do.<name>.sql` / `<timestamp>.undo.<name>.sql` files. UUIDv7 IDs are time-sortable and created before the insert, which fits event publishing.

## Consequences

**Positive**
- Full control and visibility of SQL; no generated code
- Reversible, timestamp-ordered migrations

**Negative**
- Query result types are written by hand
- More boilerplate in repos than with an ORM

**Neutral**
- Neon branches give a free, isolated database for integration tests

## Links

- `README.md` — database choice
- `docs/architecture-map.md` — Conventions, Datastores
- Related ADR: [0001](0001-use-a-modular-monolith-with-an-in-process-event-bus.md)
