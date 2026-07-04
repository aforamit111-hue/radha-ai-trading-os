import YahooFinance from "yahoo-finance2";

const yahooFinance = new YahooFinance({
  suppressNotices: ["yahooSurvey"],
});

export async function getStockPrice(symbol: string) {
  const quote = await yahooFinance.quote(symbol);

  return {
    symbol: quote.symbol,
    name: quote.shortName,
    price: quote.regularMarketPrice,
    open: quote.regularMarketOpen,
    high: quote.regularMarketDayHigh,
    low: quote.regularMarketDayLow,
    previousClose: quote.regularMarketPreviousClose,
    volume: quote.regularMarketVolume,
    change: quote.regularMarketChange,
    changePercent: quote.regularMarketChangePercent,
    currency: quote.currency,
    exchange: quote.fullExchangeName,
  };
}

export async function getHistoricalData(symbol: string) {
  const period2 = new Date();

  const period1 = new Date();
  period1.setDate(period1.getDate() - 1500);

  const result = await yahooFinance.chart(symbol, {
    period1,
    period2,
    interval: "1d",
  });

  return result.quotes;
}