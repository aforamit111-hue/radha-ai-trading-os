import { EMA, RSI, SMA } from "technicalindicators";
import { randomUUID } from "crypto";
import { getHistory } from "../database/stock.repository";
import { getBasketData } from "../dashboard/dashboard.service";
import { getBacktestHistory, getLatestBacktest, saveBacktestRun } from "./backtest.repository";
import { getStrategies, getStrategy, scoreContext } from "./strategy.registry";
import type {
  BacktestBar,
  BacktestConfig,
  BacktestTrade,
  StrategyContext,
} from "./backtest.types";

export const defaultBacktestConfig: BacktestConfig = {
  strategy: "current-scanner",
  initialCapital: 1_000_000,
  brokeragePercent: 0.03,
  taxesPercent: 0.12,
  slippagePercent: 0.05,
  riskPerTradePercent: 1,
  stopLossPercent: 4,
  targetPercent: 8,
  trailingStopPercent: 3,
  positionSizePercent: 15,
  maximumOpenPositions: 8,
};

const round = (value: number, digits = 2) => Number(value.toFixed(digits));

export function runBacktest(input: Partial<BacktestConfig> = {}) {
  const config = validateConfig({ ...defaultBacktestConfig, ...input });
  const strategy = getStrategy(config.strategy);
  const symbols = getBasketData().basket
    .slice(0, config.maximumOpenPositions)
    .map((item) => item.symbol);
  const trades = symbols.flatMap((symbol) =>
    simulateSymbol(symbol, config, strategy.shouldEnter),
  ).sort((a, b) => a.exitDate.localeCompare(b.exitDate));

  const result = buildResult(config, trades, symbols);
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  saveBacktestRun({ id, createdAt, strategy: config.strategy, config, result });

  return { id, createdAt, config, ...result };
}

function validateConfig(config: BacktestConfig) {
  const positive: Array<keyof BacktestConfig> = [
    "initialCapital",
    "positionSizePercent",
    "maximumOpenPositions",
  ];
  for (const key of positive) {
    if (Number(config[key]) <= 0) throw new Error(`${key} must be greater than zero.`);
  }
  if (config.stopLossPercent <= 0 || config.targetPercent <= 0) {
    throw new Error("Stop loss and target must be greater than zero.");
  }
  return config;
}

function simulateSymbol(
  symbol: string,
  config: BacktestConfig,
  shouldEnter: (context: StrategyContext) => boolean,
) {
  const raw = getHistory(symbol).filter(
    (row) =>
      row.close != null &&
      row.open != null &&
      row.high != null &&
      row.low != null,
  );
  const bars: BacktestBar[] = raw.map((row, index) => ({
    index,
    label: `T${index + 1}`,
    open: row.open,
    high: row.high,
    low: row.low,
    close: row.close,
    volume: row.volume ?? 0,
  }));
  const start = Math.max(200, config.startIndex ?? 200);
  const end = Math.min(bars.length - 1, config.endIndex ?? bars.length - 1);
  const trades: BacktestTrade[] = [];

  for (let index = start; index < end; index++) {
    const context = buildContext(bars, index);
    if (!shouldEnter(context)) continue;

    const entry = bars[index];
    const entryPrice = entry.close * (1 + config.slippagePercent / 100);
    const allocationCap = config.initialCapital * (config.positionSizePercent / 100);
    const riskCapital = config.initialCapital * (config.riskPerTradePercent / 100);
    const riskPerShare = entryPrice * (config.stopLossPercent / 100);
    const quantity = Math.max(
      0,
      Math.floor(Math.min(allocationCap / entryPrice, riskCapital / riskPerShare)),
    );
    if (quantity <= 0) continue;

    const exit = findExit(bars, index, end, entryPrice, config);
    const exitPrice = exit.price * (1 - config.slippagePercent / 100);
    const turnover = quantity * (entryPrice + exitPrice);
    const fees = turnover * ((config.brokeragePercent + config.taxesPercent) / 100);
    const profit = quantity * (exitPrice - entryPrice) - fees;

    trades.push({
      id: `${symbol}-${index}`,
      symbol,
      entryDate: entry.label,
      exitDate: bars[exit.index].label,
      entryPrice: round(entryPrice),
      exitPrice: round(exitPrice),
      quantity,
      holdingDays: exit.index - index,
      profit: round(profit),
      returnPct: round((profit / (quantity * entryPrice)) * 100),
      exitReason: exit.reason,
      fees: round(fees),
    });
    index = exit.index;
  }

  return trades;
}

function buildContext(bars: BacktestBar[], index: number): StrategyContext {
  const slice = bars.slice(0, index + 1);
  const closes = slice.map((bar) => bar.close);
  const volumes = slice.map((bar) => bar.volume);
  const ema50 = EMA.calculate({ values: closes, period: 50 }).at(-1) ?? closes.at(-1)!;
  const ema200 = EMA.calculate({ values: closes, period: 200 }).at(-1) ?? closes.at(-1)!;
  const sma20 = SMA.calculate({ values: closes, period: 20 }).at(-1) ?? closes.at(-1)!;
  const rsi14 = RSI.calculate({ values: closes, period: 14 }).at(-1) ?? 50;
  const avgVolume20 = volumes.slice(-20).reduce((sum, value) => sum + value, 0) / 20;
  const base = {
    bars,
    index,
    close: closes.at(-1)!,
    ema50,
    ema200,
    sma20,
    rsi14,
    volumeRatio: avgVolume20 > 0 ? volumes.at(-1)! / avgVolume20 : 0,
    high52: Math.max(...closes.slice(-252)),
  };
  return { ...base, score: scoreContext(base) };
}

function findExit(
  bars: BacktestBar[],
  entryIndex: number,
  end: number,
  entryPrice: number,
  config: BacktestConfig,
) {
  const hardStop = entryPrice * (1 - config.stopLossPercent / 100);
  const target = entryPrice * (1 + config.targetPercent / 100);
  let peak = entryPrice;
  const maxHolding = 20;

  for (let index = entryIndex + 1; index <= Math.min(end, entryIndex + maxHolding); index++) {
    const bar = bars[index];
    peak = Math.max(peak, bar.high);
    const trailingStop = peak * (1 - config.trailingStopPercent / 100);
    if (bar.low <= hardStop) return { index, price: hardStop, reason: "stop-loss" as const };
    if (bar.low <= trailingStop && peak > entryPrice) {
      return { index, price: trailingStop, reason: "trailing-stop" as const };
    }
    if (bar.high >= target) return { index, price: target, reason: "target" as const };
  }

  const index = Math.min(end, entryIndex + maxHolding);
  return {
    index,
    price: bars[index].close,
    reason: index === end ? ("end-of-data" as const) : ("time-exit" as const),
  };
}

function buildResult(config: BacktestConfig, trades: BacktestTrade[], symbols: string[]) {
  const profits = trades.map((trade) => trade.profit);
  const wins = trades.filter((trade) => trade.profit > 0);
  const losses = trades.filter((trade) => trade.profit <= 0);
  let equity = config.initialCapital;
  let peak = equity;
  let maxDrawdown = 0;
  const equityCurve = [{ month: "T0", strategy: equity, benchmark: config.initialCapital }];
  const drawdownSeries = [{ month: "T0", dd: 0 }];
  const returns: number[] = [];

  trades.forEach((trade, index) => {
    const prior = equity;
    equity += trade.profit;
    peak = Math.max(peak, equity);
    const drawdown = peak > 0 ? ((equity - peak) / peak) * 100 : 0;
    maxDrawdown = Math.min(maxDrawdown, drawdown);
    returns.push(prior > 0 ? trade.profit / prior : 0);
    equityCurve.push({
      month: `T${index + 1}`,
      strategy: round(equity),
      benchmark: config.initialCapital,
    });
    drawdownSeries.push({ month: `T${index + 1}`, dd: round(drawdown) });
  });

  const netProfit = equity - config.initialCapital;
  const grossProfit = wins.reduce((sum, trade) => sum + trade.profit, 0);
  const grossLoss = Math.abs(losses.reduce((sum, trade) => sum + trade.profit, 0));
  const avgReturn = returns.length
    ? returns.reduce((sum, value) => sum + value, 0) / returns.length
    : 0;
  const std = returns.length
    ? Math.sqrt(returns.reduce((sum, value) => sum + (value - avgReturn) ** 2, 0) / returns.length)
    : 0;
  const downside = returns.filter((value) => value < 0);
  const downsideStd = downside.length
    ? Math.sqrt(downside.reduce((sum, value) => sum + value ** 2, 0) / downside.length)
    : 0;
  const periods = Math.max(1, Math.ceil(trades.length / 21));
  const annualYears = Math.max(1 / 12, trades.length / 252);
  const totalReturn = (netProfit / config.initialCapital) * 100;
  const annualReturn = (Math.pow(equity / config.initialCapital, 1 / annualYears) - 1) * 100;

  const monthlyReturns = bucketReturns(trades, 21, "M");
  const yearlyReturns = bucketReturns(trades, 252, "Y").map((item) => ({
    year: item.month,
    strategy: item.ret,
    benchmark: 0,
  }));

  return {
    strategy: config.strategy,
    strategyName: getStrategy(config.strategy).name,
    symbols,
    metrics: {
      netProfit: round(netProfit),
      totalReturn: round(totalReturn),
      annualReturn: round(annualReturn),
      monthlyReturn: round(totalReturn / periods),
      winRate: trades.length ? round((wins.length / trades.length) * 100) : 0,
      lossRate: trades.length ? round((losses.length / trades.length) * 100) : 0,
      averageWin: wins.length ? round(grossProfit / wins.length) : 0,
      averageLoss: losses.length ? round(grossLoss / losses.length) : 0,
      expectancy: trades.length ? round(netProfit / trades.length) : 0,
      profitFactor: grossLoss > 0 ? round(grossProfit / grossLoss) : null,
      sharpeRatio: std > 0 ? round((avgReturn / std) * Math.sqrt(252)) : 0,
      sortinoRatio: downsideStd > 0 ? round((avgReturn / downsideStd) * Math.sqrt(252)) : 0,
      maximumDrawdown: round(maxDrawdown),
      recoveryFactor: maxDrawdown < 0 ? round(totalReturn / Math.abs(maxDrawdown)) : null,
      tradeFrequency: round(trades.length / Math.max(1, symbols.length)),
      totalTrades: trades.length,
    },
    equityCurve,
    drawdownSeries,
    monthlyReturns,
    yearlyReturns,
    tradeDistribution: [
      { name: "Wins", value: wins.length },
      { name: "Losses", value: losses.length },
    ],
    trades,
  };
}

function bucketReturns(trades: BacktestTrade[], size: number, prefix: string) {
  const buckets = [];
  for (let index = 0; index < trades.length; index += size) {
    const group = trades.slice(index, index + size);
    buckets.push({
      month: `${prefix}${buckets.length + 1}`,
      ret: round(group.reduce((sum, trade) => sum + trade.returnPct, 0)),
    });
  }
  return buckets;
}

export function getBacktestOverview() {
  return {
    generatedAt: new Date().toISOString(),
    strategies: getStrategies(),
    defaultConfig: defaultBacktestConfig,
    latest: getLatestBacktest(),
  };
}

export { getBacktestHistory };
