import fs from "fs-extra";
import path from "path";

export async function writeCsv(data: any[]) {
  const outputDir = path.join(process.cwd(), "output");

  await fs.ensureDir(outputDir);

  const file = path.join(outputDir, "market-data.csv");

  let csv =
    "Symbol,Name,Price,Open,High,Low,PreviousClose,Volume,ChangePercent\n";

  for (const row of data) {
    csv += `${row.symbol},${row.name},${row.price},${row.open},${row.high},${row.low},${row.previousClose},${row.volume},${row.changePercent}\n`;
  }

  await fs.writeFile(file, csv);

  console.log("\nCSV Created:");
  console.log(file);
}