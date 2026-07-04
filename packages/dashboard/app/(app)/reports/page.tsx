import { FileText, Download, Calendar, FileSpreadsheet, FileBarChart, Clock } from 'lucide-react'
import { Card, CardHeader, PageHeader, Badge, Btn } from '@/components/kit'

const reports = [
  { name: 'Monthly Performance Report', period: 'June 2026', type: 'Performance', size: '2.4 MB', date: '01 Jul 2026', status: 'Ready' },
  { name: 'Quarterly P&L Statement', period: 'Q1 FY26', type: 'Financial', size: '1.8 MB', date: '01 Jul 2026', status: 'Ready' },
  { name: 'Tax Report (Capital Gains)', period: 'FY 2025-26', type: 'Tax', size: '3.1 MB', date: '30 Jun 2026', status: 'Ready' },
  { name: 'Trade Log Export', period: 'YTD 2026', type: 'Trades', size: '5.6 MB', date: '30 Jun 2026', status: 'Ready' },
  { name: 'Risk & Exposure Report', period: 'June 2026', type: 'Risk', size: '1.2 MB', date: '28 Jun 2026', status: 'Ready' },
  { name: 'Strategy Backtest Digest', period: 'H1 2026', type: 'Research', size: '4.3 MB', date: '25 Jun 2026', status: 'Ready' },
]

const templates = [
  { name: 'Performance Report', desc: 'Returns, equity curve, benchmark comparison', icon: FileBarChart },
  { name: 'Tax Statement', desc: 'STCG / LTCG capital gains summary', icon: FileText },
  { name: 'Trade Log (Excel)', desc: 'Full transaction history with metrics', icon: FileSpreadsheet },
]

export default function ReportsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports"
        description="Generate, schedule and download institutional-grade performance, tax and compliance reports."
        actions={<Btn><FileText className="size-4" /> Generate Report</Btn>}
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {templates.map((t) => {
          const Icon = t.icon
          return (
            <Card key={t.name} className="p-5 transition-colors hover:border-primary/40">
              <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon className="size-5" /></span>
              <p className="mt-3 text-sm font-semibold text-foreground">{t.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{t.desc}</p>
              <Btn variant="secondary" className="mt-4 h-8 w-full">Generate</Btn>
            </Card>
          )
        })}
      </div>

      <Card>
        <CardHeader title="Generated Reports" subtitle="Recent exports" icon={<FileText className="size-4" />} action={<Badge tone="muted"><Clock className="size-3" /> Auto-generated monthly</Badge>} />
        <div className="mt-3 overflow-x-auto px-2 pb-3">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                {['Report', 'Type', 'Period', 'Generated', 'Size', 'Status', ''].map((h) => (
                  <th key={h} className="px-3 py-2 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reports.map((r) => (
                <tr key={r.name} className="border-t border-border/60 hover:bg-secondary/40">
                  <td className="px-3 py-3 font-medium text-foreground whitespace-nowrap">{r.name}</td>
                  <td className="px-3 py-3"><Badge tone="neutral">{r.type}</Badge></td>
                  <td className="px-3 py-3 text-muted-foreground whitespace-nowrap">{r.period}</td>
                  <td className="px-3 py-3 text-muted-foreground whitespace-nowrap"><span className="inline-flex items-center gap-1.5"><Calendar className="size-3.5" />{r.date}</span></td>
                  <td className="px-3 py-3 tabular-nums text-muted-foreground">{r.size}</td>
                  <td className="px-3 py-3"><Badge tone="success">{r.status}</Badge></td>
                  <td className="px-3 py-3"><Btn variant="secondary" className="h-7 px-3 text-xs"><Download className="size-3.5" /> Download</Btn></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}
