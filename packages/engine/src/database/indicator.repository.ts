import db from "./database";
import type { IndicatorModel } from "../models/indicator.model";

const insertStatement = db.prepare(`
INSERT OR REPLACE INTO stock_indicators
(
symbol,
close,
ema50,
ema200,
sma20,
rsi14,
avg_volume20,
volume_ratio,
high52,
score,
updated_at
)
VALUES
(
@symbol,
@close,
@ema50,
@ema200,
@sma20,
@rsi14,
@avgVolume20,
@volumeRatio,
@high52,
@score,
datetime('now')
)
`);

const getAllStatement = db.prepare(`
SELECT
  symbol,
  close,
  ema50,
  ema200,
  sma20,
  rsi14,
  avg_volume20 AS avgVolume20,
  volume_ratio AS volumeRatio,
  high52,
  score,
  updated_at AS updatedAt
FROM stock_indicators
ORDER BY score DESC
`);

const updateStatement = db.prepare(`
UPDATE stock_indicators
SET score = ?
WHERE symbol = ?
`);

export function saveIndicator(data: IndicatorModel) {
  insertStatement.run(data);
}

export function getAllIndicators(): IndicatorModel[] {
  return getAllStatement.all() as IndicatorModel[];
}

export function updateScore(symbol: string, score: number) {
  updateStatement.run(score, symbol);
}
