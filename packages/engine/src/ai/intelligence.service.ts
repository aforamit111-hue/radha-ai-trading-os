import { getDashboardData, getScannerData } from "../dashboard/dashboard.service";
import { getPortfolio } from "../portfolio/portfolio.service";

const riskFromHealth = (score: number) =>
  score >= 70 ? "Low" : score >= 45 ? "Moderate" : "High";

export function getMarketIntelligence() {
  const dashboard = getDashboardData();
  const scanner = getScannerData();
  const strongest = dashboard.sectors.slice(0, 3);
  const weakest = dashboard.sectors.slice(-3).reverse();
  return {
    generatedAt: dashboard.generatedAt,
    summary: `Market health is ${dashboard.marketHealth}/100 with breadth ${dashboard.breadth.advancing}:${dashboard.breadth.declining}.`,
    marketHealthScore: dashboard.marketHealth,
    riskLevel: riskFromHealth(dashboard.marketHealth),
    opportunityScore: Math.round(scanner.slice(0, 20).reduce((s, x) => s + x.score, 0) / Math.max(1, Math.min(20, scanner.length))),
    regime: dashboard.marketHealth >= 65 ? "Bullish" : dashboard.marketHealth >= 40 ? "Neutral" : "Defensive",
    breadth: dashboard.breadth,
    volatility: { available: false, reason: "No volatility index series is stored." },
    institutionalFlow: { available: false, reason: "FII/DII provider credentials are not configured." },
    strongestSectors: strongest,
    weakestSectors: weakest,
    momentumRanking: scanner.slice(0, 10),
  };
}

export function explainStock(symbol: string) {
  const stock = getScannerData().find((item) => item.symbol === symbol);
  if (!stock) throw new Error(`Unknown scanner symbol: ${symbol}`);
  const reasons = [
    stock.price > stock.ema50 ? "Price is above EMA 50." : "Price is below EMA 50.",
    stock.price > stock.ema200 ? "Price is above EMA 200." : "Price is below EMA 200.",
    stock.rsi >= 55 && stock.rsi <= 70 ? "RSI is in the preferred momentum range." : "RSI is outside the preferred momentum range.",
    stock.volumeRatio >= 1.2 ? "Volume is above its 20-session average." : "Volume confirmation is limited.",
    stock.price >= stock.high52 * 0.9 ? "Price is within 10% of its 52-week high." : "Price is not near its 52-week high.",
  ];
  return {
    stock,
    reasons,
    confidenceScore: stock.score,
    riskScore: 100 - stock.score,
    expectedHoldingPeriod: "8–12 trading sessions",
    suggestedPositionSizePercent: stock.score >= 85 ? 12 : stock.score >= 75 ? 10 : 7,
  };
}

export function reviewPortfolio() {
  const portfolio = getPortfolio();
  return {
    generatedAt: portfolio.generatedAt,
    allocation: portfolio.analytics.sectorAllocation,
    sectorExposure: portfolio.analytics.sectorAllocation,
    riskConcentration: portfolio.metrics.riskScore,
    cashAllocation: portfolio.analytics.assetAllocation.find((x) => x.name === "Cash")?.value ?? 0,
    diversificationScore: portfolio.metrics.diversificationScore,
    holdings: portfolio.holdings.map((holding) => ({
      symbol: holding.symbol,
      action: holding.todayChange < -3 ? "Review" : holding.todayChange > 3 ? "Hold" : "Hold",
      reason: holding.todayChange < -3 ? "Daily decline exceeds the review threshold." : "No engine rule breach detected.",
    })),
    suggestedChanges: portfolio.metrics.diversificationScore < 60
      ? ["Increase sector diversification."]
      : ["Maintain current diversification and monitor scanner-score changes."],
  };
}

export function getDailyAiReport() {
  const market = getMarketIntelligence();
  const portfolio = reviewPortfolio();
  return {
    generatedAt: new Date().toISOString(),
    title: "Radha Daily Intelligence Report",
    marketOverview: market.summary,
    bestSectors: market.strongestSectors,
    worstSectors: market.weakestSectors,
    topOpportunities: market.momentumRanking.slice(0, 5).map((stock) => explainStock(stock.symbol)),
    portfolioStatus: portfolio,
    riskAlerts: portfolio.holdings.filter((holding) => holding.action !== "Hold"),
    emailReady: true,
  };
}
