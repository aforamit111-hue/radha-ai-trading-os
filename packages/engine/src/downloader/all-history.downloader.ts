import { readStocks } from "../utils/readStocks";
import { downloadHistory } from "./history.downloader";
import { historyExists } from "../database/history.repository";

export async function downloadAllHistory() {
  const symbols = await readStocks();

  console.log(`\nTotal Stocks: ${symbols.length}\n`);

  let success = 0;
  let failed = 0;

  for (let i = 0; i < symbols.length; i++) {
    const symbol = symbols[i];

    console.log(
      `[${i + 1}/${symbols.length}] ${symbol}`
    );

    try {

    if (historyExists(symbol)) {
        console.log(`${symbol} already downloaded`);
        success++;
        continue;
    }

    await downloadHistory(symbol);

    success++;

} catch (error) {
      console.log(`Failed : ${symbol}`);
      failed++;
    }
  }

  console.log("\n==========================");
  console.log(`Success : ${success}`);
  console.log(`Failed  : ${failed}`);
  console.log("==========================");
}