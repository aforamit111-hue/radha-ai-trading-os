import ExcelJS from "exceljs";
import fs from "fs";
import path from "path";

import { BasketStock } from "./basket.service";

export async function exportBasket(
  basket: BasketStock[]
) {

  const workbook = new ExcelJS.Workbook();

  workbook.creator = "Money Magnet";
  workbook.created = new Date();

  /*
   * ===========================
   * Summary Sheet
   * ===========================
   */

  const summary = workbook.addWorksheet("Summary");

  const invested = basket.reduce(
    (sum, x) => sum + x.invested,
    0
  );

  summary.columns = [
    { header: "Field", key: "field", width: 30 },
    { header: "Value", key: "value", width: 25 }
  ];

  summary.addRow({
    field: "Own Capital",
    value: 50000
  });

  summary.addRow({
    field: "Leverage",
    value: "3x"
  });

  summary.addRow({
    field: "Buying Power",
    value: 150000
  });

  summary.addRow({
    field: "Invested",
    value: invested
  });

  summary.addRow({
    field: "Cash Remaining",
    value: 150000 - invested
  });

  /*
   * ===========================
   * Basket Sheet
   * ===========================
   */

  const sheet = workbook.addWorksheet("Basket");

  sheet.columns = [

    { header: "Rank", key: "rank", width: 8 },

    { header: "Symbol", key: "symbol", width: 18 },

    { header: "Company", key: "company", width: 35 },

    { header: "Industry", key: "industry", width: 25 },

    { header: "Score", key: "score", width: 10 },

    { header: "Weight", key: "weight", width: 10 },

    { header: "Price", key: "price", width: 15 },

    { header: "Allocation", key: "allocation", width: 18 },

    { header: "Quantity", key: "quantity", width: 12 },

    { header: "Invested", key: "invested", width: 18 }

  ];

  basket.forEach(stock => {

    sheet.addRow({

      rank: stock.rank,

      symbol: stock.symbol,

      company: stock.company,

      industry: stock.industry,

      score: stock.score,

      weight: stock.weight,

      price: stock.price,

      allocation: stock.allocation,

      quantity: stock.quantity,

      invested: stock.invested

    });

  });

  /*
   * ===========================
   * Save File
   * ===========================
   */

  const outputDir = path.join(
    process.cwd(),
    "output"
  );

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir);
  }

  const file = path.join(
    outputDir,
    "MoneyMagnet_Portfolio.xlsx"
  );

  await workbook.xlsx.writeFile(file);

  console.log("");
  console.log("======================================");
  console.log("Excel Export Complete");
  console.log(file);
  console.log("======================================");
}