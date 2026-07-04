'use client'

import {
  Sparkles,
  Download,
  Save,
  Rocket,
  ShoppingBasket,
  IndianRupee,
  Clock,
  TrendingUp,
  ShieldCheck,
  PieChart as PieIcon,
} from 'lucide-react'
import { Card, CardHeader, PageHeader, Badge, Btn, Meter } from '@/components/kit'
import { Donut } from '@/components/charts'
import { getBasket, type AllocationItem, type RiskItem } from '@/lib/api'
import { inr } from '@/lib/format'
import { useEffect, useState } from 'react'

type BasketView = {
  rank: number
  symbol: string
  company: string
  sector: string
  allocationPct: number
  quantity: number
  investment: number
  risk: 'Low' | 'Medium' | 'High'
  confidence: number
  reason: string
  holding: string
}

export default function BasketPage() {
  const [todaysBasket, setTodaysBasket] = useState<BasketView[]>([])
  const [allocationData, setAllocationData] = useState<AllocationItem[]>([])
  const [riskDistribution, setRiskDistribution] = useState<RiskItem[]>([])
  const [capital, setCapital] = useState(0)
  const [buyingPower, setBuyingPower] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadBasket() {
      try {
        const response = await getBasket()
        const formatted = response.data.map((item) => ({
          rank:item.rank,
          symbol:item.symbol,
          company:item.company,
          sector:item.industry,
          allocationPct: response.invested > 0
            ? Number(((item.invested / response.invested) * 100).toFixed(1))
            : 0,
          quantity:item.quantity,
          investment:item.invested,
          risk: item.score >= 85 ? 'Low' as const : item.score >= 75 ? 'Medium' as const : 'High' as const,
          confidence:item.score,
          reason:`AI Score ${item.score}`,
          holding:'8-12 Days'
        }))
        setTodaysBasket(formatted)
        setAllocationData(response.allocation)
        setRiskDistribution(response.riskDistribution)
        setCapital(response.strategy.ownCapital)
        setBuyingPower(
          response.strategy.useMTF
            ? response.strategy.ownCapital * response.strategy.leverage
            : response.strategy.ownCapital,
        )
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : 'Unable to load basket.')
      } finally {
        setLoading(false)
      }
    }
    loadBasket()
  }, [])

  const confidence = todaysBasket.length
    ? Math.round(
        todaysBasket.reduce((sum, item) => sum + item.confidence, 0) /
          todaysBasket.length,
      )
    : 0
  const primaryRisk = [...riskDistribution].sort((a, b) => b.value - a.value)[0]?.name ?? 'N/A'
  const summary = [
    { label: 'Capital', value: inr(capital, { compact: true }), icon: IndianRupee },
    { label: 'Buying Power', value: inr(buyingPower, { compact: true }), sub: capital > 0 ? `${buyingPower / capital}x MTF` : '', icon: TrendingUp },
    { label: 'Expected Holding', value: '8–12 days', icon: Clock },
    { label: 'Expected Return', value: 'N/A', tone: 'success', icon: TrendingUp },
    { label: 'Risk Level', value: primaryRisk, tone: 'warning', icon: ShieldCheck },
    { label: 'Confidence', value: `${confidence}%`, tone: 'primary', icon: Sparkles },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title="Basket Generator"
        description="AI-optimised, risk-weighted portfolio baskets built from today's highest-conviction setups."
        actions={
          <>
            <Btn variant="outline"><Save className="size-4" /> Save Basket</Btn>
            <Btn variant="outline"><Download className="size-4" /> Export</Btn>
            <Btn variant="success"><Rocket className="size-4" /> Deploy Portfolio</Btn>
          </>
        }
      />

      {/* Summary strip */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {summary.map((s) => {
          const Icon = s.icon
          const tone =
            s.tone === 'success' ? 'text-success' : s.tone === 'warning' ? 'text-warning' : s.tone === 'primary' ? 'text-primary' : 'text-foreground'
          return (
            <Card key={s.label} className="p-4">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Icon className="size-4" />
                <span className="text-xs font-medium">{s.label}</span>
              </div>
              <p className={`mt-2 text-xl font-semibold tabular-nums ${tone}`}>{s.value}</p>
              {s.sub ? <p className="text-xs text-muted-foreground">{s.sub}</p> : null}
            </Card>
          )
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
        {/* Basket table */}
        <Card className="min-w-0">
          <CardHeader
            title="Today's AI Basket"
            subtitle={`${todaysBasket.length} positions · ${inr(todaysBasket.reduce((sum, item) => sum + item.investment, 0), { compact: true })} deployed`}
            icon={<ShoppingBasket className="size-4" />}
            action={<Btn className="h-8"><Sparkles className="size-4" /> Regenerate</Btn>}
          />
          <div className="mt-3 overflow-x-auto px-2 pb-3">
            <table className="w-full min-w-[860px] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  {['#', 'Stock', 'Sector', 'Alloc', 'Qty', 'Investment', 'Risk', 'Conf.', 'Reason', 'Holding'].map((h) => (
                    <th key={h} className="px-3 py-2 font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (<tr><td colSpan={10} className="px-4 py-8 text-center">Loading basket...</td></tr>) : error ? (
                  <tr><td colSpan={10} className="px-4 py-8 text-center text-danger">{error}</td></tr>
                ) : (todaysBasket.map((b) => (
                  <tr key={b.symbol} className="border-t border-border/60 align-top transition-colors hover:bg-secondary/40">
                    <td className="px-3 py-3 tabular-nums text-muted-foreground">{b.rank}</td>
                    <td className="px-3 py-3">
                      <div className="font-medium text-foreground">{b.symbol}</div>
                      <div className="text-xs text-muted-foreground">{b.company}</div>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">{b.sector}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <span className="w-8 tabular-nums text-foreground">{b.allocationPct}%</span>
                        <Meter value={b.allocationPct * 5} className="w-12" />
                      </div>
                    </td>
                    <td className="px-3 py-3 tabular-nums text-foreground">{b.quantity}</td>
                    <td className="px-3 py-3 tabular-nums text-foreground">{inr(b.investment)}</td>
                    <td className="px-3 py-3">
                      <Badge tone={b.risk === 'Low' ? 'success' : b.risk === 'Medium' ? 'warning' : 'danger'}>{b.risk}</Badge>
                    </td>
                    <td className="px-3 py-3 font-medium tabular-nums text-primary">{b.confidence}%</td>
                    <td className="px-3 py-3 max-w-[220px] text-xs leading-snug text-muted-foreground">{b.reason}</td>
                    <td className="px-3 py-3 whitespace-nowrap text-xs text-muted-foreground">{b.holding}</td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Right panel */}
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

          <Card>
            <CardHeader title="Risk Distribution" icon={<ShieldCheck className="size-4" />} />
            <div className="space-y-3 p-5 pt-4">
              {riskDistribution.map((r) => (
                <div key={r.name}>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-foreground">{r.name} Risk</span>
                    <span className="tabular-nums text-muted-foreground">{r.value}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-secondary">
                    <div className="h-full rounded-full" style={{ width: `${r.value}%`, background: r.fill }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="border-primary/30 bg-primary/5">
            <div className="flex items-start gap-3 p-5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <Sparkles className="size-4" />
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">AI Allocation Note</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Basket is tilted toward IT and Auto leaders with positive rotation. Beta held at 0.94 to keep drawdown risk moderate while capturing momentum.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
