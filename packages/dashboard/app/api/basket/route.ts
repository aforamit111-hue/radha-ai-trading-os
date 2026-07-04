import { NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  try {
    const result = Engine.getTodaysBasket();

    return NextResponse.json({
      success: true,
      generatedAt: new Date().toISOString(),
      totalStocks: result.basket.length,
      data: result.basket,
      invested: result.invested,
      strategy: result.strategy,
      allocation: result.allocation,
      riskDistribution: result.riskDistribution,
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to generate basket from the Scanner Engine.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
