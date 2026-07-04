export interface BasketStock {
  rank: number;
  symbol: string;
  company: string;
  industry: string;
  score: number;
  price: number;
  weight: number;
  allocation: number;
  quantity: number;
  invested: number;
  cashLeft: number;
}

export interface AllocationItem {
  name: string;
  value: number;
  fill: string;
}

export interface RiskItem extends AllocationItem {
  name: "Low" | "Medium" | "High";
}

export interface BasketResponse {
  success: boolean;
  generatedAt: string;
  totalStocks: number;
  data: BasketStock[];
  invested: number;
  strategy: {
    ownCapital: number;
    useMTF: boolean;
    leverage: number;
    basketSize: number;
    cashBufferPercent: number;
    minimumScore: number;
    maxIndustryStocks: number;
  };
  allocation: AllocationItem[];
  riskDistribution: RiskItem[];
}

export interface ScannerStock {
  rank: number;
  symbol: string;
  company: string;
  sector: string;
  score: number;
  rsi: number;
  atr: number | null;
  delivery: number | null;
  liquidity: "High" | "Medium" | "Low";
  mcap: string | null;
  confidence: number;
  price: number;
  volumeRatio: number;
  ema50: number;
  ema200: number;
  sma20: number;
  high52: number;
  updatedAt: string | null;
}

export interface ScannerResponse {
  success: boolean;
  generatedAt: string;
  totalStocks: number;
  data: ScannerStock[];
  unavailableFilters: string[];
}

export interface DashboardResponse {
  success: boolean;
  generatedAt: string;
  marketHealth: number;
  breadth: {
    advancing: number;
    declining: number;
    ratio: number;
  };
  totalStocks: number;
  invested: number;
  averageConfidence: number;
  basket: BasketStock[];
  allocation: AllocationItem[];
  riskDistribution: RiskItem[];
  sectors: Array<{
    name: string;
    strength: number;
    changePct: number;
    rotation: "inflow" | "outflow" | "neutral";
    rs: number;
  }>;
  watchlist: Array<{
    symbol: string;
    price: number;
    changePct: number;
    trend: "up" | "down" | "flat";
  }>;
  unavailable: Record<string, string>;
}

export interface PortfolioResponse {
  success: boolean;
  generatedAt: string;
  source: "scanner-engine-model-portfolio";
  holdings: Array<{
    symbol: string;
    company: string;
    qty: number;
    avg: number;
    ltp: number;
    invested: number;
    currentValue: number;
    previousClose: number;
    todayChange: number;
    dailyPnl: number;
    overallPnl: number;
    pnlPct: number;
    unrealizedProfit: number;
    sector: string;
  }>;
  metrics: PortfolioMetrics;
  analytics: {
    sectorAllocation: AllocationItem[];
    assetAllocation: AllocationItem[];
    cashVsInvested: AllocationItem[];
    riskDistribution: RiskItem[];
    largestWinner: PortfolioResponse["holdings"][number] | null;
    largestLoser: PortfolioResponse["holdings"][number] | null;
    topPerformingStock: PortfolioResponse["holdings"][number] | null;
    bottomPerformingStock: PortfolioResponse["holdings"][number] | null;
    mostProfitableSector: { sector: string; returnPct: number } | null;
    worstSector: { sector: string; returnPct: number } | null;
    heatmap: Array<{ symbol: string; sector: string; returnPct: number; weight: number }>;
  };
  growth: Array<{ period: number; label: string; value: number }>;
}

export interface PortfolioMetrics {
  portfolioValue: number;
  investedValue: number;
  todayChange: number;
  dailyPnl: number;
  overallPnl: number;
  returnPct: number;
  unrealizedProfit: number;
  realizedProfit: number;
  cashAvailable: number;
  marginUsed: number;
  totalCapital: number;
  buyingPower: number;
  cagr: number | null;
  alpha: number | null;
  beta: number | null;
  volatility: number | null;
  riskScore: number;
  diversificationScore: number;
}

export interface JournalResponse {
  success: boolean;
  generatedAt: string;
  available: boolean;
  trades: Array<{
    id: string;
    symbol: string;
    side: string;
    entry: number;
    exit: number;
    pnlPct: number;
    reason: string;
    mistake: string;
    emotion: string;
    review: string;
    ai: string;
    date: string;
  }>;
  stats: null;
  message: string;
}

export interface AutomationResponse {
  success: boolean;
  generatedAt: string;
  available: boolean;
  rules: Array<{
    id: string;
    name: string;
    desc: string;
    enabled: boolean;
    schedule: string;
    channel: string;
  }>;
  alerts: Array<{
    id: string;
    message: string;
    time: string;
    tone: "success" | "danger" | "warning";
  }>;
  message: string;
}

export type BacktestStrategyId =
  | "current-scanner"
  | "momentum"
  | "breakout"
  | "swing"
  | "relative-strength"
  | "sector-rotation";

export interface BacktestConfig {
  strategy: BacktestStrategyId;
  initialCapital: number;
  brokeragePercent: number;
  taxesPercent: number;
  slippagePercent: number;
  riskPerTradePercent: number;
  stopLossPercent: number;
  targetPercent: number;
  trailingStopPercent: number;
  positionSizePercent: number;
  maximumOpenPositions: number;
  startIndex?: number;
  endIndex?: number;
}

export interface BacktestTrade {
  id: string;
  symbol: string;
  entryDate: string;
  exitDate: string;
  entryPrice: number;
  exitPrice: number;
  quantity: number;
  holdingDays: number;
  profit: number;
  returnPct: number;
  exitReason: string;
  fees: number;
}

export interface BacktestResult {
  id: string;
  createdAt: string;
  config: BacktestConfig;
  strategy: BacktestStrategyId;
  strategyName: string;
  symbols: string[];
  metrics: {
    netProfit: number;
    totalReturn: number;
    annualReturn: number;
    monthlyReturn: number;
    winRate: number;
    lossRate: number;
    averageWin: number;
    averageLoss: number;
    expectancy: number;
    profitFactor: number | null;
    sharpeRatio: number;
    sortinoRatio: number;
    maximumDrawdown: number;
    recoveryFactor: number | null;
    tradeFrequency: number;
    totalTrades: number;
  };
  equityCurve: Array<{ month: string; strategy: number; benchmark: number }>;
  drawdownSeries: Array<{ month: string; dd: number }>;
  monthlyReturns: Array<{ month: string; ret: number }>;
  yearlyReturns: Array<{ year: string; strategy: number; benchmark: number }>;
  tradeDistribution: Array<{ name: string; value: number }>;
  trades: BacktestTrade[];
}

export interface BacktestResponse {
  success: boolean;
  generatedAt: string;
  strategies: Array<{ id: BacktestStrategyId; name: string }>;
  defaultConfig: BacktestConfig;
  latest: { id: string; createdAt: string; strategy: string; config: BacktestConfig; result: Omit<BacktestResult, "id" | "createdAt" | "config"> } | null;
}

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  const body = await response.json();

  if (!response.ok || body.success === false) {
    throw new Error(body.message ?? `Request failed: ${response.status}`);
  }

  return body as T;
}

export function getBasket() {
  return getJson<BasketResponse>("/api/basket");
}

export function getDashboard() {
  return getJson<DashboardResponse>("/api/dashboard");
}

export function getScanner(params?: URLSearchParams) {
  const query = params?.toString();
  return getJson<ScannerResponse>(`/api/scanner${query ? `?${query}` : ""}`);
}

export function getPortfolio() {
  return getJson<PortfolioResponse>("/api/portfolio");
}

export function getJournal() {
  return getJson<JournalResponse>("/api/journal");
}

export function getAutomation() {
  return getJson<AutomationResponse>("/api/automation");
}

export function getBacktest() {
  return getJson<BacktestResponse>("/api/backtest");
}

export function runBacktest(config: Partial<BacktestConfig>) {
  return fetch("/api/backtest/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(config),
  }).then(async (response) => {
    const body = await response.json();
    if (!response.ok || body.success === false) {
      throw new Error(body.message ?? "Unable to run backtest.");
    }
    return body.data as BacktestResult;
  });
}
