# Market Data

**Why it exists:** owns every external rate. It fetches coin rates in USDT from the price source and the official USD/UAH NBU rate for a given date, caches them, and announces them as events. It holds no user data.

**Terms** (definitions in [CONTEXT.md](../../../../../docs/features/geldtrack-mvp/CONTEXT.md)): Rate · NBU rate · Price source

**Publishes**
- `CryptoRateUpdated`
- `NbuRateFetched`

**Listens to**
- `CryptoPurchaseRecorded` — starts tracking the coin's rate
- `IncomeRecorded`, `ExpenseRecorded`, `TransactionCorrected` — fetches the NBU rate for the transaction's date

Layers: `handler/` (event handlers) → `service/` (polls the price source, fetches NBU rates) → `repo/` (Redis cache).
