export interface IndicatorModel {
  symbol: string;

  close: number;

  ema50: number;
  ema200: number;

  sma20: number;

  rsi14: number;

  avgVolume20: number;
  volumeRatio: number;

  high52: number;

  score: number;

  updatedAt?: string;
}