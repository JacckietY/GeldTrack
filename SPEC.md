# GeldTrack — Specification, v1

Personal finance tracker: income and expenses in UAH and USD, plus a separate log of spot crypto investments with live profit or loss. Sources: [README.md](README.md), [docs/bc-map.md](docs/bc-map.md), [idea brief](docs/features/geldtrack-mvp/idea-brief.md). Terms: [CONTEXT.md](docs/features/geldtrack-mvp/CONTEXT.md).

## Goals

1. Record every income and expense manually, in UAH or USD, grouped by category.
2. See balances and summaries by category and period, in either currency.
3. Log spot crypto purchases and sales and see each position's profit or loss in coins and USDT.
4. Support several users, each seeing only their own data.
5. Deploy the app and demonstrate all four contexts working together on the course (~6 weeks, soft deadline).

## Non-goals (v1)

- Importing statements from banks or exchanges.
- A native mobile app (web only).
- Budgets, limits, savings goals, notifications.
- Futures or any non-spot crypto positions.
- Currencies other than UAH and USD.
- Public or commercial launch.

## Key decisions

| # | Decision | Source |
|---|---|---|
| D1 | Crypto trades never change the Cash Flow balance; they are visible only in Investments | bc-map D1 |
| D2 | Feature-first: one folder per context, `handler/service/repo` inside | bc-map D2 |
| D3 | UAH/USD conversion at the NBU rate of each transaction's date, via `NbuRateFetched` | bc-map D3 |
| — | Contexts communicate only through past-tense domain events | bc-map, ADR 0001 |
| — | PnL and summaries are computed on request, never stored as events | README |
| — | Coin rates from the Binance public API, refreshed on opening the Investments page and every minute while it is open | idea brief §15 |
| — | Modular monolith, Fastify + TypeScript, raw SQL on Neon, JWT cookie, one Render service in the EU | ADR 0001–0005 |

## Acceptance criteria (v1)

**Identity**
- AC-1: A visitor can register with credentials and is then signed in.
- AC-2: A registered user can sign in and sign out; every non-public request without a valid auth token gets 401.
- AC-3: A user never sees another user's transactions, trades, positions or summaries.

**Cash Flow**
- AC-4: After registration, the user has a default set of categories.
- AC-5: A user can record, correct and delete an income or an expense with amount, record currency (UAH or USD), category and date.
- AC-6: The Cash Flow page has a UAH/USD switch; all amounts, totals and summaries are shown in the chosen currency.
- AC-7: Each transaction is converted at the NBU rate of its own date; changing today's rate never changes past totals.
- AC-8: Correcting a transaction's date or amount recalculates its converted amount.
- AC-9: Until a transaction's NBU rate is known, it is shown in its record currency only.
- AC-10: The user sees a summary by category for a chosen period, as numbers and a chart.

**Investments**
- AC-11: A user can record a spot purchase and a spot sale with coin, quantity, price in USDT and date.
- AC-12: A sale larger than the held quantity is rejected.
- AC-13: For each position the user sees quantity, USDT valuation, and PnL as an amount in USDT and a percentage.
- AC-14: Crypto trades never change the Cash Flow balance.

**Market Data**
- AC-15: Opening the Investments page refreshes coin rates; they refresh again every minute while the page stays open and stop when it closes.
- AC-16: If the price source is unavailable, the page shows the last known rate with its time, never zero.

**Delivery**
- AC-17: The app is deployed as one service in the EU and reachable by URL; `/health` returns 200.
- AC-18: CI runs lint, typecheck, tests and build on every push to `main`.
