# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Status

Design stage: only docs exist (`README.md`, `docs/bc-map.md`). There is no code, build or test setup yet. Don't scaffold code or folders unless explicitly asked.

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

## Conventions

- Write everything in English: docs, comments, commit messages.
- Solo project: commit straight to `main`, no feature branches or PRs.
