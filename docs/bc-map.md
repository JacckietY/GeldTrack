# GeldTrack — Bounded Context Map

## 1. Events

| Event | Published by | Consumed by |
|---|---|---|
| `UserRegistered` | Identity | Cash Flow |
| `DefaultCategoriesCreated` | Cash Flow | — |
| `IncomeRecorded` | Cash Flow | Market Data |
| `ExpenseRecorded` | Cash Flow | Market Data |
| `TransactionCorrected` | Cash Flow | Market Data |
| `TransactionDeleted` | Cash Flow | — |
| `CryptoPurchaseRecorded` | Investments | Market Data |
| `CryptoSaleRecorded` | Investments | — |
| `CryptoRateUpdated` | Market Data | Investments |
| `NbuRateFetched` | Market Data | Cash Flow |

Events without consumers are published only for now. No other context handles them.

## 2. Contexts

| Context | Responsibility | Storage |
|---|---|---|
| **Identity** | User registration and login | SQL |
| **Cash Flow** | Income, expenses, categories, balance. Creates default categories when a user registers. Stores each transaction's NBU rate and shows amounts in the chosen display currency (UAH or USD) | SQL |
| **Investments** | Crypto trades, positions, latest known rate. PnL is computed on request | SQL |
| **Market Data** | Polls the coin price source and caches rates. Fetches the NBU rate for a transaction's date | Redis |

## 3. Glossary

Domain terms, invariants and out-of-scope concepts live in one place: [features/geldtrack-mvp/CONTEXT.md](features/geldtrack-mvp/CONTEXT.md).

## 4. BC Map

```mermaid
flowchart LR
    IDENTITY["Identity"]
    CASHFLOW["Cash Flow"]
    INVEST["Investments"]
    MARKET["Market Data"]

    IDENTITY -- UserRegistered --> CASHFLOW
    CASHFLOW -- "IncomeRecorded / ExpenseRecorded / TransactionCorrected" --> MARKET
    MARKET -- NbuRateFetched --> CASHFLOW
    INVEST -- CryptoPurchaseRecorded --> MARKET
    MARKET -- CryptoRateUpdated --> INVEST
```

## 5. Context structure

Each context has three layers: `handler → service → repo`. The service publishes events, and the handler receives incoming events.

### Identity
- **handler**: HTTP (`register`, `login`)
- **service**: business logic, publishes `UserRegistered`
- **repo**: SQL

### Cash Flow
- **handler**: HTTP and the `UserRegistered` and `NbuRateFetched` handlers
- **service**: converts amounts to the display currency using each transaction's stored NBU rate; publishes `DefaultCategoriesCreated`, `IncomeRecorded`, `ExpenseRecorded`, `TransactionCorrected`, `TransactionDeleted`
- **repo**: SQL (transactions with their NBU rate, categories)

### Investments
- **handler**: HTTP and the `CryptoRateUpdated` handler
- **service**: computes PnL on request, publishes `CryptoPurchaseRecorded` and `CryptoSaleRecorded`
- **repo**: SQL (trades, positions, latest rate)

### Market Data
- **handler**: the `CryptoPurchaseRecorded`, `IncomeRecorded`, `ExpenseRecorded` and `TransactionCorrected` handlers
- **service**: polls the coin price source and publishes `CryptoRateUpdated`; fetches the NBU rate for a transaction's date and publishes `NbuRateFetched`
- **repo**: Redis (coin rate cache, NBU rates by date)

## 6. Decisions

### D1. Crypto purchases don't reduce the Cash Flow balance
Buying and selling crypto belong to the Investments context and are a separate operation. So Cash Flow **does not listen** to `CryptoPurchaseRecorded` or `CryptoSaleRecorded`, and they don't change the balance. Purchases are visible only in Investments.

### D2. Feature-first structure
Each context lives in its own folder, split into `handler/`, `service/` and `repo/` inside. Reasons: there are few entities, and I work on the project alone. Layers inside each feature give enough order, and heavier structures would only get in the way here.

```
<context>/
  handler/
  service/
  repo/
```

### D3. UAH/USD conversion at the NBU rate of the transaction's date
The Cash Flow page has a UAH/USD switch, and every amount, total and summary is shown in the chosen currency. Each transaction is converted at the NBU rate of **its own date**, so past totals stay stable and don't drift with today's rate. Market Data owns all external rates, so it fetches the NBU rate when a transaction is recorded or corrected and publishes `NbuRateFetched` (date + rate). Cash Flow stores that rate with every transaction of that date. Until the rate arrives, a transaction is shown in its record currency only.
