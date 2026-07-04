import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";
import type { BacktestConfig } from "../../../../../engine/src/backtest/backtest.types";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  try {
    const config = await request.json() as Partial<BacktestConfig>;
    return NextResponse.json({ success: true, data: Engine.runBacktest(config) });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Unable to run backtest." },
      { status: 400 },
    );
  }
}
