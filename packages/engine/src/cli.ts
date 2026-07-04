import { Engine } from "./engine";
import { exportBasket } from "./basket/export.service";
import { exportBasketJson } from "./basket/json-export.service";

async function main() {
  const basket = Engine.generateBasket();

  await exportBasket(basket);
  exportBasketJson(basket);

  console.log(`Basket generated (${basket.length} stocks)`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
