import { NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";
export const runtime = "nodejs";
export function GET() { return NextResponse.json({ success: true, plans: Engine.getPlans(), payments: Engine.getPaymentStatus() }); }
