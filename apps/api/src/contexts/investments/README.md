# Investments

**Why it exists:** records spot purchases and sales of crypto, keeps each user's positions, and computes profit or loss on request at the latest rate, in coins and USDT. It never changes the cash balance (bc-map D1).

**Terms** (definitions in [CONTEXT.md](../../../../../docs/features/geldtrack-mvp/CONTEXT.md)): Trade · Spot purchase · Position · PnL · USDT valuation

**Publishes**
- `CryptoPurchaseRecorded`
- `CryptoSaleRecorded`

**Listens to**
- `CryptoRateUpdated` — stores the latest rate per coin

Layers: `handler/` (HTTP + event handlers) → `service/` (PnL on request) → `repo/` (SQL: trades, positions, latest rate).
