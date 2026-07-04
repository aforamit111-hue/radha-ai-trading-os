import { getAllIndicators } from "../database/indicator.repository";

export function getRankedStocks() {
  const stocks = getAllIndicators();

  return stocks.sort((a, b) => b.score - a.score);
}