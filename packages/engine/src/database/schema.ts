import db from "./database";

export function createSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS historical_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,

      symbol TEXT NOT NULL,
      trade_date TEXT NOT NULL,

      open REAL,
      high REAL,
      low REAL,
      close REAL,

      volume INTEGER,

      UNIQUE(symbol, trade_date)
    );

    CREATE TABLE IF NOT EXISTS stock_indicators (
      symbol TEXT PRIMARY KEY,

      close REAL,

      ema50 REAL,
      ema200 REAL,

      sma20 REAL,

      rsi14 REAL,

      avg_volume20 REAL,

      volume_ratio REAL,

      high52 REAL,

      score INTEGER,

      updated_at TEXT
    );

    CREATE TABLE IF NOT EXISTS stocks_master (
      symbol TEXT PRIMARY KEY,

      company_name TEXT NOT NULL,

      industry TEXT NOT NULL,

      series TEXT,

      isin TEXT
    );
  `);

  console.log("Database Ready");
}