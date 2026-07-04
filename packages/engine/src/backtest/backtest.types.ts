export type StrategyId =
  | "current-scanner"
  | "momentum"
  | "breakout"
  | "swing"
  | "relative-strength"
  | "sector-rotation";

export interface BacktestConfig {
  strategy: StrategyId;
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

export interface BacktestBar {
  index: number;
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StrategyContext {
  bars: BacktestBar[];
  index: number;
  close: number;
  ema50: number;
  ema200: number;
  sma20: number;
  rsi14: number;
  volumeRatio: number;
  high52: number;
  score: number;
}

export interface BacktestStrategy {
  id: StrategyId;
  name: string;
  shouldEnter(context: StrategyContext): boolean;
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
  exitReason: "stop-loss" | "target" | "trailing-stop" | "time-exit" | "end-of-data";
  fees: number;
}
