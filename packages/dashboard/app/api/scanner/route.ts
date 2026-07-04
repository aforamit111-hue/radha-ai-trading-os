import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function numberParam(request: NextRequest, name: string, fallback: number) {
  const value = Number(request.nextUrl.searchParams.get(name));
  return Number.isFinite(value) ? value : fallback;
}

export function GET(request: NextRequest) {
  try {
    const minimumRsi = numberParam(request, "rsi", 0);
    const minimumVolumeRatio = numberParam(request, "volumeRatio", 0);
    const minimumScore = numberParam(request, "score", 0);
    const aboveEma50 = request.nextUrl.searchParams.get("aboveEma50") === "true";
    const aboveEma200 = request.nextUrl.searchParams.get("aboveEma200") === "true";

    const data = Engine.scanMarket().filter(
      (stock) =>
        stock.rsi >= minimumRsi &&
        stock.volumeRatio >= minimumVolumeRatio &&
        stock.score >= minimumScore &&
        (!aboveEma50 || stock.price > stock.ema50) &&
        (!aboveEma200 || stock.price > stock.ema200),
    );

    return NextResponse.json({
      success: true,
      generatedAt: new Date().toISOString(),
      totalStocks: data.length,
      data,
      unavailableFilters: ["atr", "delivery", "marketCap"],
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to scan the engine dataset.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
