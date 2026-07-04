import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json(
    { success: false, message: "Live index market feed is not connected." },
    { status: 501 },
  );
}
