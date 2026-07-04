import ExcelJS from "exceljs";
import { getPortfolio } from "./portfolio.service";

export function exportPortfolioCsv() {
  const portfolio = getPortfolio();
  const headers = [
    "Symbol",
    "Company",
    "Sector",
    "Quantity",
    "Average Buy Price",
    "Current Price",
    "Current Value",
    "Daily P&L",
    "Overall P&L",
    "Return %",
  ];
  const rows = portfolio.holdings.map((holding) => [
    holding.symbol,
    holding.company,
    holding.sector,
    holding.qty,
    holding.avg,
    holding.ltp,
    holding.currentValue,
    holding.dailyPnl,
    holding.overallPnl,
    holding.pnlPct,
  ]);
  return [headers, ...rows]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
}

function csvCell(value: string | number) {
  const text = String(value);
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

export async function exportPortfolioExcel() {
  const portfolio = getPortfolio();
  const workbook = new ExcelJS.Workbook();
  const holdings = workbook.addWorksheet("Holdings");
  holdings.columns = [
    { header: "Symbol", key: "symbol", width: 18 },
    { header: "Company", key: "company", width: 32 },
    { header: "Sector", key: "sector", width: 28 },
    { header: "Quantity", key: "qty", width: 12 },
    { header: "Average Buy Price", key: "avg", width: 18 },
    { header: "Current Price", key: "ltp", width: 16 },
    { header: "Current Value", key: "currentValue", width: 18 },
    { header: "Daily P&L", key: "dailyPnl", width: 16 },
    { header: "Overall P&L", key: "overallPnl", width: 16 },
    { header: "Return %", key: "pnlPct", width: 12 },
  ];
  holdings.addRows(portfolio.holdings);
  holdings.getRow(1).font = { bold: true };

  const summary = workbook.addWorksheet("Summary");
  summary.columns = [
    { header: "Metric", key: "metric", width: 28 },
    { header: "Value", key: "value", width: 20 },
  ];
  summary.addRows(
    Object.entries(portfolio.metrics).map(([metric, value]) => ({
      metric,
      value: value ?? "N/A",
    })),
  );
  summary.getRow(1).font = { bold: true };

  return Buffer.from(await workbook.xlsx.writeBuffer());
}

export function exportPortfolioPdf() {
  const portfolio = getPortfolio();
  const lines = [
    "Radha Portfolio Report",
    `Generated: ${portfolio.generatedAt}`,
    `Portfolio Value: INR ${portfolio.metrics.portfolioValue.toFixed(2)}`,
    `Daily P&L: INR ${portfolio.metrics.dailyPnl.toFixed(2)}`,
    `Overall P&L: INR ${portfolio.metrics.overallPnl.toFixed(2)}`,
    `Return: ${portfolio.metrics.returnPct.toFixed(2)}%`,
    "",
    "Holdings",
    ...portfolio.holdings.map(
      (holding) =>
        `${holding.symbol} | Qty ${holding.qty} | INR ${holding.currentValue.toFixed(2)} | ${holding.pnlPct.toFixed(2)}%`,
    ),
  ];
  return createSimplePdf(lines);
}

function createSimplePdf(lines: string[]) {
  const escape = (value: string) =>
    value.replaceAll("\\", "\\\\").replaceAll("(", "\\(").replaceAll(")", "\\)");
  const content = [
    "BT",
    "/F1 11 Tf",
    "40 800 Td",
    ...lines.flatMap((line, index) => [
      index === 0 ? "/F1 16 Tf" : index === 1 ? "/F1 10 Tf" : "",
      index === 1 ? "0 -24 Td" : index > 1 ? "0 -16 Td" : "",
      `(${escape(line)}) Tj`,
    ]).filter(Boolean),
    "ET",
  ].join("\n");

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${Buffer.byteLength(content)} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];

  let output = "%PDF-1.4\n";
  const offsets = [0];
  objects.forEach((object, index) => {
    offsets.push(Buffer.byteLength(output));
    output += `${index + 1} 0 obj\n${object}\nendobj\n`;
  });
  const xrefOffset = Buffer.byteLength(output);
  output += `xref\n0 ${objects.length + 1}\n`;
  output += "0000000000 65535 f \n";
  output += offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  output += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(output, "binary");
}
