import db from "../database/database";

export interface BacktestRunRecord {
  id: string;
  createdAt: string;
  strategy: string;
  config: unknown;
  result: unknown;
}

db.exec(`
  CREATE TABLE IF NOT EXISTS backtest_runs (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    strategy TEXT NOT NULL,
    config_json TEXT NOT NULL,
    result_json TEXT NOT NULL
  )
`);

export function saveBacktestRun(record: BacktestRunRecord) {
  db.prepare(`
    INSERT OR REPLACE INTO backtest_runs
      (id, created_at, strategy, config_json, result_json)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    record.id,
    record.createdAt,
    record.strategy,
    JSON.stringify(record.config),
    JSON.stringify(record.result),
  );
}

export function getBacktestHistory(limit = 20): BacktestRunRecord[] {
  const rows = db.prepare(`
    SELECT id, created_at, strategy, config_json, result_json
    FROM backtest_runs
    ORDER BY created_at DESC
    LIMIT ?
  `).all(limit) as Array<{
    id: string;
    created_at: string;
    strategy: string;
    config_json: string;
    result_json: string;
  }>;

  return rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    strategy: row.strategy,
    config: JSON.parse(row.config_json),
    result: JSON.parse(row.result_json),
  }));
}

export function getLatestBacktest(): BacktestRunRecord | null {
  return getBacktestHistory(1)[0] ?? null;
}
