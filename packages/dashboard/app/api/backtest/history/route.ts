import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET(request: NextRequest) {
  try {
    const requested = Number(request.nextUrl.searchParams.get("limit") ?? 20);
    const limit = Number.isFinite(requested) ? Math.min(100, Math.max(1, requested)) : 20;
    return NextResponse.json({ success: true, data: Engine.getBacktestHistory(limit) });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Unable to load backtest history." },
      { status: 500 },
    );
  }
}
