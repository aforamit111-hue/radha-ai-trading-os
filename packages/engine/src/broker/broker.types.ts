export type OrderSide = "BUY" | "SELL";
export type OrderStatus = "PREVIEW" | "OPEN" | "FILLED" | "CANCELLED" | "REJECTED";
export interface BrokerOrderInput { symbol: string; side: OrderSide; quantity: number; price?: number; }
export interface BrokerOrder extends BrokerOrderInput { id: string; status: OrderStatus; createdAt: string; updatedAt: string; }
export interface BrokerAdapter {
  readonly name: string;
  isConfigured(): boolean;
  preview(input: BrokerOrderInput): Promise<BrokerOrder>;
  place(input: BrokerOrderInput): Promise<BrokerOrder>;
  modify(id: string, input: Partial<BrokerOrderInput>): Promise<BrokerOrder>;
  cancel(id: string): Promise<BrokerOrder>;
  orders(): Promise<BrokerOrder[]>;
  holdings(): Promise<unknown[]>;
  positions(): Promise<unknown[]>;
}
