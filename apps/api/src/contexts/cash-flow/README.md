# Cash Flow

**Why it exists:** records a user's income and expenses in UAH or USD, groups them by category, and shows balances and period summaries in the chosen display currency, converted at the NBU rate of each transaction's date. Crypto never touches it (bc-map D1).

**Terms** (definitions in [CONTEXT.md](../../../../../docs/features/geldtrack-mvp/CONTEXT.md)): Transaction · Category · Balance · Record currency · Display currency

**Publishes**
- `DefaultCategoriesCreated`
- `IncomeRecorded`
- `ExpenseRecorded`
- `TransactionCorrected`
- `TransactionDeleted`

**Listens to**
- `UserRegistered` — creates the default categories
- `NbuRateFetched` — stores the rate with the transactions of that date (bc-map D3)

Layers: `handler/` (HTTP + event handlers) → `service/` (conversion, summaries on request) → `repo/` (SQL).
