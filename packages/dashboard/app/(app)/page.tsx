'use client'

import { useEffect, useState } from 'react'
import {
  Activity,
  TrendingUp,
  Landmark,
  Wallet,
  IndianRupee,
  ShoppingBasket,
  Sparkles,
  Gauge as GaugeIcon,
  ArrowRight,
  Plus,
  Play,
  Download,
  FlaskConical,
  Newspaper,
} from 'lucide-react'
import { Card, CardHeader, PageHeader, Badge, Meter, Delta, Btn } from '@/components/kit'
import { KpiCard } from '@/components/kpi-card'
import { Donut, ReturnBars } from '@/components/charts'
import { getDashboard, type DashboardResponse } from '@/lib/api'
import { inr, spark } from '@/lib/format'

export default function DashboardPage() {
  const [data, setData] = useState<DashboardResponse | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Unable to load dashboard.'))
  }, [])

  const sectors = data?.sectors ?? []
  const allocationData = data?.allocation ?? []
  const watchlist = data?.watchlist ?? []
  const todaysBasket = (data?.basket ?? []).map((item) => ({
    ...item,
    sector: item.industry,
    allocationPct: data && data.invested > 0
      ? Number(((item.invested / data.invested) * 100).toFixed(1))
      : 0,
    investment: item.invested,
    risk: item.score >= 85 ? 'Low' : item.score >= 75 ? 'Medium' : 'High',
    confidence: item.score,
  }))
  const recentBacktests: Array<{ name: string; style: string; sharpe: number; cagr: number; status: string }> = []
  const marketNews: Array<{ time: string; tag: string; title: string; impact: 'positive' | 'negative' | 'neutral' }> = []
  const aiInsights: Array<{ title: string; body: string; tone: 'positive' | 'warning' }> = []
  const monthlyReturns: Array<{ month: string; ret: number }> = []
  const generated = data ? new Date(data.generatedAt) : null

  return (
    <div className="space-y-6">
      <PageHeader
        title="Good morning, Arjun"
        description={generated ? `Scanner Engine snapshot · ${generated.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST` : 'Loading Scanner Engine snapshot…'}
        actions={
          <>
            <Btn variant="outline">
              <Download className="size-4" /> Export
            </Btn>
            <Btn>
              <Sparkles className="size-4" /> Generate Today&apos;s Basket
            </Btn>
          </>
        }
      />

      {error ? <Card className="p-4 text-sm text-danger">{error}</Card> : null}

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiCard label="Market Health Score" value={`${data?.marketHealth ?? 0} / 100`} sub="Scanner average" icon={<Activity className="size-4" />} spark={spark([])} sparkColor="var(--chart-2)" accent="success" />
        <KpiCard label="Market Breadth" value={data ? `${data.breadth.ratio} : 1` : '—'} sub="Above/below SMA20" icon={<GaugeIcon className="size-4" />} spark={spark([])} sparkColor="var(--chart-1)" />
        <KpiCard label="NIFTY 50" value="N/A" sub="Index feed not connected" icon={<TrendingUp className="size-4" />} spark={spark([])} sparkColor="var(--chart-2)" />
        <KpiCard label="BANK NIFTY" value="N/A" sub="Index feed not connected" icon={<Landmark className="size-4" />} spark={spark([])} sparkColor="var(--danger)" />
        <KpiCard label="Portfolio Value" value="N/A" sub="Broker not connected" icon={<Wallet className="size-4" />} spark={spark([])} sparkColor="var(--chart-2)" accent="success" />
        <KpiCard label="Today's P&L" value="N/A" sub="Broker not connected" icon={<IndianRupee className="size-4" />} spark={spark([])} sparkColor="var(--chart-2)" accent="success" />
        <KpiCard label="Today's AI Basket" value={`${data?.basket.length ?? 0} stocks`} sub={`${inr(data?.invested ?? 0, { compact: true })} deployed`} icon={<ShoppingBasket className="size-4" />} spark={spark([])} sparkColor="var(--chart-1)" />
        <KpiCard label="AI Confidence Score" value={`${data?.averageConfidence ?? 0}%`} sub="Engine score average" icon={<Sparkles className="size-4" />} spark={spark([])} sparkColor="var(--chart-2)" accent="primary" />
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Today's basket */}
        <Card className="xl:col-span-2">
          <CardHeader
            title="Today's AI Basket"
            subtitle="Generated 09:10 IST · Swing horizon"
            icon={<ShoppingBasket className="size-4" />}
            action={
              <a href="/basket" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline">
                View full basket <ArrowRight className="size-3.5" />
              </a>
            }
          />
          <div className="mt-4 overflow-x-auto px-2 pb-2">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="px-3 py-2 font-medium">#</th>
                  <th className="px-3 py-2 font-medium">Stock</th>
                  <th className="px-3 py-2 font-medium">Sector</th>
                  <th className="px-3 py-2 text-right font-medium">Alloc</th>
                  <th className="px-3 py-2 text-right font-medium">Investment</th>
                  <th className="px-3 py-2 text-center font-medium">Risk</th>
                  <th className="px-3 py-2 text-right font-medium">Confidence</th>
                </tr>
              </thead>
              <tbody>
                {todaysBasket.slice(0, 6).map((b) => (
                  <tr key={b.symbol} className="border-t border-border/60 transition-colors hover:bg-secondary/40">
                    <td className="px-3 py-2.5 text-muted-foreground tabular-nums">{b.rank}</td>
                    <td className="px-3 py-2.5">
                      <div className="font-medium text-foreground">{b.symbol}</div>
                      <div className="text-xs text-muted-foreground">{b.company}</div>
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">{b.sector}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{b.allocationPct}%</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{inr(b.investment)}</td>
                    <td className="px-3 py-2.5 text-center">
                      <Badge tone={b.risk === 'Low' ? 'success' : b.risk === 'Medium' ? 'warning' : 'danger'}>
                        {b.risk}
                      </Badge>
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium tabular-nums text-primary">{b.confidence}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* AI insights */}
        <Card>
          <CardHeader title="AI Insights" subtitle="Live market intelligence" icon={<Sparkles className="size-4" />} />
          <div className="space-y-3 p-5 pt-4">
            {aiInsights.map((ins) => (
              <div key={ins.title} className="rounded-xl border border-border/70 bg-background/40 p-4">
                <div className="flex items-center gap-2">
                  <span className={`size-2 rounded-full ${ins.tone === 'positive' ? 'bg-success' : 'bg-warning'}`} />
                  <p className="text-sm font-medium text-foreground">{ins.title}</p>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{ins.body}</p>
              </div>
            ))}
            <a href="/assistant" className="flex items-center justify-center gap-1.5 rounded-xl bg-primary/10 py-2.5 text-xs font-medium text-primary transition-colors hover:bg-primary/15">
              <Sparkles className="size-3.5" /> Ask the AI Assistant
            </a>
          </div>
        </Card>

        {/* Top performing sectors */}
        <Card className="xl:col-span-2">
          <CardHeader title="Top Performing Sectors" subtitle="Relative strength & capital rotation" icon={<TrendingUp className="size-4" />} />
          <div className="grid grid-cols-1 gap-x-8 gap-y-3 p-5 pt-4 md:grid-cols-2">
            {sectors.map((s) => (
              <div key={s.name} className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm text-foreground">{s.name}</span>
                    <Delta value={s.changePct} />
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Meter value={s.strength} tone={s.rotation === 'inflow' ? 'success' : s.rotation === 'outflow' ? 'danger' : 'warning'} />
                    <span className="w-8 text-right text-xs tabular-nums text-muted-foreground">{s.strength}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Portfolio allocation */}
        <Card>
          <CardHeader title="Portfolio Allocation" subtitle="By sector exposure" icon={<Wallet className="size-4" />} />
          <div className="p-5 pt-2">
            <Donut data={allocationData} />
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

        {/* Monthly returns / sector rotation as bars */}
        <Card className="xl:col-span-2">
          <CardHeader title="Sector Rotation & Monthly Returns" subtitle="Strategy performance by month (%)" icon={<Activity className="size-4" />} />
          <div className="p-5 pt-2">
            <ReturnBars data={monthlyReturns} />
          </div>
        </Card>

        {/* Watchlist */}
        <Card>
          <CardHeader title="Watchlist" subtitle="6 tracked symbols" icon={<Activity className="size-4" />} />
          <div className="divide-y divide-border/60 px-2 pb-2 pt-2">
            {watchlist.map((w) => (
              <div key={w.symbol} className="flex items-center justify-between px-3 py-2.5">
                <span className="text-sm font-medium text-foreground">{w.symbol}</span>
                <div className="text-right">
                  <div className="text-sm tabular-nums text-foreground">{inr(w.price, { decimals: 2 })}</div>
                  <Delta value={w.changePct} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Recent backtests */}
        <Card>
          <CardHeader title="Recent Backtests" subtitle="Saved strategies" icon={<FlaskConical className="size-4" />} />
          <div className="space-y-2 p-4 pt-3">
            {recentBacktests.map((b) => (
              <div key={b.name} className="flex items-center justify-between rounded-xl border border-border/70 bg-background/40 p-3">
                <div>
                  <p className="text-sm font-medium text-foreground">{b.name}</p>
                  <p className="text-xs text-muted-foreground">{b.style} · Sharpe {b.sharpe}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums text-success">{b.cagr}%</p>
                  <Badge tone={b.status === 'Live' ? 'success' : b.status === 'Draft' ? 'muted' : 'primary'}>{b.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Market news */}
        <Card>
          <CardHeader title="Market News" subtitle="Curated & impact-tagged" icon={<Newspaper className="size-4" />} />
          <div className="divide-y divide-border/60 p-2">
            {marketNews.map((n) => (
              <div key={n.title} className="flex gap-3 px-3 py-2.5">
                <span className="mt-0.5 text-xs tabular-nums text-muted-foreground">{n.time}</span>
                <div>
                  <div className="flex items-center gap-2">
                    <Badge tone={n.impact === 'positive' ? 'success' : n.impact === 'negative' ? 'danger' : 'neutral'}>{n.tag}</Badge>
                  </div>
                  <p className="mt-1 text-sm leading-snug text-foreground">{n.title}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Quick actions */}
        <Card>
          <CardHeader title="Quick Actions" subtitle="Jump into a workflow" icon={<Plus className="size-4" />} />
          <div className="grid grid-cols-1 gap-2 p-4 pt-3">
            <a href="/scanner" className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/40 p-3 transition-colors hover:border-primary/40 hover:bg-primary/5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Play className="size-4" /></span>
              <div><p className="text-sm font-medium text-foreground">Run Scanner</p><p className="text-xs text-muted-foreground">Find today&apos;s opportunities</p></div>
            </a>
            <a href="/basket" className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/40 p-3 transition-colors hover:border-primary/40 hover:bg-primary/5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><ShoppingBasket className="size-4" /></span>
              <div><p className="text-sm font-medium text-foreground">Generate Basket</p><p className="text-xs text-muted-foreground">AI-optimised allocation</p></div>
            </a>
            <a href="/backtesting" className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/40 p-3 transition-colors hover:border-primary/40 hover:bg-primary/5">
              <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><FlaskConical className="size-4" /></span>
              <div><p className="text-sm font-medium text-foreground">New Backtest</p><p className="text-xs text-muted-foreground">Validate a strategy</p></div>
            </a>
          </div>
        </Card>
      </div>
    </div>
  )
}
