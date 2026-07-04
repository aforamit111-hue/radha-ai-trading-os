import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";
export const runtime = "nodejs";
export function GET(request: NextRequest) {
  const user = Engine.getSession(request.cookies.get("radha_session")?.value ?? "");
  if (user?.role !== "admin") return NextResponse.json({ success: false, message: "Forbidden." }, { status: 403 });
  return NextResponse.json({ success: true, users: Engine.listUsers() });
}
