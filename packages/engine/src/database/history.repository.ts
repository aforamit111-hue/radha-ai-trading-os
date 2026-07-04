import db from "./database";

const insert = db.prepare(`
INSERT OR REPLACE INTO historical_data
(
    symbol,
    trade_date,
    open,
    high,
    low,
    close,
    volume
)
VALUES
(
    @symbol,
    @trade_date,
    @open,
    @high,
    @low,
    @close,
    @volume
)
`);

export function saveHistory(symbol: string, rows: any[]) {
  const transaction = db.transaction(() => {
    for (const row of rows) {
      insert.run({
        symbol,
        trade_date: String(row.date).substring(0, 10),
        open: row.open,
        high: row.high,
        low: row.low,
        close: row.close,
        volume: row.volume,
      });
    }
  });

  transaction();

  console.log(`${symbol} : ${rows.length} rows saved`);
}
const countStatement = db.prepare(`
SELECT COUNT(*) AS total
FROM historical_data
WHERE symbol = ?
`);

export function historyExists(symbol: string): boolean {
  const result = countStatement.get(symbol) as { total: number };

  return result.total > 0;
}