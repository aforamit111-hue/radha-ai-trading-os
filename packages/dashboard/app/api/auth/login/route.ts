import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";
import { checkRateLimit } from "@/lib/server/rate-limit";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  try {
    if (!checkRateLimit(`login:${request.headers.get("x-forwarded-for") ?? "local"}`, 10, 60_000).allowed) {
      return NextResponse.json({ success: false, message: "Too many attempts." }, { status: 429 });
    }
    const body = await request.json() as { email: string; password: string };
    const session = Engine.loginUser(body.email, body.password);
    const response = NextResponse.json({ success: true, user: session.user, expiresAt: session.expiresAt });
    response.cookies.set("radha_session", session.token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", expires: new Date(session.expiresAt), path: "/" });
    return response;
  } catch (error) { return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "Login failed." }, { status: 401 }); }
}
