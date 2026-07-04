import { NextRequest, NextResponse } from "next/server";
import { Engine } from "@/lib/server/engine";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  try {
    const format = request.nextUrl.searchParams.get("format");
    if (format === "csv") {
      return new NextResponse(Engine.exportPortfolioCsv(), {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="radha-portfolio.csv"',
        },
      });
    }
    if (format === "xlsx") {
      return new NextResponse(new Uint8Array(await Engine.exportPortfolioExcel()), {
        headers: {
          "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          "Content-Disposition": 'attachment; filename="radha-portfolio.xlsx"',
        },
      });
    }
    if (format === "pdf") {
      return new NextResponse(new Uint8Array(await Engine.exportPortfolioPdf()), {
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="radha-portfolio.pdf"',
        },
      });
    }
    return NextResponse.json({ success: true, ...Engine.getPortfolio() });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Unable to load portfolio.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
