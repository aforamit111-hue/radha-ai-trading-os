import db from "./database";

const statement = db.prepare(`
SELECT close
FROM historical_data
WHERE symbol = ?
ORDER BY trade_date ASC
`);

export function getClosingPrices(symbol: string): number[] {
  const rows = statement.all(symbol) as { close: number }[];

  return rows.map((r) => Number(r.close));
}