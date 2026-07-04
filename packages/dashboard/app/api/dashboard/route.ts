import { NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  try {
    return NextResponse.json({
      success: true,
      ...Engine.getDashboard(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to build dashboard data from the Scanner Engine.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
