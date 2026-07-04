import fs from "fs";
import path from "path";

import { createSchema } from "./schema";
import { saveMasterStock } from "./master.repository";

function main() {

  console.clear();

  createSchema();

  const file = path.join(
    process.cwd(),
    "data",
    "nifty200.csv"
  );

  const csv = fs.readFileSync(file, "utf8");

  const rows = csv
    .split(/\r?\n/)
    .filter(r => r.trim() !== "");

  rows.shift();

  let imported = 0;

  for (const row of rows) {

    const cols = row.split(",");

    if (cols.length < 3)
      continue;

    saveMasterStock({

      company_name: cols[0].trim(),

      industry: cols[1].trim(),

      symbol: cols[2].trim(),

      series: "",

      isin: ""

    });

    imported++;

  }

  console.log("");

  console.log("===================================");

  console.log(`Imported ${imported} Stocks`);

  console.log("===================================");

}

main();