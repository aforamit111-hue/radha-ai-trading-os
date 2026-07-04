# Radha AI Trading Operating System — Sprint 4 & 5 Report

## Completed Features

### Sprint 4 — Portfolio Management

- Added an engine-owned model portfolio built from the canonical generated
  basket.
- Holdings are selected exclusively by the Scanner Engine.
- Valuation uses chronological market history rather than exported JSON.
- Added average buy price, current price, previous close, current value,
  today's change, daily P&L, overall P&L, return percentage, and unrealized
  profit per holding.
- Added cash available, margin used, total capital, buying power, portfolio
  value, invested value, daily P&L, overall P&L, return percentage, risk score,
  and diversification score.
- Added 252-period portfolio growth data.
- Added sector allocation, asset allocation, cash-versus-invested, risk
  distribution, portfolio heatmap, winner/loser, top/bottom stock, and
  best/worst sector analytics.
- Connected the existing Portfolio page without changing its layout,
  navigation, shared components, or styling.
- Added CSV, Excel, and PDF exports.

### Sprint 5 — Advanced Backtesting

- Added a reusable backtest configuration contract supporting:
  - Initial capital
  - Brokerage
  - Taxes
  - Slippage
  - Risk per trade
  - Stop loss
  - Target
  - Trailing stop
  - Position size
  - Maximum open positions
  - Sequence-range bounds
- Added a plug-in strategy registry.
- Added strategies for:
  - Current Scanner Strategy
  - Momentum
  - Breakout
  - Swing
  - Relative Strength
  - Sector Rotation
- The Current Scanner Strategy delegates scoring to the existing canonical
  score service; scanner rules are not duplicated.
- Added position sizing, risk sizing, slippage, brokerage, taxes, hard stops,
  trailing stops, targets, time exits, and end-of-data exits.
- Added persisted backtest run history in SQLite.
- Added net profit, total return, annualized return, monthly return, win/loss
  rates, average win/loss, expectancy, profit factor, Sharpe, Sortino, maximum
  drawdown, recovery factor, trade frequency, and total trades.
- Added equity curve, drawdown curve, monthly returns, yearly returns, trade
  distribution, and detailed trade logs.
- Connected the existing Backtesting page's controls and Run buttons without
  redesigning the V0 page.
- Added loading and failure states.

## API Endpoints

### Portfolio

- `GET /api/portfolio`
- `GET /api/holdings`
- `GET /api/performance`
- `GET /api/portfolio?format=csv`
- `GET /api/portfolio?format=xlsx`
- `GET /api/portfolio?format=pdf`

### Backtesting

- `GET /api/backtest`
- `POST /api/backtest/run`
- `GET /api/backtest/history`
- `GET /api/backtest/history?limit=5`

Example backtest request:

```json
{
  "strategy": "momentum",
  "initialCapital": 1000000,
  "brokeragePercent": 0.03,
  "taxesPercent": 0.12,
  "slippagePercent": 0.05,
  "riskPerTradePercent": 1,
  "stopLossPercent": 4,
  "targetPercent": 8,
  "trailingStopPercent": 3,
  "positionSizePercent": 15,
  "maximumOpenPositions": 8
}
```

## Architecture Changes

- `Engine` remains the single importable facade for Next.js.
- Portfolio calculations live in the engine, not route handlers or React
  components.
- Backtest execution, strategies, persistence, and metrics live in the engine.
- API routes validate the transport boundary and delegate to `Engine`.
- Browser code uses typed API clients and does not import engine/database code.
- Historical reads now order by database insertion ID, fixing the previous
  lexical ordering of malformed date strings.
- Backtest strategies implement a small common interface and can be added
  without modifying the simulator.
- Backtest results are persisted as versionable configuration/result JSON
  records in the engine database.

## Files Created

### Engine

- `packages/engine/src/portfolio/portfolio.service.ts`
- `packages/engine/src/portfolio/portfolio-export.service.ts`
- `packages/engine/src/backtest/backtest.types.ts`
- `packages/engine/src/backtest/strategy.registry.ts`
- `packages/engine/src/backtest/backtest.repository.ts`
- `packages/engine/src/backtest/backtest.service.ts`

### Next.js API

- `packages/dashboard/app/api/holdings/route.ts`
- `packages/dashboard/app/api/performance/route.ts`
- `packages/dashboard/app/api/backtest/run/route.ts`
- `packages/dashboard/app/api/backtest/history/route.ts`

### Documentation

- `SPRINT_4_5_REPORT.md`

## Files Modified

- `packages/engine/src/engine.ts`
- `packages/engine/src/index.ts`
- `packages/engine/src/database/stock.repository.ts`
- `packages/engine/package.json`
- `packages/engine/package-lock.json`
- `packages/engine/database/market.db`
- `packages/dashboard/app/api/portfolio/route.ts`
- `packages/dashboard/app/api/backtest/route.ts`
- `packages/dashboard/app/(app)/portfolio/page.tsx`
- `packages/dashboard/app/(app)/backtesting/page.tsx`
- `packages/dashboard/lib/api.ts`

## Performance Improvements

- Portfolio history queries use chronological indexed insertion order.
- Portfolio growth is limited to the latest 252 bars.
- Backtests run only the configured maximum portfolio symbols.
- Backtest results are computed once and persisted for history retrieval.
- API routes return pre-aggregated view models, reducing client processing.
- CSV and PDF exports stream compact in-memory buffers without temporary files.

## Verification

The following completed successfully:

```powershell
cmd /c packages\engine\node_modules\.bin\tsc --noEmit -p packages\engine\tsconfig.json
cmd /c packages\dashboard\node_modules\.bin\tsc --noEmit -p packages\dashboard\tsconfig.json
cmd /c npm run lint --prefix packages\dashboard
cmd /c npm run build --prefix packages\dashboard
```

Production verification:

- Portfolio holdings: 8
- Portfolio growth points: 252
- Registered strategies: 6
- Historical backtest run completed and persisted
- CSV export returned valid content
- XLSX export returned a valid workbook
- PDF export returned `application/pdf`
- Portfolio page returned HTTP 200
- Backtesting page returned HTTP 200
- Portfolio, Holdings, Performance, Backtest, Run, and History APIs returned
  successful responses

## Known Issues

### Historical calendar damage

Existing `historical_data.trade_date` values were truncated during the original
import and do not contain full ISO dates or years. Bar sequence is intact and
backtests are deterministic, but:

- User-supplied calendar date ranges cannot be mapped reliably.
- Monthly/yearly groupings currently use 21/252 trading-bar buckets.
- True calendar CAGR cannot be certified.
- Portfolio CAGR is returned as unavailable.

The data must be re-imported with ISO `YYYY-MM-DD` dates before calendar-precise
analytics are enabled.

### Missing broker ledger

No broker credentials, holdings feed, or transaction ledger is available.
Sprint 4 therefore exposes a clearly identified
`scanner-engine-model-portfolio`, opened at the latest stored close.

- Realized profit is zero because no closed broker transactions exist.
- Current positions are model positions, not claimed broker holdings.
- Average buy price is the model portfolio's opening price.

### Missing benchmark series

The engine database does not contain a trusted NIFTY benchmark series.
Portfolio alpha, beta, and benchmark-relative CAGR are returned as unavailable
instead of being fabricated.

### Dependency advisories

Package audit reports two moderate dependency advisories. No forced audit fix
was applied because it could introduce breaking upgrades.

## Next Sprint Recommendation

Sprint 6 should be Data Integrity and Broker Integration:

1. Re-import all historical bars using full ISO trading dates.
2. Add a NIFTY benchmark history series.
3. Add migrations and repository tests for historical and backtest tables.
4. Integrate a broker adapter for actual holdings, cash, margin, and
   transactions.
5. Add a transaction ledger for realized P&L and tax lots.
6. Enable true date-range filtering, CAGR, alpha, beta, and volatility.
7. Add API contract and deterministic backtest regression tests.
