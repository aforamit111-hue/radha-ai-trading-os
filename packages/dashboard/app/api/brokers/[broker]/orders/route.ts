import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";
export const runtime = "nodejs";
export async function GET(_: NextRequest, context: { params: Promise<{ broker: string }> }) {
  try { return NextResponse.json({ success: true, data: await Engine.getBroker((await context.params).broker).orders() }); }
  catch (error) { return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "Broker error." }, { status: 400 }); }
}
export async function POST(request: NextRequest, context: { params: Promise<{ broker: string }> }) {
  try {
    const body = await request.json() as { action?: "preview" | "place"; symbol: string; side: "BUY" | "SELL"; quantity: number; price?: number };
    if (!body.symbol || !["BUY", "SELL"].includes(body.side) || !Number.isInteger(body.quantity) || body.quantity <= 0) throw new Error("Invalid order.");
    const broker = Engine.getBroker((await context.params).broker);
    const data = body.action === "preview" ? await broker.preview(body) : await broker.place(body);
    return NextResponse.json({ success: true, data });
  } catch (error) { return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "Order failed." }, { status: 400 }); }
}
