import { NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export function GET() {
  try {
    return NextResponse.json({ success: true, ...Engine.getPerformance() });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: error instanceof Error ? error.message : "Unable to load performance." },
      { status: 500 },
    );
  }
}
