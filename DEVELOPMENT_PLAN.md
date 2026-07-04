# Radha AI Trading Operating System — Development Plan

## Architecture

Radha is currently a three-part workspace:

- `packages/engine`: the source of truth for market history, indicators, scoring,
  ranking, and basket construction.
- `packages/dashboard`: the Next.js user interface and its server-side API routes.
- `packages/api`: an empty placeholder; it is not part of the runtime today.

The engine persists data in SQLite at
`packages/engine/database/market.db`. The dashboard's Node.js API routes import
engine read services directly on the server. Browser components call only the
Next.js APIs and never open the database or reproduce engine rules.

## Current Data Flow

### Scanner

1. Yahoo history is downloaded by the engine.
2. Historical rows are stored in `historical_data`.
3. The indicator service calculates EMA 50, EMA 200, SMA 20, RSI 14, average
   volume, volume ratio, and the 52-week high.
4. The score service assigns the canonical engine score.
5. Indicators and scores are persisted in `stock_indicators`.
6. `getScannerData()` joins indicators to `stocks_master`.
7. `GET /api/scanner` applies supported query filters and returns the real
   engine universe.
8. The existing Scanner page fetches and renders that response.

### Basket

1. The ranking service reads scored engine indicators.
2. The basket service applies score threshold, industry diversification,
   weighting, capital, leverage, and quantity rules.
3. `GET /api/basket` calls the basket service directly.
4. Allocation and risk summaries are calculated from the generated basket.
5. The existing Basket page fetches and renders that response.

### Dashboard

1. `getDashboardData()` consumes the same scanner and basket read models.
2. It derives breadth, market health, sector strength, allocation, risk, and
   the watchlist from stored engine facts.
3. `GET /api/dashboard` exposes one dashboard payload.
4. The existing Dashboard page fetches and renders it.

No JSON export is used by the web application, and no absolute machine path is
required. `MARKET_DB_PATH` can override database discovery in deployment.

## Sprint 1 — Completed

- Replaced the Dashboard page's mock scanner/basket metrics with `/api/dashboard`.
- Replaced the Basket page's JSON-file dependency and mock summaries with
  `/api/basket`.
- Replaced Scanner mock rows with `/api/scanner`.
- Kept scoring, ranking, diversification, and allocation inside the engine.
- Added explicit unavailable values instead of inventing ATR, delivery,
  market-cap, broker, index, P&L, news, AI, or backtest data.
- Added honest `501 Not Implemented` responses for API domains whose providers
  or repositories do not yet exist.
- Made the database path portable across engine CLI and Next.js runtime.
- Enabled production TypeScript validation.

## Known Problems

### Data correctness

- `historical_data.trade_date` contains values produced from JavaScript date
  strings and is not consistently ISO `YYYY-MM-DD`. Historical ordering and
  time-series analytics must not be trusted until this is migrated and
  re-imported.
- ATR, delivery percentage, and market-cap classification are not persisted by
  the engine. The Scanner UI displays these as unavailable.
- Index quotes, broker holdings, realised/unrealised P&L, news, AI insights,
  journals, reports, automations, and backtest results have no real provider or
  repository.

### Structure and operations

- There is no root workspace package configuration or unified command.
- `packages/api` is empty and should either receive a defined responsibility or
  be removed in a later migration.
- Engine strategy settings are code constants rather than validated
  configuration.
- The engine has no automated test suite.
- Several non-Sprint-1 product pages still use V0 demonstration datasets until
  their corresponding real repositories are implemented. They must not be
  repointed to synthetic substitutes.

## Next Sprints

### Sprint 2 — Data integrity and automated tests

1. Add a migration that creates a corrected ISO date column.
2. Re-import market history from the provider and verify chronological order.
3. Add unit tests for score boundaries and basket diversification.
4. Add integration tests for SQLite repositories and the three live APIs.
5. Add API schema validation and stable error codes.

### Sprint 3 — Complete scanner factors

1. Calculate and persist ATR in the engine.
2. Add a licensed/authoritative delivery-percentage source.
3. Add market-cap metadata to the master dataset.
4. Enable the currently unavailable Scanner controls only when those facts
   exist.

### Sprint 4 — Portfolio and analytics

1. Implement a broker adapter and normalized holdings/transactions repository.
2. Build portfolio valuation and P&L services in the engine.
3. Derive allocation, risk, equity curves, and returns from those repositories.
4. Replace Portfolio and Analytics V0 demonstration datasets through APIs.

### Sprint 5 — Backtests, journal, reports, and automation

1. Implement canonical engine backtesting and result persistence.
2. Add trade journal and report repositories.
3. Add an auditable scheduler for engine jobs.
4. Replace each remaining V0 demonstration dataset only after its real source
   exists.

## Run

From the workspace root:

```powershell
cmd /c npm run dev --prefix packages\dashboard
```

The dashboard is then available at `http://localhost:3000`.

For a production run:

```powershell
cmd /c npm run build --prefix packages\dashboard
cmd /c npm run start --prefix packages\dashboard
```

If the database is deployed elsewhere, set `MARKET_DB_PATH` to its absolute
path before starting the server.

## Test

```powershell
cmd /c packages\dashboard\node_modules\.bin\tsc --noEmit -p packages\dashboard\tsconfig.json
cmd /c packages\engine\node_modules\.bin\tsc --noEmit -p packages\engine\tsconfig.json
cmd /c npm run build --prefix packages\dashboard
```

After starting the dashboard, verify:

- `GET /api/basket`
- `GET /api/dashboard`
- `GET /api/scanner`
- `GET /api/scanner?rsi=55&volumeRatio=0.5&aboveEma50=true`

Each successful response includes `success: true` and data sourced from the
engine database.
