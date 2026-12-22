---
status: Accepted
owner: "Dmytro Levchenko"
reviewers: []
updated_at: "2026-12-22"
stage: "00"
ticket: ""
---

# 0004 — Authenticate with a JWT in an httpOnly cookie, checked on every request

- **Status:** Accepted
- **Date:** 2026-12-22
- **Deciders:** Dmytro Levchenko, with Claude during `map-architecture`

## Context

Every feature requires a signed-in user, and each user must see only their own data (`CONTEXT.md` invariants). Access is a per-request check, not an event: Identity issues the credential, and every context verifies it on each request.

## Decision drivers

- Strict per-user data isolation (`CONTEXT.md`)
- One deployment serving the SPA from the same origin ([ADR 0005](0005-deploy-as-one-render-service-in-the-eu.md))
- Keep tokens out of JavaScript-readable storage

## Considered options

1. **JWT in an httpOnly cookie** — stateless token set by Identity, verified by a shared guard.
2. **JWT in a header, stored in browser storage** — simple, but readable by any injected script.
3. **Server-side sessions in Redis** — revocable, but adds session storage and lookups.

## Decision outcome

**Chosen:** Option 1. Same-origin deployment makes cookies straightforward, httpOnly keeps the token away from scripts, and a stateless token avoids session storage. Passwords are hashed with argon2. The guard in `shared/auth` puts `userId` on every request, and every repo query is scoped by it.

## Consequences

**Positive**
- No session store; the guard is one shared plugin
- The token is not exposed to frontend code

**Negative**
- A token cannot be revoked before it expires; keep its lifetime short
- Cookie-based auth needs CSRF protection on state-changing requests (SameSite=Strict plus same origin)

**Neutral**
- Moving to sessions later changes only the guard and Identity

## Links

- `docs/features/geldtrack-mvp/CONTEXT.md` — invariants
- `docs/architecture-map.md` — Conventions
- Related ADR: [0005](0005-deploy-as-one-render-service-in-the-eu.md)
