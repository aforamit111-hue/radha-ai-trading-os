import fs from "fs";
import path from "path";
import type { BasketStock } from "./basket.service";

export function exportBasketJson(basket: BasketStock[]) {

  // MoneyMagnet/
  const rootPath = path.resolve(process.cwd(), "..", "..");

  // MoneyMagnet/dashboard
  const dashboardDir = path.join(rootPath, "dashboard");

  // Create dashboard folder if missing
  if (!fs.existsSync(dashboardDir)) {
    fs.mkdirSync(dashboardDir, { recursive: true });
  }

  const filePath = path.join(
    dashboardDir,
    "basket.json"
  );

  fs.writeFileSync(
    filePath,
    JSON.stringify(basket, null, 2),
    "utf8"
  );

  console.log("");
  console.log("======================================");
  console.log("Basket JSON Export Complete");
  console.log(filePath);
  console.log("======================================");
}