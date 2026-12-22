---
status: Accepted
owner: "Dmytro Levchenko"
reviewers: []
updated_at: "2026-12-22"
stage: "00"
ticket: ""
---

# 0005 — Deploy as one Render service in the EU that also serves the SPA

- **Status:** Accepted
- **Date:** 2026-12-22
- **Deciders:** Dmytro Levchenko, with Claude during `map-architecture`

## Context

The success criterion is a deployed app shown on the course (`idea-brief.md` §4). Hosting must be free, simple for one person, and reachable by the Binance public API, which blocks requests from some regions, including the US.

## Decision drivers

- Free hosting, one developer
- Binance public API must be reachable (region constraint)
- Same-origin cookie auth ([ADR 0004](0004-authenticate-with-a-jwt-in-an-httponly-cookie.md))

## Considered options

1. **One Render web service (Frankfurt) serving API + built SPA** — one deployment, same origin.
2. **Render API + separate static host for the SPA** — two deployments, needs CORS and cross-site cookies.
3. **Fly.io** — flexible regions, but the free allowance is less predictable.

## Decision outcome

**Chosen:** Option 1. One service keeps deployment, cookies and configuration simple, and the Frankfurt region avoids the Binance region block. Neon and Upstash are chosen in EU regions too.

## Consequences

**Positive**
- One deploy, one URL, no CORS
- EU region keeps Binance, Neon and Upstash close together

**Negative**
- Free Render services sleep when idle, so the first request after a pause is slow
- API and frontend are always released together

**Neutral**
- Splitting the SPA onto a CDN later is possible but needs CORS and cookie changes

## Links

- `docs/features/geldtrack-mvp/idea-brief.md` — §4, §10
- `docs/architecture-map.md` — Constraints
- Related ADR: [0004](0004-authenticate-with-a-jwt-in-an-httponly-cookie.md)
