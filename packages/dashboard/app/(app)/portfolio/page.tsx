'use client'

import { useEffect, useState } from 'react'
import { Wallet, TrendingUp, IndianRupee, ShieldCheck, PieChart as PieIcon, Layers, Sparkles } from 'lucide-react'
import { Card, CardHeader, PageHeader, Badge, Btn, Delta } from '@/components/kit'
import { Donut } from '@/components/charts'
import { getPortfolio, type PortfolioResponse } from '@/lib/api'
import { inr } from '@/lib/format'

export default function PortfolioPage() {
  const [portfolio, setPortfolio] = useState<PortfolioResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    void getPortfolio()
      .then(setPortfolio)
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Unable to load portfolio.'))
      .finally(() => setLoading(false))
  }, [])

  const portfolioHoldings = portfolio?.holdings ?? []
  const allocationData = portfolio?.analytics.sectorAllocation ?? []
  const metrics = portfolio?.metrics
  const kpis = [
    { label: 'Portfolio Value', value: metrics ? inr(metrics.portfolioValue, { compact: true }) : '—', delta: metrics?.todayChange, icon: Wallet, accent: 'text-foreground' },
    { label: "Today's P&L", value: metrics ? inr(metrics.dailyPnl) : '—', delta: metrics?.todayChange, icon: IndianRupee, accent: metrics && metrics.dailyPnl >= 0 ? 'text-success' : 'text-danger' },
    { label: 'Overall Return', value: metrics ? `${metrics.returnPct >= 0 ? '+' : ''}${metrics.returnPct}%` : '—', delta: metrics?.returnPct, icon: TrendingUp, accent: metrics && metrics.returnPct >= 0 ? 'text-success' : 'text-danger' },
    { label: 'Available Margin', value: metrics ? inr(metrics.cashAvailable, { compact: true }) : '—', delta: undefined, icon: IndianRupee, accent: 'text-foreground' },
    { label: 'Risk Score', value: metrics ? `${metrics.riskScore} / 100` : '—', delta: undefined, icon: ShieldCheck, accent: 'text-warning' },
  ]
  const suggestions: string[] = []
  return (
    <div className="space-y-6">
      <PageHeader
        title="Portfolio"
        description="Live positions, allocation and risk across your deployed capital."
        actions={<Btn variant="outline"><Layers className="size-4" /> Rebalance</Btn>}
      />

      {loading ? <Card className="p-4 text-sm text-muted-foreground">Loading portfolio…</Card> : null}
      {error ? <Card className="p-4 text-sm text-danger">{error}</Card> : null}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {kpis.map((k) => {
          const Icon = k.icon
          return (
            <Card key={k.label} className="p-4">
              <div className="flex items-center justify-between">
                <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-muted-foreground"><Icon className="size-4" /></span>
                {typeof k.delta === 'number' ? <Delta value={k.delta} /> : null}
              </div>
              <p className="mt-3 text-xs font-medium text-muted-foreground">{k.label}</p>
              <p className={`mt-0.5 text-xl font-semibold tabular-nums ${k.accent}`}>{k.value}</p>
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_340px]">
        <Card className="min-w-0">
          <CardHeader title="Current Holdings" subtitle={`${portfolioHoldings.length} open positions`} icon={<Wallet className="size-4" />} />
          <div className="mt-3 overflow-x-auto px-2 pb-3">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  {['Symbol', 'Sector', 'Qty', 'Avg Cost', 'LTP', 'Invested', 'P&L %'].map((h) => (
                    <th key={h} className="px-3 py-2 font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {portfolioHoldings.map((h) => (
                  <tr key={h.symbol} className="border-t border-border/60 hover:bg-secondary/40">
                    <td className="px-3 py-3">
                      <div className="font-medium text-foreground">{h.symbol}</div>
                      <div className="text-xs text-muted-foreground">{h.company}</div>
                    </td>
                    <td className="px-3 py-3"><Badge tone="neutral">{h.sector}</Badge></td>
                    <td className="px-3 py-3 tabular-nums text-foreground">{h.qty}</td>
                    <td className="px-3 py-3 tabular-nums text-muted-foreground">{inr(h.avg, { decimals: 2 })}</td>
                    <td className="px-3 py-3 tabular-nums text-foreground">{inr(h.ltp, { decimals: 2 })}</td>
                    <td className="px-3 py-3 tabular-nums text-muted-foreground">{inr(h.invested)}</td>
                    <td className="px-3 py-3"><Delta value={h.pnlPct} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Portfolio Allocation" icon={<PieIcon className="size-4" />} />
            <div className="p-5 pt-2">
              <Donut data={allocationData} height={200} />
              <div className="mt-3 grid grid-cols-2 gap-2">
                {allocationData.map((a) => (
                  <div key={a.name} className="flex items-center gap-2 text-xs">
                    <span className="size-2.5 rounded-full" style={{ background: a.fill }} />
                    <span className="text-muted-foreground">{a.name}</span>
                    <span className="ml-auto tabular-nums text-foreground">{a.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          <Card className="border-primary/30 bg-primary/5">
            <CardHeader title="AI Suggestions" icon={<Sparkles className="size-4" />} />
            <div className="space-y-3 p-5 pt-4">
              {suggestions.map((s, i) => (
                <div key={i} className="flex gap-2.5 rounded-xl border border-border/60 bg-background/40 p-3">
                  <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                  <p className="text-xs leading-relaxed text-muted-foreground">{s}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
