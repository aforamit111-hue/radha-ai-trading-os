import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";
import type { NotificationChannel } from "../../../../engine/src/notifications/notification.service";
export const runtime = "nodejs";
export function GET() { return NextResponse.json({ success: true, providers: Engine.getNotificationStatus() }); }
export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as { channel: NotificationChannel; message: string };
    return NextResponse.json({ success: true, data: await Engine.sendNotification(body.channel, body.message) });
  } catch (error) { return NextResponse.json({ success: false, message: error instanceof Error ? error.message : "Notification failed." }, { status: 400 }); }
}
