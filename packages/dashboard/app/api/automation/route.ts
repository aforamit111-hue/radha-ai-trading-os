import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    success: true,
    generatedAt: new Date().toISOString(),
    available: false,
    rules: [],
    alerts: [],
    message: "Automation repository is not implemented.",
  });
}
