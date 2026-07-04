import type { IndicatorModel } from "../models/indicator.model";

export function calculateScore(stock: IndicatorModel): number {

    let score = 0;

    // Trend
    if (stock.close > stock.ema50)
        score += 20;

    if (stock.close > stock.ema200)
        score += 20;

    if (stock.ema50 > stock.ema200)
        score += 15;

    // Momentum
    if (stock.rsi14 >= 55 && stock.rsi14 <= 70)
        score += 15;

    // Volume
    if (stock.volumeRatio >= 1.2)
        score += 15;

    // Near 52 Week High
    if (stock.close >= stock.high52 * 0.90)
        score += 10;

    // Short term trend
    if (stock.close > stock.sma20)
        score += 5;

    return score;
}