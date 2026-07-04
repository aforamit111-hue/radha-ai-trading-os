import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  try { return NextResponse.json({ success: true, data: Engine.getMarketIntelligence() }); }
  catch (error) { return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "AI intelligence failed." }, { status: 500 }); }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { type: "stock" | "portfolio" | "daily-report"; symbol?: string };
    const data = body.type === "stock"
      ? Engine.explainStock(String(body.symbol))
      : body.type === "portfolio"
        ? Engine.reviewPortfolio()
        : Engine.getDailyAiReport();
    return NextResponse.json({ success: true, data });
  } catch (error) {
    return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "AI request failed." }, { status: 400 });
  }
}
