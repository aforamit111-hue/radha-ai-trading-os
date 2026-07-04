import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    success: true,
    generatedAt: new Date().toISOString(),
    available: false,
    trades: [],
    stats: null,
    message: "Trade journal repository is not implemented.",
  });
}
