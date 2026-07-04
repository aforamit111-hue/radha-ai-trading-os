import { randomUUID } from "crypto";
import type { BrokerAdapter, BrokerOrder, BrokerOrderInput } from "./broker.types";

const paperOrders = new Map<string, BrokerOrder>();
const create = (input: BrokerOrderInput, status: BrokerOrder["status"]): BrokerOrder => ({
  id: randomUUID(), ...input, status, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
});

export const paperBroker: BrokerAdapter = {
  name: "paper",
  isConfigured: () => true,
  async preview(input) { return create(input, "PREVIEW"); },
  async place(input) { const order = create(input, "FILLED"); paperOrders.set(order.id, order); return order; },
  async modify(id, input) { const order = paperOrders.get(id); if (!order) throw new Error("Order not found."); const next = { ...order, ...input, updatedAt: new Date().toISOString() }; paperOrders.set(id, next); return next; },
  async cancel(id) { const order = paperOrders.get(id); if (!order) throw new Error("Order not found."); const next = { ...order, status: "CANCELLED" as const, updatedAt: new Date().toISOString() }; paperOrders.set(id, next); return next; },
  async orders() { return [...paperOrders.values()]; },
  async holdings() { return []; },
  async positions() { return []; },
};

const credentials: Record<string, string[]> = {
  zerodha: ["ZERODHA_API_KEY", "ZERODHA_ACCESS_TOKEN"],
  dhan: ["DHAN_CLIENT_ID", "DHAN_ACCESS_TOKEN"],
  angelone: ["ANGELONE_API_KEY", "ANGELONE_CLIENT_CODE", "ANGELONE_TOKEN"],
  upstox: ["UPSTOX_ACCESS_TOKEN"],
};

export function getBrokerStatus() {
  return Object.entries(credentials).map(([name, keys]) => ({
    name, configured: keys.every((key) => Boolean(process.env[key])), requiredEnvironment: keys,
  }));
}

export function getBroker(name = "paper") {
  if (name === "paper") return paperBroker;
  const status = getBrokerStatus().find((item) => item.name === name);
  if (!status) throw new Error(`Unsupported broker: ${name}`);
  if (!status.configured) throw new Error(`${name} credentials are not configured.`);
  throw new Error(`${name} adapter requires broker approval and production API access.`);
}
