# GeldTrack — Bounded Context Map

## 1. Events

| Event | Published by | Consumed by |
|---|---|---|
| `UserRegistered` | Identity | Cash Flow |
| `DefaultCategoriesCreated` | Cash Flow | — |
| `IncomeRecorded` | Cash Flow | — |
| `ExpenseRecorded` | Cash Flow | — |
| `TransactionCorrected` | Cash Flow | — |
| `TransactionDeleted` | Cash Flow | — |
| `CryptoPurchaseRecorded` | Investments | Market Data |
| `CryptoSaleRecorded` | Investments | — |
| `CryptoRateUpdated` | Market Data | Investments |

Events without consumers are published only for now. No other context handles them.

## 2. Contexts

| Context | Responsibility | Storage |
|---|---|---|
| **Identity** | User registration and login | SQL |
| **Cash Flow** | Income, expenses, categories, balance. Creates default categories when a user registers | SQL |
| **Investments** | Crypto trades, positions, latest known rate. PnL is computed on request | SQL |
| **Market Data** | Polls the price source and caches rates | Redis |

## 3. Glossary

| Term | Meaning | Context |
|---|---|---|
| User | A registered person who keeps records | Identity |
| Transaction | An income or an expense. Can be corrected or deleted | Cash Flow |
| Income | A transaction that increases the balance | Cash Flow |
| Expense | A transaction that decreases the balance | Cash Flow |
| Category | A group of transactions. A default set is created on registration | Cash Flow |
| Balance | Total income minus total expenses. Crypto operations don't affect it | Cash Flow |
| Trade | A purchase or sale of a cryptocurrency | Investments |
| Position | How much of a given coin the user currently holds, based on their trades | Investments |
| PnL | Profit or loss on a position at the latest rate | Investments |
| Rate | The current price of a coin | Market Data, Investments |

## 4. BC Map

```mermaid
flowchart LR
    IDENTITY["Identity"]
    CASHFLOW["Cash Flow"]
    INVEST["Investments"]
    MARKET["Market Data"]

    IDENTITY -- UserRegistered --> CASHFLOW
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
- **handler**: HTTP and the `UserRegistered` handler
- **service**: publishes `DefaultCategoriesCreated`, `IncomeRecorded`, `ExpenseRecorded`, `TransactionCorrected`, `TransactionDeleted`
- **repo**: SQL

### Investments
- **handler**: HTTP and the `CryptoRateUpdated` handler
- **service**: computes PnL on request, publishes `CryptoPurchaseRecorded` and `CryptoSaleRecorded`
- **repo**: SQL (trades, positions, latest rate)

### Market Data
- **handler**: the `CryptoPurchaseRecorded` handler
- **service**: polls the price source, publishes `CryptoRateUpdated`
- **repo**: Redis (rate cache)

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
