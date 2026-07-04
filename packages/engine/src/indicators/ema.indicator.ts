import { EMA } from "technicalindicators";

export function calculateEMA(
  values: number[],
  period: number
): number[] {
  return EMA.calculate({
    values,
    period,
  });
}