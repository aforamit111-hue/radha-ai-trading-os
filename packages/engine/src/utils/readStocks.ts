import fs from "fs-extra";
import path from "path";

export async function readStocks(): Promise<string[]> {
  const filePath = path.join(process.cwd(), "data", "nifty200.csv");

  const content = await fs.readFile(filePath, "utf8");

  const lines = content.split("\n").slice(1);

  const stocks = lines
    .map((line) => {
      const cols = line.split(",");
      return cols[2]?.trim() + ".NS";
    })
    .filter(Boolean);

  return stocks;
}