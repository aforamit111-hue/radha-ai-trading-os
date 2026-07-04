# Radha AI Trading Operating System — Complete Project Audit

Audit date: 4 July 2026  
Workspace: `C:\Projects\Radha`

## Executive Summary

Radha is a modular Next.js and TypeScript trading operating system backed by a
reusable Scanner Engine and SQLite. The approved V0 interface, routing,
components and styling remain intact. The web application no longer depends on
mock datasets or `basket.json` for runtime data.

The scanner, basket, dashboard, model portfolio, portfolio exports, historical
backtesting, deterministic AI intelligence, local authentication, RBAC
foundations and paper trading are operational. External broker execution,
payments, email/OTP/2FA and third-party messaging remain configuration-gated.

## 1. Overall Project Architecture

The system has four logical layers:

1. **Presentation** — Next.js App Router pages using the approved V0 component
   system.
2. **API boundary** — strongly typed Next.js route handlers for browser/server
   communication.
3. **Application/engine** — the importable `Engine` facade and reusable domain
   services.
4. **Infrastructure** — SQLite, Yahoo Finance market data, exports, broker and
   notification adapters, Docker and CI.

Business rules remain in the engine. React pages and API routes do not
reimplement scanner, ranking, allocation, portfolio or backtest logic.

## 2. Folder Structure

```text
Radha/
├── packages/
│   ├── dashboard/
│   │   ├── app/(app)/              # Approved V0 pages
│   │   ├── app/api/                # Next.js REST API routes
│   │   ├── components/             # Existing UI and chart components
│   │   ├── lib/                    # Typed clients, formatting, server adapters
│   │   └── public/                 # Static assets
│   ├── engine/
│   │   ├── database/market.db      # SQLite runtime database
│   │   └── src/
│   │       ├── ai/                 # Market/portfolio intelligence
│   │       ├── backtest/           # Simulator, strategies and persistence
│   │       ├── basket/             # Basket selection and legacy exports
│   │       ├── broker/             # Broker abstraction and paper broker
│   │       ├── dashboard/          # Dashboard read models
│   │       ├── database/           # Repositories and schema
│   │       ├── downloader/         # Market-history ingestion
│   │       ├── market/             # Yahoo market provider
│   │       ├── notifications/      # Notification provider contracts
│   │       ├── platform/           # Auth, RBAC, plans and usage
│   │       ├── portfolio/          # Portfolio analytics and exports
│   │       ├── ranking/            # Canonical ranking
│   │       ├── scanner/            # Canonical score logic
│   │       └── engine.ts           # Importable public facade
│   └── api/                        # Empty legacy placeholder
├── .github/workflows/ci.yml
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── sprint and architecture reports
```

## 3. All APIs Created

### Trading and intelligence

- `GET /api/dashboard`
- `GET /api/scanner`
- `GET /api/basket`
- `GET /api/todays-basket`
- `GET /api/market-health`
- `GET /api/sector-rotation`
- `GET /api/ai`
- `POST /api/ai`
- `GET /api/market` — provider-unavailable contract

### Portfolio and exports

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

### Authentication, SaaS and administration

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `GET /api/plans`
- `GET /api/admin/users`

### Brokers and notifications

- `GET /api/brokers`
- `GET /api/brokers/:broker/orders`
- `POST /api/brokers/:broker/orders`
- `PATCH /api/brokers/:broker/orders/:id`
- `DELETE /api/brokers/:broker/orders/:id`
- `GET /api/notifications`
- `POST /api/notifications`

### Availability contracts

- `GET /api/automation`
- `GET /api/journal`

## 4. All Database Tables

| Table | Purpose |
|---|---|
| `historical_data` | OHLCV market history |
| `stock_indicators` | EMA, SMA, RSI, volume, 52-week high and score |
| `stocks_master` | Symbol, company, industry, series and ISIN |
| `backtest_runs` | Persisted configuration and backtest result JSON |
| `users` | Accounts, password hashes, roles, plans and verification state |
| `sessions` | Server-side authentication sessions |
| `usage_events` | Monthly feature-usage accounting |
| `subscriptions` | Subscription/provider status foundation |

SQLite also owns its internal sequence table where required.

## 5. Authentication Status

Implemented:

- Registration with validation
- Salted scrypt password hashing
- Login and constant-time password comparison
- Random 256-bit session tokens
- Server-side session persistence and expiry
- Secure, HTTP-only, SameSite session cookies
- Logout
- Current-user endpoint
- Login/registration rate limiting
- Roles: Admin, Premium, Basic and Guest
- Admin route authorization

Credential-gated or remaining:

- Email verification delivery
- Forgot-password email flow
- OTP delivery
- TOTP/2FA enrollment and recovery codes
- Social login

## 6. AI Modules Implemented

- Daily market summary
- Market health and risk level
- Opportunity score
- Market regime detection
- Breadth analysis
- Sector strength and weakness
- Momentum ranking
- Scanner stock explanations
- Confidence and risk scores
- Expected holding period
- Suggested position sizing
- Portfolio allocation and concentration review
- Cash and diversification review
- Holding-level Hold/Review guidance
- Email-ready daily report contract

These modules explain Scanner Engine facts deterministically. FII/DII flow and
volatility return explicit unavailable states until licensed data exists.

## 7. Broker Integrations Implemented

Operational:

- Paper broker
- Order preview
- Buy/sell placement
- Modify
- Cancel
- Order book

Integration contracts and configuration detection:

- Zerodha Kite
- Dhan
- Angel One
- Upstox

Live execution remains disabled until broker credentials and application
approval are supplied.

## 8. Payment Integrations Implemented

Implemented:

- Free, Pro, Professional and Enterprise plan definitions
- Per-plan scanner, AI, backtest, report and API limits
- Usage event accounting
- Subscription persistence schema
- Stripe configuration detection
- Razorpay configuration detection

Remaining:

- Checkout sessions/orders
- Signed webhooks
- Invoice generation
- Refunds/coupons
- Subscription activation and cancellation

These require Stripe/Razorpay keys and webhook secrets.

## 9. Deployment Readiness

Ready:

- Production Next.js build
- Multi-stage Dockerfile
- Docker Compose with persistent database volume
- GitHub Actions CI
- Environment-variable template
- Production security headers
- Node.js server runtime
- Hostinger VPS/Docker-compatible packaging

Before public deployment:

- Populate `.env`
- Provision TLS/reverse proxy
- Configure backups
- Add centralized logs/error monitoring
- Configure provider webhooks
- Replace in-memory rate limits for multi-instance operation

## 10. Remaining TODO Items

1. Re-import historical data with ISO dates.
2. Add trusted NIFTY/index and volatility series.
3. Add licensed FII/DII and institutional-flow feeds.
4. Complete one approved live broker adapter.
5. Implement email verification, password reset, OTP and 2FA.
6. Implement Stripe/Razorpay checkout, webhooks and invoices.
7. Implement real automation, journal and report repositories.
8. Add Redis for distributed sessions/rate limits.
9. Move SaaS records to PostgreSQL before horizontal scaling.
10. Add comprehensive automated unit, integration, contract and E2E tests.
11. Remove the empty `packages/api` placeholder.
12. Replace empty root/docs placeholder files with maintained documentation.

## 11. Known Issues

- Historical `trade_date` values were truncated during the original import.
  Sequence-based analytics work, but calendar-precise CAGR and date filtering
  are not certifiable.
- Portfolio is explicitly a Scanner Engine model portfolio, not a synchronized
  brokerage account.
- Realized P&L is unavailable without a broker transaction ledger.
- Alpha/beta need a trusted benchmark series.
- ATR, delivery percentage and market-cap classification are not fully stored.
- External providers are unavailable without credentials.
- Two moderate transitive dependency advisories were previously reported.

## 12. Security Concerns

Already addressed:

- Password hashing
- HTTP-only secure cookies
- Session expiry
- RBAC check on admin users
- Auth rate limiting
- Input checks on broker orders
- CSP, frame, MIME-sniffing, referrer and permissions headers
- Secrets excluded from Docker build through `.dockerignore`

Before internet exposure:

- Add CSRF protection for state-changing cookie-authenticated routes.
- Add Redis-backed distributed rate limiting.
- Add signed email/payment/broker webhooks.
- Rotate and centrally manage secrets.
- Add audit logs for admin, billing and order actions.
- Add account lockout and breached-password checks.
- Add database encryption/backups and least-privilege filesystem ownership.
- Tighten CSP by removing inline script/style allowances when feasible.

## 13. Performance Improvements Made

- Server-only Engine facade avoids browser bundling of database code.
- Dashboard APIs return pre-aggregated view models.
- Scanner/basket rules are reused rather than recomputed in pages.
- Portfolio growth is bounded to 252 periods.
- Backtests limit the symbol universe by configured open positions.
- Backtest history is persisted instead of recomputed for retrieval.
- SQLite prepared statements and transactions are used.
- Production builds use Turbopack.
- Docker uses separate dependency, build and runtime stages.

## 14. TypeScript Status

**Passing.**

Dashboard and Engine strict type checks completed successfully. Next.js also
completed its production TypeScript validation.

## 15. ESLint Status

**Passing.**

`npm run lint --prefix packages\dashboard` completes without errors or
warnings.

## 16. Build Status

**Passing.**

`npm run build --prefix packages\dashboard` completes successfully and emits
all application pages and API routes.

## 17. Test Status

Completed:

- Engine service smoke tests
- Scanner, basket and portfolio runtime checks
- Historical backtest execution and persistence
- CSV, XLSX and PDF export checks
- AI intelligence and daily-report API checks
- Registration/login and direct session validation
- Paper order placement and cancellation
- Production HTTP route verification

Missing:

- Formal automated unit-test suite
- Repository integration-test suite
- API contract-test suite
- Browser E2E suite
- Broker/payment sandbox integration tests

## 18. Files Modified

Major modified files include:

- `packages/engine/src/engine.ts`
- `packages/engine/src/index.ts`
- `packages/engine/src/basket/basket.service.ts`
- `packages/engine/src/database/database.ts`
- `packages/engine/src/database/indicator.repository.ts`
- `packages/engine/src/database/stock.repository.ts`
- `packages/engine/package.json`
- `packages/engine/package-lock.json`
- `packages/engine/database/market.db`
- `packages/dashboard/lib/api.ts`
- `packages/dashboard/next.config.mjs`
- Dashboard, Scanner, Basket, Analytics, Portfolio, Journal, Automation and
  Backtesting page files
- Dashboard API routes
- `packages/dashboard/package.json`
- `packages/dashboard/package-lock.json`
- `packages/dashboard/components/charts.tsx`

The detailed sprint-level lists remain in:

- `SPRINT_2_3_REPORT.md`
- `SPRINT_4_5_REPORT.md`
- `SPRINT_6_7_8_REPORT.md`

## 19. Files Created

Major created files include:

- Engine facade and CLI separation
- Dashboard read-model service
- Portfolio service and export service
- Backtest types, strategy registry, repository and service
- AI intelligence service
- Broker types and broker service
- Platform/authentication service
- Notification service
- Typed API client and server Engine adapter
- Authentication, broker, AI, portfolio, backtest, admin and notification
  route handlers
- ESLint configuration
- `.env.example`
- `Dockerfile`
- `docker-compose.yml`
- `.dockerignore`
- `.github/workflows/ci.yml`
- `DEVELOPMENT_PLAN.md`
- Sprint implementation reports
- `PROJECT_AUDIT.md`

`packages/dashboard/lib/mock-data.ts` was removed after all consumers migrated.

## 20. Final Completion Percentage

**Overall implementation: 82%**

| Area | Completion |
|---|---:|
| V0 frontend preservation | 100% |
| Scanner/basket/dashboard engine integration | 95% |
| Portfolio and backtesting | 85% |
| AI intelligence | 80% |
| Authentication/RBAC/SaaS foundation | 70% |
| Payments | 25% |
| Paper broker | 90% |
| Live brokers | 20% |
| Notifications | 35% |
| Deployment/CI | 80% |
| Automated testing | 25% |

The remaining percentage is dominated by credential-dependent integrations,
historical-data repair, production billing/broker workflows and automated test
coverage.

## Application Dependency Graph

```mermaid
flowchart TB
    Browser["Browser / Approved V0 UI"]
    Pages["Next.js App Router Pages"]
    Client["Typed API Client"]
    Routes["Next.js API Routes"]
    Engine["Engine Facade"]

    Browser --> Pages
    Pages --> Client
    Client --> Routes
    Routes --> Engine

    Engine --> Dashboard["Dashboard Read Models"]
    Engine --> Scanner["Scanner Score Service"]
    Engine --> Ranking["Ranking Service"]
    Engine --> Basket["Basket Service"]
    Engine --> Portfolio["Portfolio Service"]
    Engine --> Backtest["Backtest Service"]
    Engine --> AI["AI Intelligence"]
    Engine --> Platform["Auth / RBAC / Plans / Usage"]
    Engine --> Brokers["Broker Registry"]
    Engine --> Notifications["Notification Registry"]

    Basket --> Ranking
    Ranking --> Indicators["Indicator Repository"]
    Scanner --> Indicators
    Dashboard --> Scanner
    Dashboard --> Basket
    Portfolio --> Basket
    Portfolio --> History["Historical Repository"]
    Backtest --> History
    Backtest --> Scanner
    AI --> Dashboard
    AI --> Portfolio

    Indicators --> SQLite[("SQLite market.db")]
    History --> SQLite
    Platform --> SQLite
    Backtest --> SQLite

    Downloader["Yahoo History Downloader"] --> Yahoo["Yahoo Finance"]
    Downloader --> History

    Brokers --> Paper["Paper Broker"]
    Brokers -. credentials/approval .-> Live["Zerodha / Dhan / Angel One / Upstox"]
    Platform -. credentials .-> Payment["Stripe / Razorpay"]
    Notifications -. credentials .-> Channels["Email / Push / Telegram / WhatsApp"]

    Portfolio --> Export["CSV / XLSX / PDF Exports"]
    CI["GitHub Actions"] --> Build["TypeScript / ESLint / Next Build"]
    Docker["Docker / Compose"] --> Build
```
