---
status: Living
updated_at: "2026-12-22"
---

# Domain Context — geldtrack-mvp

## Glossary

- Auth token — signed proof that a user is signed in, issued by Identity at login and sent with every request. NOT credentials, and NOT an event: it is checked on each request.
- Balance — total income minus total expenses, shown in the chosen display currency. NOT a net worth figure: crypto holdings never count toward it.
- Category — a named group of transactions; a default set is created when a user registers. NOT a context or a currency: it only groups income and expenses.
- Converted amount — a transaction's amount expressed in the other currency at the NBU rate of the transaction's date. NOT a live value: it does not change when today's NBU rate changes.
- Credentials — the email and password a user registers with and signs in with. NOT the auth token: credentials are only sent at login and are never stored in readable form.
- Display currency — the currency (UAH or USD) the user switches the Cash Flow page to; all amounts, totals and summaries are shown in it. NOT the record currency: switching it never changes what was recorded.
- Expense — a transaction that decreases the balance. NOT a crypto sale or purchase, which is a trade and lives only in Investments.
- Income — a transaction that increases the balance. NOT a crypto sale or purchase, which is a trade and never changes the balance.
- NBU rate — the official USD/UAH exchange rate set by the National Bank of Ukraine for a given date. NOT a rate: it converts cash amounts, never coin prices.
- PnL — profit or loss on a position, computed at the latest rate and shown as an amount in USDT and as a percentage. NOT a stored value or an event: it is computed on request.
- Position — how much of a given coin the user currently holds, based on their spot trades. NOT a futures position: only spot holdings exist in this domain.
- Price source — the external provider Market Data asks for coin rates. NOT the NBU, which provides only the USD/UAH rate.
- Rate — the current price of one coin in USDT, refreshed when the investments page opens and then once a minute while it stays open. NOT the NBU rate, which converts between UAH and USD.
- Record currency — the currency a transaction was entered in, either UAH or USD. NOT the display currency: it is fixed when the transaction is recorded.
- Spot purchase — buying a coin outright for immediate ownership, recorded as a trade in Investments. NOT an expense: it does not reduce the Cash Flow balance.
- Trade — a spot purchase or spot sale of a cryptocurrency. NOT a transaction: trades belong to Investments, transactions to Cash Flow.
- Transaction — an income or an expense in a record currency; it can be corrected or deleted. NOT a trade: crypto operations are never transactions.
- User — a registered person who keeps records and sees only their own data. NOT shared or household access: data is never visible across users.
- USDT valuation — the value of a position expressed in USDT at the latest rate, shown alongside the coin quantity. NOT a UAH or USD amount: it never mixes with cash balances.

## Invariants

- A trade can never change the Cash Flow balance.
- UAH and USD amounts can never be added together without first converting them at the NBU rate of each transaction's date.
- A transaction's converted amount always uses the NBU rate of its own date; only correcting its date or amount changes it.
- A user can never see another user's records, trades, positions or summaries.
- A spot sale can never exceed the quantity held in the position.
- PnL and period summaries are always computed on request, never stored as events.

## Out of scope

- Futures and other non-spot crypto positions · only spot purchases and sales are tracked.
- Budgets, limits and savings goals · the MVP records and summarises, it does not plan.
- Importing statements from banks or exchanges · all records are entered manually.
- Currencies other than UAH and USD · the MVP converts only between these two.
