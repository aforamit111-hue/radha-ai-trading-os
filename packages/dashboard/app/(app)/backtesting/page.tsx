'use client'

import { useEffect, useState } from 'react'
import { Play, FlaskConical, TrendingDown, Sparkles, LineChart, Layers } from 'lucide-react'
import { Card, CardHeader, PageHeader, Badge, Btn } from '@/components/kit'
import { Field, TextInput, Select, Range } from '@/components/controls'
import { EquityCurve, DrawdownChart, ReturnBars } from '@/components/charts'
import { getBacktest, runBacktest, type BacktestConfig, type BacktestResult } from '@/lib/api'

export default function BacktestingPage() {
  const [results, setResults] = useState<BacktestResult | null>(null)
  const [defaults, setDefaults] = useState<BacktestConfig | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [capital, setCapital] = useState('1000000')
  const [leverage, setLeverage] = useState(3)
  const [basketSize, setBasketSize] = useState(8)
  const [style, setStyle] = useState('Swing')
  const [holding, setHolding] = useState('5-15 days')

  useEffect(() => {
    void getBacktest()
      .then((response) => setDefaults(response.defaultConfig))
      .catch((cause) => setError(cause instanceof Error ? cause.message : 'Unable to load backtest configuration.'))
  }, [])

  async function handleRun() {
    setLoading(true)
    setError(null)
    try {
      const strategyMap: Record<string, BacktestConfig['strategy']> = {
        Swing: 'swing',
        Positional: 'relative-strength',
        Intraday: 'breakout',
        Investing: 'sector-rotation',
      }
      setResults(await runBacktest({
        ...defaults,
        strategy: strategyMap[style] ?? 'current-scanner',
        initialCapital: Number(capital),
        maximumOpenPositions: basketSize,
      }))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to run backtest.')
    } finally {
      setLoading(false)
    }
  }

  const equityCurve = results?.equityCurve ?? []
  const drawdownSeries = results?.drawdownSeries ?? []
  const monthlyReturns = results?.monthlyReturns ?? []
  const backtestMetrics = results ? [
    { label: 'Net Profit', value: `₹${results.metrics.netProfit.toLocaleString('en-IN')}`, tone: results.metrics.netProfit >= 0 ? 'success' : 'danger' },
    { label: 'Total Return', value: `${results.metrics.totalReturn}%`, tone: results.metrics.totalReturn >= 0 ? 'success' : 'danger' },
    { label: 'Win Rate', value: `${results.metrics.winRate}%`, tone: 'neutral' },
    { label: 'Sharpe Ratio', value: String(results.metrics.sharpeRatio), tone: 'success' },
    { label: 'Sortino Ratio', value: String(results.metrics.sortinoRatio), tone: 'success' },
    { label: 'Profit Factor', value: String(results.metrics.profitFactor ?? 'N/A'), tone: 'success' },
    { label: 'Max Drawdown', value: `${results.metrics.maximumDrawdown}%`, tone: 'danger' },
    { label: 'Total Trades', value: String(results.metrics.totalTrades), tone: 'neutral' },
  ] : []
  const tradeExplorer = (results?.trades ?? []).map((trade) => ({
    id: trade.id,
    symbol: trade.symbol,
    entry: trade.entryPrice.toFixed(2),
    exit: trade.exitPrice.toFixed(2),
    ret: trade.returnPct,
    days: trade.holdingDays,
    result: trade.profit >= 0 ? 'win' as const : 'loss' as const,
  }))
  const suggestions: string[] = []

  return (
    <div className="space-y-6">
      <PageHeader
        title="Backtesting Studio"
        description="Design, simulate and stress-test strategies against historical NSE data with institutional analytics."
        actions={<Btn onClick={handleRun} disabled={loading}><Play className="size-4" /> {loading ? 'Running…' : 'Run Backtest'}</Btn>}
      />

      {error ? <Card className="p-4 text-sm text-danger">{error}</Card> : null}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[340px_1fr]">
        {/* Config panel */}
        <Card className="h-fit">
          <CardHeader title="Strategy Builder" subtitle="Momentum Swing v4" icon={<FlaskConical className="size-4" />} />
          <div className="space-y-4 p-5 pt-4">
            <Field label="Strategy Name">
              <TextInput defaultValue="Momentum Swing v4" />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Trading Style">
                <Select value={style} onChange={(e) => setStyle(e.target.value)} options={['Swing', 'Positional', 'Intraday', 'Investing']} />
              </Field>
              <Field label="Holding Period">
                <Select value={holding} onChange={(e) => setHolding(e.target.value)} options={['1-3 days', '5-15 days', '15-30 days', '1-3 months']} />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Capital (₹)">
                <TextInput value={capital} onChange={(e) => setCapital(e.target.value)} />
              </Field>
              <Field label="Leverage" hint={`${leverage}x`}>
                <Range value={leverage} onChange={setLeverage} min={1} max={5} />
              </Field>
            </div>
            <Field label="Basket Size" hint={`${basketSize} stocks`}>
              <Range value={basketSize} onChange={setBasketSize} min={3} max={20} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="From">
                <TextInput type="date" defaultValue="2020-01-01" />
              </Field>
              <Field label="To">
                <TextInput type="date" defaultValue="2025-12-31" />
              </Field>
            </div>

            <div className="space-y-2 rounded-xl border border-border/70 bg-background/40 p-3">
              <RuleBlock title="Entry Rules" rules={['RSI(14) > 55', 'Price > EMA 50 & EMA 200', 'Volume > 1.5x avg']} tone="success" />
              <RuleBlock title="Exit Rules" rules={['Target +8% or 12 days', 'Close < EMA 20']} tone="primary" />
              <RuleBlock title="Risk Rules" rules={['Stop -4% (ATR trail)', 'Max 15% per position']} tone="danger" />
            </div>

            <Btn className="w-full" onClick={handleRun} disabled={loading}><Play className="size-4" /> {loading ? 'Running…' : 'Run Backtest'}</Btn>
          </div>
        </Card>

        {/* Results */}
        <div className="min-w-0 space-y-6">
          {/* Statistics */}
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {backtestMetrics.map((m) => (
              <Card key={m.label} className="p-4">
                <p className="text-xs font-medium text-muted-foreground">{m.label}</p>
                <p className={`mt-1.5 text-xl font-semibold tabular-nums ${m.tone === 'success' ? 'text-success' : m.tone === 'danger' ? 'text-danger' : 'text-foreground'}`}>
                  {m.value}
                </p>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader
              title="Equity Curve"
              subtitle="Strategy vs Nifty 50 benchmark"
              icon={<LineChart className="size-4" />}
              action={<div className="flex items-center gap-3 text-xs text-muted-foreground"><span className="flex items-center gap-1.5"><span className="h-0.5 w-4 bg-[var(--chart-1)]" /> Strategy</span><span className="flex items-center gap-1.5"><span className="h-0.5 w-4 border-t border-dashed border-muted-foreground" /> Benchmark</span></div>}
            />
            <div className="p-5 pt-2"><EquityCurve data={equityCurve} /></div>
          </Card>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader title="Drawdown" subtitle="Peak-to-trough decline" icon={<TrendingDown className="size-4" />} />
              <div className="p-5 pt-2"><DrawdownChart data={drawdownSeries} /></div>
            </Card>
            <Card>
              <CardHeader title="Monthly Returns" subtitle="Distribution across the year" icon={<Layers className="size-4" />} />
              <div className="p-5 pt-2"><ReturnBars data={monthlyReturns} height={200} /></div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
            {/* Trade explorer */}
            <Card className="min-w-0">
              <CardHeader title="Trade Explorer" subtitle={`${tradeExplorer.length} trades simulated`} icon={<Layers className="size-4" />} />
              <div className="mt-3 overflow-x-auto px-2 pb-3">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-muted-foreground">
                      {['Trade', 'Symbol', 'Entry', 'Exit', 'Return', 'Days', 'Result'].map((h) => (
                        <th key={h} className="px-3 py-2 font-medium">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {tradeExplorer.map((t) => (
                      <tr key={t.id} className="border-t border-border/60 hover:bg-secondary/40">
                        <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{t.id}</td>
                        <td className="px-3 py-2.5 font-medium text-foreground">{t.symbol}</td>
                        <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{t.entry}</td>
                        <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{t.exit}</td>
                        <td className={`px-3 py-2.5 tabular-nums font-medium ${t.ret >= 0 ? 'text-success' : 'text-danger'}`}>
                          {t.ret > 0 ? '+' : ''}{t.ret}%
                        </td>
                        <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{t.days}</td>
                        <td className="px-3 py-2.5"><Badge tone={t.result === 'win' ? 'success' : 'danger'}>{t.result}</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* AI suggestions */}
            <Card className="border-primary/30 bg-primary/5">
              <CardHeader title="AI Suggestions" icon={<Sparkles className="size-4" />} />
              <div className="space-y-3 p-5 pt-4">
                {suggestions.map((s, i) => (
                  <div key={i} className="flex gap-2.5 rounded-xl border border-border/60 bg-background/40 p-3">
                    <span className="mt-1 size-1.5 shrink-0 rounded-full bg-primary" />
                    <p className="text-xs leading-relaxed text-muted-foreground">{s}</p>
                  </div>
                ))}
                <Btn className="w-full"><Sparkles className="size-4" /> Apply & Re-run</Btn>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

function RuleBlock({ title, rules, tone }: { title: string; rules: string[]; tone: 'success' | 'primary' | 'danger' }) {
  const dot = tone === 'success' ? 'bg-success' : tone === 'danger' ? 'bg-danger' : 'bg-primary'
  return (
    <div>
      <p className="mb-1.5 text-xs font-semibold text-foreground">{title}</p>
      <div className="space-y-1">
        {rules.map((r) => (
          <div key={r} className="flex items-center gap-2">
            <span className={`size-1.5 rounded-full ${dot}`} />
            <span className="text-xs text-muted-foreground">{r}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
