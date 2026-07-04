import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";
export const runtime = "nodejs";
export function GET(request: NextRequest) {
  const user = Engine.getSession(request.cookies.get("radha_session")?.value ?? "");
  return user ? NextResponse.json({ success: true, user }) : NextResponse.json({ success: false, message: "Unauthorized." }, { status: 401 });
}
