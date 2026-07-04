import { NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";
export const runtime = "nodejs";
export function GET() { return NextResponse.json({ success: true, brokers: [{ name: "paper", configured: true }, ...Engine.getBrokerStatus()] }); }
