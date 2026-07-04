import { calculateScore } from "../scanner/score.service";
import type { BacktestStrategy, StrategyContext, StrategyId } from "./backtest.types";

const strategies: BacktestStrategy[] = [
  {
    id: "current-scanner",
    name: "Current Scanner Strategy",
    shouldEnter: (context) => context.score >= 70,
  },
  {
    id: "momentum",
    name: "Momentum",
    shouldEnter: (context) =>
      context.rsi14 >= 55 &&
      context.rsi14 <= 70 &&
      context.close > context.ema50 &&
      context.volumeRatio >= 1.2,
  },
  {
    id: "breakout",
    name: "Breakout",
    shouldEnter: (context) => {
      const prior = context.bars.slice(Math.max(0, context.index - 20), context.index);
      return prior.length === 20 && context.close > Math.max(...prior.map((bar) => bar.high));
    },
  },
  {
    id: "swing",
    name: "Swing",
    shouldEnter: (context) =>
      context.close > context.ema50 &&
      context.ema50 > context.ema200 &&
      context.rsi14 >= 50 &&
      context.rsi14 <= 68,
  },
  {
    id: "relative-strength",
    name: "Relative Strength",
    shouldEnter: (context) =>
      context.sma20 > 0 &&
      context.close / context.sma20 >= 1.05 &&
      context.rsi14 >= 55,
  },
  {
    id: "sector-rotation",
    name: "Sector Rotation",
    shouldEnter: (context) =>
      context.score >= 70 &&
      context.close > context.sma20,
  },
];

export function getStrategy(id: StrategyId) {
  const strategy = strategies.find((candidate) => candidate.id === id);
  if (!strategy) throw new Error(`Unknown strategy: ${id}`);
  return strategy;
}

export function getStrategies() {
  return strategies.map(({ id, name }) => ({ id, name }));
}

export function scoreContext(context: Omit<StrategyContext, "score">) {
  return calculateScore({
    symbol: "",
    close: context.close,
    ema50: context.ema50,
    ema200: context.ema200,
    sma20: context.sma20,
    rsi14: context.rsi14,
    avgVolume20: 0,
    volumeRatio: context.volumeRatio,
    high52: context.high52,
    score: 0,
  });
}
