import { BasketStrategy } from "../basket/basket.service";
import { getBasketData } from "../dashboard/dashboard.service";
import { getHistory } from "../database/stock.repository";

const fills = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--muted-foreground)",
];

export interface PortfolioHolding {
  symbol: string;
  company: string;
  sector: string;
  qty: number;
  avg: number;
  ltp: number;
  previousClose: number;
  invested: number;
  currentValue: number;
  todayChange: number;
  dailyPnl: number;
  overallPnl: number;
  pnlPct: number;
  unrealizedProfit: number;
}

function round(value: number, digits = 2) {
  return Number(value.toFixed(digits));
}

export function getPortfolio() {
  const generated = getBasketData();
  const holdings: PortfolioHolding[] = generated.basket.map((item) => {
    const history = getHistory(item.symbol).filter((row) => row.close != null);
    const ltp = history.at(-1)?.close ?? item.price;
    const previousClose = history.at(-2)?.close ?? ltp;
    // The generated basket is treated as a model portfolio opened at the
    // latest stored market close; scanner scores select the holdings, while
    // execution valuation always uses chronological history.
    const averageBuyPrice = ltp;
    const currentValue = item.quantity * ltp;
    const invested = item.quantity * averageBuyPrice;
    const dailyPnl = item.quantity * (ltp - previousClose);
    const overallPnl = currentValue - invested;

    return {
      symbol: item.symbol,
      company: item.company,
      sector: item.industry,
      qty: item.quantity,
      avg: round(averageBuyPrice),
      ltp: round(ltp),
      previousClose: round(previousClose),
      invested: round(invested),
      currentValue: round(currentValue),
      todayChange: previousClose > 0
        ? round(((ltp - previousClose) / previousClose) * 100)
        : 0,
      dailyPnl: round(dailyPnl),
      overallPnl: round(overallPnl),
      pnlPct: invested > 0 ? round((overallPnl / invested) * 100) : 0,
      unrealizedProfit: round(overallPnl),
    };
  });

  const invested = holdings.reduce((sum, item) => sum + item.invested, 0);
  const currentValue = holdings.reduce((sum, item) => sum + item.currentValue, 0);
  const dailyPnl = holdings.reduce((sum, item) => sum + item.dailyPnl, 0);
  const overallPnl = holdings.reduce((sum, item) => sum + item.overallPnl, 0);
  const totalCapital = BasketStrategy.ownCapital;
  const buyingPower = BasketStrategy.useMTF
    ? totalCapital * BasketStrategy.leverage
    : totalCapital;
  const cashAvailable = Math.max(0, buyingPower - invested);
  const dailyBase = currentValue - dailyPnl;

  const sectorTotals = new Map<string, number>();
  for (const holding of holdings) {
    sectorTotals.set(
      holding.sector,
      (sectorTotals.get(holding.sector) ?? 0) + holding.currentValue,
    );
  }

  const sectorAllocation = [...sectorTotals.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], index) => ({
      name,
      value: currentValue > 0 ? round((value / currentValue) * 100, 1) : 0,
      fill: fills[index % fills.length],
    }));

  const sortedHoldings = [...holdings].sort((a, b) => b.pnlPct - a.pnlPct);
  const sectorPerformance = [...sectorTotals.keys()].map((sector) => {
    const group = holdings.filter((item) => item.sector === sector);
    const groupInvested = group.reduce((sum, item) => sum + item.invested, 0);
    const groupValue = group.reduce((sum, item) => sum + item.currentValue, 0);
    return {
      sector,
      returnPct: groupInvested > 0
        ? round(((groupValue - groupInvested) / groupInvested) * 100)
        : 0,
    };
  }).sort((a, b) => b.returnPct - a.returnPct);

  const riskDistribution = generated.riskDistribution;
  const diversificationScore = Math.min(
    100,
    Math.round(sectorAllocation.length * 12.5 + Math.min(holdings.length, 10) * 5),
  );
  const riskScore = Math.max(0, 100 - diversificationScore);

  return {
    generatedAt: new Date().toISOString(),
    source: "scanner-engine-model-portfolio" as const,
    holdings,
    metrics: {
      portfolioValue: round(currentValue + cashAvailable),
      investedValue: round(currentValue),
      todayChange: dailyBase > 0 ? round((dailyPnl / dailyBase) * 100) : 0,
      dailyPnl: round(dailyPnl),
      overallPnl: round(overallPnl),
      returnPct: invested > 0 ? round((overallPnl / invested) * 100) : 0,
      unrealizedProfit: round(overallPnl),
      realizedProfit: 0,
      cashAvailable: round(cashAvailable),
      marginUsed: round(invested),
      totalCapital,
      buyingPower,
      cagr: null,
      alpha: null,
      beta: null,
      volatility: null,
      riskScore,
      diversificationScore,
    },
    analytics: {
      sectorAllocation,
      assetAllocation: [
        { name: "Equity", value: currentValue > 0 ? round((currentValue / (currentValue + cashAvailable)) * 100, 1) : 0, fill: fills[0] },
        { name: "Cash", value: currentValue + cashAvailable > 0 ? round((cashAvailable / (currentValue + cashAvailable)) * 100, 1) : 0, fill: fills[1] },
      ],
      cashVsInvested: [
        { name: "Invested", value: round(currentValue), fill: fills[0] },
        { name: "Cash", value: round(cashAvailable), fill: fills[1] },
      ],
      riskDistribution,
      largestWinner: sortedHoldings[0] ?? null,
      largestLoser: sortedHoldings.at(-1) ?? null,
      topPerformingStock: sortedHoldings[0] ?? null,
      bottomPerformingStock: sortedHoldings.at(-1) ?? null,
      mostProfitableSector: sectorPerformance[0] ?? null,
      worstSector: sectorPerformance.at(-1) ?? null,
      heatmap: holdings.map((item) => ({
        symbol: item.symbol,
        sector: item.sector,
        returnPct: item.pnlPct,
        weight: currentValue > 0 ? round((item.currentValue / currentValue) * 100, 1) : 0,
      })),
    },
    growth: buildPortfolioGrowth(holdings),
  };
}

function buildPortfolioGrowth(holdings: PortfolioHolding[]) {
  const series = holdings.map((holding) => ({
    holding,
    rows: getHistory(holding.symbol).filter((row) => row.close != null).slice(-252),
  }));
  const length = Math.min(...series.map((item) => item.rows.length));
  if (!Number.isFinite(length) || length <= 0) return [];

  return Array.from({ length }, (_, index) => {
    const value = series.reduce(
      (sum, item) => sum + item.rows[item.rows.length - length + index].close * item.holding.qty,
      0,
    );
    return {
      period: index + 1,
      label: `T${index + 1}`,
      value: round(value),
    };
  });
}

export function getHoldings() {
  const portfolio = getPortfolio();
  return {
    generatedAt: portfolio.generatedAt,
    source: portfolio.source,
    holdings: portfolio.holdings,
  };
}

export function getPerformance() {
  const portfolio = getPortfolio();
  return {
    generatedAt: portfolio.generatedAt,
    source: portfolio.source,
    metrics: portfolio.metrics,
    analytics: portfolio.analytics,
    growth: portfolio.growth,
  };
}
