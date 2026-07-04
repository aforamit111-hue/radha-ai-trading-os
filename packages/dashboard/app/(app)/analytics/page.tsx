'use client'

import { useEffect, useState } from 'react'
import { BarChart3, TrendingUp, Calendar, ShieldAlert, Layers, Sparkles, Download } from 'lucide-react'
import { Card, CardHeader, PageHeader, Badge, Btn, Meter } from '@/components/kit'
import { EquityCurve, ReturnBars, GroupedBars } from '@/components/charts'
import { getDashboard, type DashboardResponse } from '@/lib/api'

export default function AnalyticsPage() {
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null)

  useEffect(() => {
    getDashboard().then(setDashboard).catch(() => setDashboard(null))
  }, [])

  const equityCurve: Array<{ month: string; strategy: number; benchmark: number }> = []
  const monthlyReturns: Array<{ month: string; ret: number }> = []
  const yearlyReturns: Array<{ year: string; strategy: number; benchmark: number }> = []
  const sectors = dashboard?.sectors ?? []
  const riskDistribution = dashboard?.riskDistribution ?? []
  const riskStats = [
    { label: 'Portfolio Beta', value: 'N/A', tone: 'neutral' },
    { label: 'Volatility (ann.)', value: 'N/A', tone: 'neutral' },
    { label: 'Value at Risk (95%)', value: 'N/A', tone: 'danger' },
    { label: 'Max Drawdown', value: 'N/A', tone: 'danger' },
  ]
  const recommendations: Array<{ t: string; d: string; tone: 'warning' | 'primary' | 'success' }> = []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        description="Deep performance, risk and attribution analytics across your entire trading history."
        actions={<Btn variant="outline"><Download className="size-4" /> Export Report</Btn>}
      />

      <Card>
        <CardHeader title="Portfolio Growth" subtitle="Cumulative equity vs benchmark · 60 months" icon={<TrendingUp className="size-4" />} />
        <div className="p-5 pt-2"><EquityCurve data={equityCurve} height={320} /></div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Monthly Returns" subtitle="Current year (%)" icon={<Calendar className="size-4" />} />
          <div className="p-5 pt-2"><ReturnBars data={monthlyReturns} height={260} /></div>
        </Card>
        <Card>
          <CardHeader title="Yearly Returns" subtitle="Strategy vs benchmark (%)" icon={<BarChart3 className="size-4" />} />
          <div className="p-5 pt-2"><GroupedBars data={yearlyReturns} height={260} /></div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Risk Analysis" subtitle="Portfolio-level metrics" icon={<ShieldAlert className="size-4" />} />
          <div className="grid grid-cols-2 gap-3 p-5 pt-4">
            {riskStats.map((r) => (
              <div key={r.label} className="rounded-xl border border-border/70 bg-background/40 p-3">
                <p className="text-xs text-muted-foreground">{r.label}</p>
                <p className={`mt-1 text-lg font-semibold tabular-nums ${r.tone === 'danger' ? 'text-danger' : 'text-foreground'}`}>{r.value}</p>
              </div>
            ))}
            <div className="col-span-2">
              <p className="mb-2 text-xs text-muted-foreground">Risk distribution</p>
              {riskDistribution.map((r) => (
                <div key={r.name} className="mb-2">
                  <div className="flex justify-between text-xs"><span className="text-foreground">{r.name}</span><span className="tabular-nums text-muted-foreground">{r.value}%</span></div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full" style={{ width: `${r.value}%`, background: r.fill }} /></div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Sector Performance" subtitle="Relative strength" icon={<Layers className="size-4" />} />
          <div className="space-y-3 p-5 pt-4">
            {sectors.slice(0, 6).map((s) => (
              <div key={s.name}>
                <div className="flex items-center justify-between text-xs">
                  <span className="truncate text-foreground">{s.name}</span>
                  <span className="tabular-nums text-muted-foreground">{s.rs}</span>
                </div>
                <Meter value={s.rs} tone={s.rs > 75 ? 'success' : s.rs > 60 ? 'warning' : 'danger'} className="mt-1.5" />
              </div>
            ))}
          </div>
        </Card>

        <Card className="border-primary/30 bg-primary/5">
          <CardHeader title="AI Recommendations" icon={<Sparkles className="size-4" />} />
          <div className="space-y-3 p-5 pt-4">
            {recommendations.map((r) => (
              <div key={r.t} className="rounded-xl border border-border/60 bg-background/40 p-3">
                <div className="flex items-center gap-2">
                  <Badge tone={r.tone}>{r.tone === 'success' ? 'Positive' : r.tone === 'warning' ? 'Action' : 'Idea'}</Badge>
                  <p className="text-sm font-medium text-foreground">{r.t}</p>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{r.d}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
