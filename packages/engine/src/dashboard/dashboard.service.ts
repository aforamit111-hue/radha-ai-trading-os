import {
  BasketStrategy,
  generateBasket,
  type BasketStock,
} from "../basket/basket.service";
import { getAllIndicators } from "../database/indicator.repository";
import { getMasterStocks } from "../database/master.repository";

export type RiskLevel = "Low" | "Medium" | "High";

export interface ScannerResult {
  rank: number;
  symbol: string;
  company: string;
  sector: string;
  score: number;
  rsi: number;
  atr: null;
  delivery: null;
  liquidity: "High" | "Medium" | "Low";
  mcap: null;
  confidence: number;
  price: number;
  volumeRatio: number;
  ema50: number;
  ema200: number;
  sma20: number;
  high52: number;
  updatedAt: string | null;
}

const chartFills = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "var(--muted-foreground)",
];

function riskForScore(score: number): RiskLevel {
  if (score >= 85) return "Low";
  if (score >= 75) return "Medium";
  return "High";
}

function liquidityForVolume(avgVolume20: number) {
  if (avgVolume20 >= 1_000_000) return "High" as const;
  if (avgVolume20 >= 250_000) return "Medium" as const;
  return "Low" as const;
}

export function getScannerData(): ScannerResult[] {
  const masters = new Map(
    getMasterStocks().map((stock) => [stock.symbol, stock]),
  );

  return getAllIndicators().map((stock, index) => {
    const cleanSymbol = stock.symbol.replace(/\.NS$/, "");
    const master = masters.get(cleanSymbol);

    return {
      rank: index + 1,
      symbol: stock.symbol,
      company: master?.company_name ?? cleanSymbol,
      sector: master?.industry ?? "Unknown",
      score: stock.score,
      rsi: stock.rsi14,
      atr: null,
      delivery: null,
      liquidity: liquidityForVolume(stock.avgVolume20),
      mcap: null,
      confidence: stock.score,
      price: stock.close,
      volumeRatio: stock.volumeRatio,
      ema50: stock.ema50,
      ema200: stock.ema200,
      sma20: stock.sma20,
      high52: stock.high52,
      updatedAt: stock.updatedAt ?? null,
    };
  });
}

export function getBasketData() {
  const basket = generateBasket();
  const invested = basket.reduce((total, stock) => total + stock.invested, 0);

  return {
    basket,
    invested,
    strategy: { ...BasketStrategy },
    allocation: aggregateAllocation(basket, invested),
    riskDistribution: aggregateRisk(basket),
  };
}

function aggregateAllocation(basket: BasketStock[], total: number) {
  const byIndustry = new Map<string, number>();

  for (const stock of basket) {
    byIndustry.set(
      stock.industry,
      (byIndustry.get(stock.industry) ?? 0) + stock.invested,
    );
  }

  return [...byIndustry.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], index) => ({
      name,
      value: total > 0 ? Number(((value / total) * 100).toFixed(1)) : 0,
      fill: chartFills[index % chartFills.length],
    }));
}

function aggregateRisk(basket: BasketStock[]) {
  const totals: Record<RiskLevel, number> = { Low: 0, Medium: 0, High: 0 };

  for (const stock of basket) {
    totals[riskForScore(stock.score)] += stock.invested;
  }

  const invested = Object.values(totals).reduce((sum, value) => sum + value, 0);
  const fills: Record<RiskLevel, string> = {
    Low: "var(--chart-2)",
    Medium: "var(--chart-3)",
    High: "var(--danger)",
  };

  return (Object.keys(totals) as RiskLevel[]).map((name) => ({
    name,
    value: invested > 0
      ? Number(((totals[name] / invested) * 100).toFixed(1))
      : 0,
    fill: fills[name],
  }));
}

export function getDashboardData() {
  const scanner = getScannerData();
  const basketData = getBasketData();
  const advancing = scanner.filter((stock) => stock.price > stock.sma20).length;
  const declining = scanner.length - advancing;
  const averageScore = scanner.length
    ? scanner.reduce((sum, stock) => sum + stock.score, 0) / scanner.length
    : 0;

  const bySector = new Map<string, ScannerResult[]>();
  for (const stock of scanner) {
    const group = bySector.get(stock.sector) ?? [];
    group.push(stock);
    bySector.set(stock.sector, group);
  }

  const sectors = [...bySector.entries()]
    .map(([name, stocks]) => {
      const strength =
        stocks.reduce((sum, stock) => sum + stock.score, 0) / stocks.length;
      const changePct =
        stocks.reduce(
          (sum, stock) =>
            sum +
            (stock.sma20 > 0
              ? ((stock.price - stock.sma20) / stock.sma20) * 100
              : 0),
          0,
        ) / stocks.length;

      return {
        name,
        strength: Math.round(strength),
        changePct: Number(changePct.toFixed(2)),
        rotation:
          changePct > 1 ? ("inflow" as const)
          : changePct < -1 ? ("outflow" as const)
          : ("neutral" as const),
        rs: Math.round(strength),
      };
    })
    .sort((a, b) => b.strength - a.strength)
    .slice(0, 8);

  return {
    generatedAt: new Date().toISOString(),
    marketHealth: Math.round(averageScore),
    breadth: {
      advancing,
      declining,
      ratio: declining > 0 ? Number((advancing / declining).toFixed(2)) : advancing,
    },
    totalStocks: scanner.length,
    invested: basketData.invested,
    averageConfidence: basketData.basket.length
      ? Math.round(
          basketData.basket.reduce((sum, stock) => sum + stock.score, 0) /
            basketData.basket.length,
        )
      : 0,
    basket: basketData.basket,
    allocation: basketData.allocation,
    riskDistribution: basketData.riskDistribution,
    sectors,
    watchlist: scanner.slice(0, 6).map((stock) => ({
      symbol: stock.symbol,
      price: stock.price,
      changePct:
        stock.sma20 > 0
          ? Number((((stock.price - stock.sma20) / stock.sma20) * 100).toFixed(2))
          : 0,
      trend:
        stock.price > stock.sma20 ? ("up" as const)
        : stock.price < stock.sma20 ? ("down" as const)
        : ("flat" as const),
    })),
    unavailable: {
      indices: "Index quotes are not stored by the Scanner Engine.",
      portfolio: "Broker holdings are not connected.",
      pnl: "Broker transactions are not connected.",
      backtests: "No backtest repository is implemented.",
      news: "No news provider is connected.",
      monthlyReturns: "No portfolio return series is available.",
      aiInsights: "No AI insight provider is connected.",
    },
  };
}
