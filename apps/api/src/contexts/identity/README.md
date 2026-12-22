# Identity

**Why it exists:** lets a person register and sign in, and issues the auth token every other context checks on each request. It owns users and nothing about money.

**Terms** (definitions in [CONTEXT.md](../../../../../docs/features/geldtrack-mvp/CONTEXT.md)): User · Credentials · Auth token

**Publishes**
- `UserRegistered`

**Listens to**
- nothing

Layers: `handler/` (HTTP: register, login) → `service/` → `repo/` (SQL). Access checks are not events: they use the shared auth guard (ADR 0004).
