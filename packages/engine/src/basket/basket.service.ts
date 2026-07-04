import { getRankedStocks } from "../ranking/ranking.service";
import { getMasterStock } from "../database/master.repository";

export const BasketStrategy = {
  ownCapital: 50000,
  useMTF: true,
  leverage: 3,
  basketSize: 10,
  cashBufferPercent: 5,
  minimumScore: 70,
  maxIndustryStocks: 2,
};

export interface BasketStock {
  rank: number;
  symbol: string;
  company: string;
  industry: string;
  score: number;
  price: number;
  weight: number;
  allocation: number;
  quantity: number;
  invested: number;
  cashLeft: number;
}

function getWeight(score: number): number {
  if (score >= 90) return 1.40;
  if (score >= 85) return 1.25;
  if (score >= 80) return 1.15;
  if (score >= 75) return 1.00;
  return 0.85;
}

export function generateBasket(): BasketStock[] {

  const buyingPower = BasketStrategy.useMTF
    ? BasketStrategy.ownCapital * BasketStrategy.leverage
    : BasketStrategy.ownCapital;

  const usableCapital =
    buyingPower * (1 - BasketStrategy.cashBufferPercent / 100);

  const ranked = getRankedStocks()
    .filter(stock => stock.score >= BasketStrategy.minimumScore);

  const industryCounter = new Map<string, number>();

  const candidates: {
    stock: any;
    master: any;
  }[] = [];

  // Select candidates with industry diversification
  for (const stock of ranked) {

    const lookupSymbol = stock.symbol.replace(".NS", "");

    const master = getMasterStock(lookupSymbol);

    if (!master)
      continue;

    const count =
      industryCounter.get(master.industry) ?? 0;

    if (count >= BasketStrategy.maxIndustryStocks)
      continue;

    candidates.push({
      stock,
      master
    });

    industryCounter.set(
      master.industry,
      count + 1
    );

    // keep more than required because
    // expensive stocks may be skipped later
    if (candidates.length >= 30)
      break;

  }

  const totalWeight = candidates.reduce(
    (sum, x) => sum + getWeight(x.stock.score),
    0
  );

  const basket: BasketStock[] = [];

  let rank = 1;

  for (const item of candidates) {

    if (basket.length >= BasketStrategy.basketSize)
      break;

    const weight = getWeight(item.stock.score);

    const allocation =
      usableCapital * (weight / totalWeight);

    const quantity =
      Math.floor(allocation / item.stock.close);

    // Skip if cannot buy even one share
    if (quantity <= 0)
      continue;

    const invested =
      quantity * item.stock.close;

    basket.push({

      rank,

      symbol: item.stock.symbol,

      company: item.master.company_name,

      industry: item.master.industry,

      score: item.stock.score,

      price: item.stock.close,

      weight,

      allocation,

      quantity,

      invested,

      cashLeft: allocation - invested

    });

    rank++;

  }

  return basket;

}
