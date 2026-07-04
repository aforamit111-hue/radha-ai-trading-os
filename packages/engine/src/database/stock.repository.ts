import db from "./database";

export interface HistoryRow {
  id: number;
  trade_date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

const historyStatement = db.prepare(`
SELECT
    id,
    trade_date,
    open,
    high,
    low,
    close,
    volume
FROM historical_data
WHERE symbol = ?
ORDER BY id ASC
`);

const symbolStatement = db.prepare(`
SELECT DISTINCT symbol
FROM historical_data
ORDER BY symbol
`);

export function getHistory(symbol: string): HistoryRow[] {
  return historyStatement.all(symbol) as HistoryRow[];
}

export function getAllSymbols(): string[] {
  const rows = symbolStatement.all() as { symbol: string }[];

  return rows.map((r) => r.symbol);
}
