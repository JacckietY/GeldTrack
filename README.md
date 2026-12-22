# GeldTrack
# Personal Finance Tracker

A financial tracker for personal use. It lets users record all their income and expenses, and keep a separate log of their crypto investments (e.g. spot purchases). Beyond storing records, the app turns them into grouped, easy-to-read summaries: charts and diagrams by category, period and so on. Multiple users are supported through authentication, and each user sees only their own data.

For crypto holdings, the app shows profit or loss in real time, both as a percentage and as an exact amount. It compares the current market rate with the purchase rate and the quantity held. Crypto purchases and sales are tracked only in the investments section and do not affect the cash balance. Income and expenses live in their own, separate section.

Income and expenses are recorded in UAH or USD. The cash section can switch between the two and show every amount, total and summary in either currency, converted at the official NBU rate of each transaction's date.

## Tech stack and architecture

Frontend: Angular 22. Backend: Node.js. Database: SQL (Neon or similar). Redis is used for caching, mainly exchange rates, if needed.

The backend is split into four parts: **Identity**, **Cash Flow**, **Investments** and **Market Data**. Each part follows a simple feature-based structure (`handler / service / repo`). The parts communicate through domain events named in the past tense:

- `UserRegistered` (Identity → Cash Flow creates default categories)
- `CryptoPurchaseRecorded` (Investments → Market Data starts tracking the coin's rate)
- `CryptoRateUpdated` (Market Data → Investments stores the latest rate)
- `IncomeRecorded`, `ExpenseRecorded`, `TransactionCorrected` (Cash Flow → Market Data fetches the NBU rate for the transaction's date)
- `NbuRateFetched` (Market Data → Cash Flow stores the rate with the transactions of that date)

Other events are `DefaultCategoriesCreated`, `TransactionDeleted` and `CryptoSaleRecorded`. 
Calculations such as PnL and period summaries are not events. They are computed on request inside the owning service (PnL in Investments, summaries in Cash Flow).