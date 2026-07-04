import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";
export const runtime = "nodejs";
export function POST(request: NextRequest) {
  const token = request.cookies.get("radha_session")?.value; if (token) Engine.logout(token);
  const response = NextResponse.json({ success: true }); response.cookies.delete("radha_session"); return response;
}
