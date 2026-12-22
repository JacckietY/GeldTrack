---
status: Confirmed
owner: "Dmytro Levchenko"
reviewers: []
updated_at: "2026-12-22"
feature_size:                    # set by sdlc:classify-size, not here
stage: "01"
depth: easy
ticket: ""
value_score:
  rice: 1.3
  state: confirmed
  confirmed_at: "2026-12-22"
feasibility_state: confirmed
---

# Idea Brief — GeldTrack MVP

## 1. Raw idea
A financial tracker for personal use. It lets users record all their income and expenses, and keep a separate log of their crypto investments (e.g. spot purchases). Beyond storing records, the app turns them into grouped, easy-to-read summaries: charts and diagrams by category, period and so on. Multiple users are supported through authentication, and each user sees only their own data.

## 2. Problem
The owner keeps day-to-day money (in UAH and USD) and spot crypto holdings in separate places. No single tool shows both everyday income and expenses and the current profit or loss on spot crypto, in coins and in USDT. Both are needed to see the full personal financial picture.

## 3. Users
- **Primary:** the owner (solo developer), daily use.
- **Secondary:** a few friends (~5 people in total), each with their own account and fully separate data.
- No public launch planned.

## 4. Why now
The project is the owner's main course project. The trigger is the course itself: the app should be deployed and demonstrated on the course. The demo is not a hard deadline. The owner works at their own pace, aiming for roughly six weeks (around early February 2027).

## 5. Out of scope
- Importing statements from banks or exchanges. All records are entered manually.
- A native mobile app. Web only, opened in a phone browser if needed.
- Budgets, limits, savings goals and notifications.
- Futures or any non-spot crypto positions.
- Public or commercial launch.

## 6. Competitive analysis
| # | Product · URL | Features | Value per feature (1-5) | Gap |
|---|---|---|---|---|
| 1 | Spendee · https://www.spendee.com | Wallets, budgets, shared wallets, optional bank sync | Records 4 · Summaries 4 · Crypto 1 | No crypto portfolio; free tier limited to one wallet |
| 2 | Monefy · https://monefy.com | Fast manual logging, category charts, cloud-drive sync | Records 5 · Summaries 3 · Crypto 1 | No investments at all |
| 3 | CoinGecko Portfolio · https://www.coingecko.com | Manual crypto portfolio, 10,000+ tokens, free | Records 1 · Summaries 2 · Crypto 4 | No income/expense tracking |
| 4 | Hundo · https://hundo.finance | Net worth across cash, crypto and more; 160+ currencies; income vs. expense reports | Records 3 · Summaries 4 · Crypto 3 | Net-worth focus; no explicit spot PnL per position |
| 5 | Money (iOS) · https://apps.apple.com/us/app/money-budget-expense-tracker/id1185488696 | Multi-currency budget, crypto holdings and gains | Records 4 · Summaries 3 · Crypto 3 | iOS only; UAH support not confirmed |

Value ratings are Claude estimates based on search-result summaries, not hands-on testing.

Footnotes: rows 1–3, 5 — 2026-12-22, query "budget app with crypto portfolio tracking manual entry Spendee Monefy CoinStats comparison"; rows 4–5 — 2026-12-22, query "personal finance tracker app income expenses and crypto portfolio PnL multi-currency UAH USD".

**Key gap:** budget apps don't track crypto, crypto trackers don't track cash, and the few hybrids focus on net worth rather than simple UAH/USD records next to a clear spot PnL in coins and USDT.

## 7. Strategic approaches

### Approach A — Money first, crypto later
- **Thesis:** ship sign-in plus manual UAH/USD income and expenses with a basic summary; investments come in v2.
- **For whom:** the owner's daily money tracking.
- **Outcome metric:** deployed app with cash tracking: 0 → demo-ready.
- **Key trade-off:** fastest to ship, but half the domain design is never shown.
- **Effort signal:** S
- **Recommended?** ◯

### Approach B — One screen: money + crypto
- **Thesis:** a unified dashboard where balances, category charts and live crypto PnL sit side by side and update in real time.
- **For whom:** the owner, as a polished portfolio piece.
- **Outcome metric:** demo shows the full picture on one screen: 0 → 1.
- **Key trade-off:** most impressive, but too large for one developer before the course ends.
- **Effort signal:** L
- **Recommended?** ◯

### Approach C — All four contexts, kept thin
- **Thesis:** build everything in the README in its smallest useful form: manual records, one category/period summary, spot PnL with periodic rate refresh.
- **For whom:** the owner and friends; covers the course demo.
- **Outcome metric:** deployed app showing all four contexts working together: 0 → demo-ready.
- **Key trade-off:** full coverage, but every context must be cut hard to fit.
- **Effort signal:** M
- **Recommended?** ●

## 8. Multi-perspective feedback

### Engineer
- A is low complexity; C has a larger integration surface (an external price source, cross-context events).
- B's real-time updates add moving parts and failure modes out of proportion to ~5 users.
- Keeping amounts in two currencies apart in summaries needs a clear rule early, or totals will be wrong.
- Event-based communication adds overhead for a small app, but it is already designed and is part of the course goal.

### Executive
- The course demo is the main business outcome; C demonstrates the whole designed system.
- A risks a weak demo; B risks no demo at all.
- Opportunity cost is low: a solo learning project with no competing priorities.

### UX-researcher
- Manual entry must take seconds, or the owner stops recording within a week.
- Crypto PnL is meaningful only if the user can see when the rate was last refreshed.
- Mixing UAH and USD in one chart without labels would confuse users.

### Synthesis matrix
|         | Engineer | Executive | UX |
|---------|:--------:|:---------:|:--:|
| App. A  | + simplest build, fewest moving parts | - weak demo, half design unused | 0 good entry, no crypto view |
| App. B  | - real-time adds heavy failure modes | 0 impressive, but deadline at risk | + one screen, clearest overall picture |
| App. C  | 0 moderate surface, design already done | + full system demo, fits goal | + both needs covered, simple screens |

## 9. Trade-offs and edge cases

### Trade-offs per approach
| Approach | Pros | Cons |
|---|---|---|
| A | Fastest, lowest risk | Investments and rates not demonstrated |
| B | Strongest demo, best overview | Effort L, high deadline risk |
| C | Covers the whole README and the context map | Each part must stay minimal; deadline risk remains |

### Edge cases
- A user records income in UAH and an expense in USD: in the chosen display currency, each is converted at the NBU rate of its own date before totals are added.
- The NBU rate for a transaction's date is not available yet (a future date, or the rate source is down): the transaction is shown in its record currency only until the rate arrives.
- A transaction's date or amount is corrected: its converted amount is recalculated at the NBU rate of the new date.
- The investments page stays open for a long time: rates keep refreshing once a minute and stop when the page is closed.
- A crypto sale exceeds the quantity held.
- The price source is unavailable: PnL shows the last known rate with its time, not zero.
- A coin is bought that the price source does not know.
- A transaction is corrected or deleted after summaries were viewed: summaries must reflect the change.
- A new user has no records yet: empty states for summaries and the portfolio.
- Two users' data must never mix, including in summaries and the portfolio.

## 10. Risks
- **Top risk (devil's advocate):** scope is too large for one developer, so the project drags on and nothing is deployed by the planned demo (~6 weeks). The demo date is soft, which lowers the pressure but also makes slipping easy. Signal: contexts half-built after the planned date, with no deployed version.
- The external price source rate-limits or goes down, and PnL silently goes stale or shows wrong values.
- The price source blocks requests from the hosting region, so rates never arrive in the deployed app.
- The NBU rate source is unavailable, so new transactions stay unconverted and display-currency totals are incomplete.
- Manual entry feels slow, so records become incomplete and summaries lose value.
- Weak account separation exposes one friend's financial data to another.

## 11. RICE — Claude proposed
- **Reach (R)**: 5 — the owner plus a few friends (§3).
- **Impact (I)**: 2 — high for the owner: the main course project and a full personal finance picture (§2, Executive in §8).
- **Confidence (C)**: 0.9 — currency handling, refresh rule, price source and demo date are resolved (§15); remaining uncertainty is solo delivery pace.
- **Effort (E)**: 7 person-weeks — Approach C is M (§7); the owner adjusted it up to 6–8 weeks.
- **RICE = 5 × 2 × 0.9 / 7 ≈ 1.3**
- **State**: confirmed

## 12. Feasibility — Claude proposed
Greenfield: there is no code yet, so this assessment comes from the owner, not from a repo scan.

- [☑] **Tech**: standard web stack chosen in README; context boundaries and events already designed in `docs/bc-map.md`.
- [☑] **Skills**: confirmed by the owner.
- [☑] **Time**: confirmed by the owner, given the 6–8 week effort estimate.
- **State**: confirmed

## 13. Recommendation
**Selected: Approach C — All four contexts, kept thin.** The success criterion is a deployed app demonstrated on the course, and only C shows the whole designed system working. That makes it the best fit on the Executive axis (§8: "full system demo, fits goal"). It fills the competitive gap in §6: simple UAH/USD records next to a clear spot PnL in coins and USDT, which no single reviewed product offers. RICE is low (≈1.3, §11), as expected for a personal project, and the adjusted 7 person-weeks still fits the owner's confirmed time (Feasibility 3/3 ☑, §12). The top risk (§10) is handled by keeping every context minimal rather than dropping whole contexts.

**Locked-in pointer:** the PRD covers all four contexts with a hard minimum per context. That means manual records in UAH and USD, a UAH/USD switch on the Cash Flow page with each transaction converted at the NBU rate of its date, one summary by category and period in the chosen currency, and spot buys and sales with PnL in coins and USDT. Rates refresh when the investments page opens and then once a minute until it is closed.

## 14. Parked & rejected approaches
| # | Approach | Status | Reason | Revisit trigger |
|---|---|:---:|---|---|
| A | Money first, crypto later | parked | Leaves Investments and Market Data undemonstrated | Deadline slips and the scope must shrink fast |
| B | One screen: money + crypto | parked | Effort L, too large for one developer before the demo | After the course, if the app stays in daily use |

## 15. Open questions
- [x] Are UAH and USD shown separately in summaries, or converted to one currency? — **Resolved 2026-12-22 (revised the same day):** the Cash Flow page has a UAH/USD switch; each transaction is converted at the official NBU rate of its own date, so past totals don't change with today's rate.
- [x] How often should rates refresh? — **Resolved 2026-12-22:** when the investments page opens, then once a minute until it is closed.
- [x] Which free price source provides coin rates in USDT? — **Resolved 2026-12-22:** Binance public market data (no key, rates quoted directly in USDT). Coins not listed on Binance and hosting-region blocking are noted in §9 and §10 and must be addressed at the architecture stage.
- [x] When is the course demo date? — **Resolved 2026-12-22:** no hard deadline; roughly six weeks, around early February 2027.
- [x] Glossary terms to capture in `CONTEXT.md`: *spot purchase*, *USDT valuation*, *record currency*, plus *NBU rate*, *display currency*, *converted amount*. — **Resolved 2026-12-22:** captured in `CONTEXT.md`.

## Related
- `README.md` — product description
- `docs/features/geldtrack-mvp/CONTEXT.md` — glossary, invariants, out of scope
- `docs/bc-map.md` — contexts, events, decisions
- `docs/mermaid-full.md` — detailed context diagram

## DoD self-check
- [x] 15 sections present
- [x] No anti-pattern terms (Postgres/Redis/etc.)
- [x] Length ≤ 5 pages (~2200 words)
- [x] Frontmatter status: Confirmed
- [x] RICE confirmed (state: confirmed)
- [x] Feasibility confirmed (state: confirmed)
- [x] Recommendation present with rationale citing 4 upstream sections (§6, §8, §11, §12)
