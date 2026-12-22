# GeldTrack — Detailed Context Diagram

Detailed view of all four contexts: the internal `handler → service → repo` layers, every event with its publisher, and its consumers. For the short context map and the decisions behind it, see [bc-map.md](bc-map.md).

```mermaid
flowchart LR
    %% ===== Identity =====
    subgraph IDENTITY["Identity"]
        ID_H["handler<br/>(HTTP: register, login)"]
        ID_S["service"]
        ID_R["repo (SQL)"]
        ID_H --> ID_S --> ID_R
    end

    %% ===== Cash Flow =====
    subgraph CASHFLOW["Cash Flow"]
        CF_H["handler<br/>(HTTP + event handlers)"]
        CF_S["service<br/>(converts to display currency<br/>at each transaction's NBU rate)"]
        CF_R["repo (SQL)<br/>transactions with NBU rate, categories"]
        CF_H --> CF_S --> CF_R
    end

    %% ===== Investments =====
    subgraph INVEST["Investments"]
        IN_H["handler<br/>(HTTP + event handlers)"]
        IN_S["service<br/>(PnL is computed here on request)"]
        IN_R["repo (SQL)<br/>trades, positions, latest rate"]
        IN_H --> IN_S --> IN_R
    end

    %% ===== Market Data =====
    subgraph MARKET["Market Data"]
        MD_H["handler<br/>(event handlers)"]
        MD_S["service<br/>(polls the coin price source,<br/>fetches NBU rates)"]
        MD_R["repo (Redis)<br/>coin rate cache, NBU rates by date"]
        MD_H --> MD_S --> MD_R
    end

    %% ===== Events =====
    E1(["UserRegistered"])
    E2(["DefaultCategoriesCreated"])
    E3(["IncomeRecorded"])
    E4(["ExpenseRecorded"])
    E5(["TransactionCorrected"])
    E6(["TransactionDeleted"])
    E7(["CryptoPurchaseRecorded"])
    E8(["CryptoSaleRecorded"])
    E9(["CryptoRateUpdated"])
    E10(["NbuRateFetched"])

    %% ===== Publishers (solid arrows) =====
    ID_S --> E1
    CF_S --> E2
    CF_S --> E3
    CF_S --> E4
    CF_S --> E5
    CF_S --> E6
    IN_S --> E7
    IN_S --> E8
    MD_S --> E9
    MD_S --> E10

    %% ===== Consumers (dashed arrows) =====
    E1 -. listens .-> CF_H
    E3 -. listens .-> MD_H
    E4 -. listens .-> MD_H
    E5 -. listens .-> MD_H
    E7 -. listens .-> MD_H
    E9 -. listens .-> IN_H
    E10 -. listens .-> CF_H

    %% ===== Decision: crypto purchases don't touch the balance =====
    NOTE["Cash Flow does NOT listen to<br/>CryptoPurchaseRecorded / CryptoSaleRecorded.<br/>The balance doesn't change; purchases are visible only in Investments"]
    CF_H -.- NOTE

    classDef note fill:#fff3cd,stroke:#d39e00,color:#333;
    class NOTE note;
```
