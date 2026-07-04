import fs from "fs-extra";
import path from "path";

export async function writeHistoryCsv(
  symbol: string,
  rows: any[]
) {
  const folder = path.join(
    process.cwd(),
    "output",
    "history"
  );

  await fs.ensureDir(folder);

  const file = path.join(folder, `${symbol}.csv`);

  let csv = "Date,Open,High,Low,Close,Volume\n";

  for (const row of rows) {
    csv += `${row.date},${row.open},${row.high},${row.low},${row.close},${row.volume}\n`;
  }

  await fs.writeFile(file, csv);

  console.log(`History Saved : ${symbol}.csv`);
}