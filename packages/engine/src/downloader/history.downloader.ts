import { getHistoricalData } from "../market/providers/yahoo.provider";
import { saveHistory } from "../database/history.repository";

export async function downloadHistory(symbol: string) {
  console.log(`Downloading ${symbol}...`);

  const history = await getHistoricalData(symbol);

  saveHistory(symbol, history);

  console.log(`${symbol} completed`);
}