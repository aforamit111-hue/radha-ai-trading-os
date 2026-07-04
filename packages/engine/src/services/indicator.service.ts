import { EMA, RSI, SMA } from "technicalindicators";
import { getHistory } from "../database/stock.repository";
import { saveIndicator } from "../database/indicator.repository";
import type { IndicatorModel } from "../models/indicator.model";

export function processStock(symbol: string) {
  const history = getHistory(symbol);

  if (history.length < 250) {
    return false;
  }

  const closes = history.map((x) => x.close);
  const volumes = history.map((x) => x.volume);

  const close = closes.at(-1)!;

  const ema50 = EMA.calculate({
    values: closes,
    period: 50,
  }).at(-1)!;

  const ema200 = EMA.calculate({
    values: closes,
    period: 200,
  }).at(-1)!;

  const sma20 = SMA.calculate({
    values: closes,
    period: 20,
  }).at(-1)!;

  const rsi14 = RSI.calculate({
    values: closes,
    period: 14,
  }).at(-1)!;

  const avgVolume20 =
    volumes.slice(-20).reduce((a, b) => a + b, 0) / 20;

  const volumeRatio = volumes.at(-1)! / avgVolume20;

  const high52 = Math.max(...closes.slice(-252));

  const data: IndicatorModel = {
    symbol,
    close,
    ema50,
    ema200,
    sma20,
    rsi14,
    avgVolume20,
    volumeRatio,
    high52,
    score: 0,
  };

  saveIndicator(data);

  return true;
}