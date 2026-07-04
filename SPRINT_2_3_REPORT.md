# Radha AI Trading Operating System — Sprint 2 & 3 Report

## Outcome

Sprints 2 and 3 are complete for every data source currently available in the
Scanner Engine.

The Next.js application no longer reads `dashboard/basket.json`, and no page
imports `mock-data.ts`. The approved V0 routes, components, markup, and styling
remain in place. Data is now loaded through typed API routes backed by the
importable Engine facade.

When a product area has no real repository or provider, its API returns an
honest empty/unavailable result. The UI does not fabricate portfolio, journal,
automation, backtest, news, index, or AI records.

## Architecture Changes

### Importable Engine facade

`packages/engine/src/engine.ts` exposes:

- `Engine.generateBasket()`
- `Engine.scanMarket()`
- `Engine.getDashboard()`
- `Engine.getMarketHealth()`
- `Engine.getSectorRotation()`
- `Engine.getTodaysBasket()`

The facade delegates to existing scanner, ranking, basket, and repository
services. Business rules remain in the engine.

The importable entry point in `packages/engine/src/index.ts` has no CLI side
effects. The optional legacy command moved to `packages/engine/src/cli.ts` and
continues to produce Excel and JSON exports through:

```powershell
cmd /c npm run generate --prefix packages\engine
```

JSON export remains legacy-only and is not used by Next.js.

### Dashboard server boundary

`packages/dashboard/lib/server/engine.ts` is server-only and imports the Engine
facade. Route handlers call this facade and return typed JSON. Browser code
calls the Next.js APIs through `packages/dashboard/lib/api.ts`.

### Real API routes

- `GET /api/dashboard`
- `GET /api/scanner`
- `GET /api/basket`
- `GET /api/market-health`
- `GET /api/sector-rotation`
- `GET /api/todays-basket`

The following routes expose honest availability contracts until their real
repositories exist:

- `GET /api/portfolio`
- `GET /api/journal`
- `GET /api/automation`
- `GET /api/backtest`

### Frontend data migration

The following pages no longer import mock datasets:

- Dashboard
- Scanner
- Basket
- Analytics
- Portfolio
- Journal
- Automation
- Backtesting

`packages/dashboard/lib/mock-data.ts` was removed.

## Files Created

- `packages/engine/src/engine.ts`
- `packages/engine/src/cli.ts`
- `packages/engine/src/dashboard/dashboard.service.ts`
- `packages/dashboard/lib/server/engine.ts`
- `packages/dashboard/lib/format.ts`
- `packages/dashboard/eslint.config.mjs`
- `packages/dashboard/app/api/market-health/route.ts`
- `packages/dashboard/app/api/sector-rotation/route.ts`
- `packages/dashboard/app/api/todays-basket/route.ts`
- `packages/dashboard/app/api/journal/route.ts`
- `DEVELOPMENT_PLAN.md`
- `SPRINT_2_3_REPORT.md`

## Files Modified

### Engine

- `packages/engine/package.json`
- `packages/engine/tsconfig.json`
- `packages/engine/src/index.ts`
- `packages/engine/src/database/database.ts`
- `packages/engine/src/database/indicator.repository.ts`
- `packages/engine/src/basket/basket.service.ts`

### Dashboard APIs and client

- `packages/dashboard/package.json`
- `packages/dashboard/package-lock.json`
- `packages/dashboard/next.config.mjs`
- `packages/dashboard/lib/api.ts`
- `packages/dashboard/app/api/dashboard/route.ts`
- `packages/dashboard/app/api/scanner/route.ts`
- `packages/dashboard/app/api/basket/route.ts`
- `packages/dashboard/app/api/portfolio/route.ts`
- `packages/dashboard/app/api/automation/route.ts`
- `packages/dashboard/app/api/backtest/route.ts`
- `packages/dashboard/app/api/ai/route.ts`
- `packages/dashboard/app/api/market/route.ts`

### Dashboard pages and shared components

- `packages/dashboard/app/(app)/page.tsx`
- `packages/dashboard/app/(app)/scanner/page.tsx`
- `packages/dashboard/app/(app)/basket/page.tsx`
- `packages/dashboard/app/(app)/analytics/page.tsx`
- `packages/dashboard/app/(app)/portfolio/page.tsx`
- `packages/dashboard/app/(app)/journal/page.tsx`
- `packages/dashboard/app/(app)/automation/page.tsx`
- `packages/dashboard/app/(app)/backtesting/page.tsx`
- `packages/dashboard/components/charts.tsx`

## Files Removed

- `packages/dashboard/lib/mock-data.ts`

## Quality Verification

Completed successfully:

```powershell
cmd /c packages\dashboard\node_modules\.bin\tsc --noEmit -p packages\dashboard\tsconfig.json
cmd /c packages\engine\node_modules\.bin\tsc --noEmit -p packages\engine\tsconfig.json
cmd /c npm run lint --prefix packages\dashboard
cmd /c npm run build --prefix packages\dashboard
```

Production HTTP verification returned status 200 for all engine-backed APIs,
availability APIs, and preserved application routes.

## Run

Development:

```powershell
cmd /c npm run dev --prefix packages\dashboard
```

Production:

```powershell
cmd /c npm run build --prefix packages\dashboard
cmd /c npm run start --prefix packages\dashboard
```

Optional database override:

```powershell
$env:MARKET_DB_PATH = "C:\absolute\path\to\market.db"
```

## Remaining Work

- Implement a broker adapter and holdings/transactions repository for Portfolio.
- Implement canonical engine backtesting and persisted results.
- Implement journal, automation, reports, and settings persistence.
- Add licensed index quote, delivery percentage, market-cap, and news sources.
- Connect an AI provider before enabling AI insights or recommendations.
- Add ATR to the canonical indicator pipeline.
- Replace static copy and disabled actions only when corresponding commands and
  persistence services exist.

## Known Issues

- Historical trade dates were originally stored from formatted JavaScript date
  strings instead of normalized ISO dates. Time-series analytics remain
  unavailable until data is migrated and re-imported.
- Scanner Engine does not currently store ATR, delivery percentage, or
  market-cap classification. Those fields display as unavailable.
- Portfolio, Journal, Automation, and Backtesting APIs intentionally return
  empty datasets with availability metadata because no real source exists.
- `npm install` reports two moderate dependency advisories. No forced audit fix
  was applied because it may introduce breaking dependency changes.
- `packages/api` remains an empty placeholder and is not part of the runtime.

## Next Sprint Recommendation

Sprint 4 should focus on data integrity and test coverage:

1. Migrate and re-import historical dates as ISO `YYYY-MM-DD`.
2. Add engine unit tests for scoring, ranking, diversification, and allocation.
3. Add repository integration tests against a temporary SQLite database.
4. Add route contract tests for every API.
5. Add ATR to the indicator schema and scanner response.
6. Choose the next real external integration—preferably broker holdings—before
   enabling Portfolio analytics.
