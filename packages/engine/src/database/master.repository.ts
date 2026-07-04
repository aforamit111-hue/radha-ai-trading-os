import db from "./database";

export interface MasterStock {
  symbol: string;
  company_name: string;
  industry: string;
  series: string;
  isin: string;
}

export function saveMasterStock(stock: MasterStock): void {

  db.prepare(`
    INSERT OR REPLACE INTO stocks_master
    (
      symbol,
      company_name,
      industry,
      series,
      isin
    )
    VALUES
    (
      @symbol,
      @company_name,
      @industry,
      @series,
      @isin
    )
  `).run(stock);

}

export function getMasterStocks(): MasterStock[] {

  return db.prepare(`
    SELECT *
    FROM stocks_master
    ORDER BY symbol
  `).all() as MasterStock[];

}

export function getMasterStock(symbol: string): MasterStock | undefined {

  return db.prepare(`
    SELECT *
    FROM stocks_master
    WHERE symbol=?
  `).get(symbol) as MasterStock | undefined;

}