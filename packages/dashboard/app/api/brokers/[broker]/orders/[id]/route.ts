import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";
export const runtime = "nodejs";
export async function PATCH(request: NextRequest, context: { params: Promise<{ broker: string; id: string }> }) {
  try { const p = await context.params; return NextResponse.json({ success: true, data: await Engine.getBroker(p.broker).modify(p.id, await request.json()) }); }
  catch (error) { return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "Modify failed." }, { status: 400 }); }
}
export async function DELETE(_: NextRequest, context: { params: Promise<{ broker: string; id: string }> }) {
  try { const p = await context.params; return NextResponse.json({ success: true, data: await Engine.getBroker(p.broker).cancel(p.id) }); }
  catch (error) { return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "Cancel failed." }, { status: 400 }); }
}
