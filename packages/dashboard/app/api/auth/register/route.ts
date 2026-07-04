import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";
import { checkRateLimit } from "@/lib/server/rate-limit";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    if (!checkRateLimit(`register:${request.headers.get("x-forwarded-for") ?? "local"}`, 5, 60_000).allowed) {
      return NextResponse.json({ success: false, message: "Too many attempts." }, { status: 429 });
    }
    return NextResponse.json({ success: true, user: Engine.registerUser(await request.json()) }, { status: 201 });
  }
  catch (error) { return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "Registration failed." }, { status: 400 }); }
}
