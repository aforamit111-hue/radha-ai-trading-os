'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { Play, Save, FileSpreadsheet, SlidersHorizontal, ArrowUpDown, Radar } from 'lucide-react'
import { Card, CardHeader, PageHeader, Badge, Btn, Meter } from '@/components/kit'
import { Field, Range, Chip, Select, Toggle } from '@/components/controls'
import { getScanner, type ScannerStock } from '@/lib/api'

const universes = ['Nifty 50', 'Nifty 100', 'Nifty 200', 'All NSE', 'F&O Only', 'MTF Supported']

export default function ScannerPage() {
  const [scannerResults, setScannerResults] = useState<ScannerStock[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [universe, setUniverse] = useState<string[]>(['Nifty 200'])
  const [rsi, setRsi] = useState(55)
  const [atr, setAtr] = useState(20)
  const [delivery, setDelivery] = useState(45)
  const [liquidity, setLiquidity] = useState(60)
  const [marketCap, setMarketCap] = useState('Large & Mid Cap')
  const [volRatio, setVolRatio] = useState(1.5)
  const [sortDesc, setSortDesc] = useState(true)

  const toggleUniverse = (u: string) =>
    setUniverse((prev) => (prev.includes(u) ? prev.filter((x) => x !== u) : [...prev, u]))

  const runScanner = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({
        rsi: String(rsi),
        volumeRatio: String(volRatio),
        aboveEma50: 'true',
        aboveEma200: 'true',
      })
      const response = await getScanner(params)
      setScannerResults(response.data)
      setUpdatedAt(response.generatedAt)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to run scanner.')
    } finally {
      setLoading(false)
    }
  }, [rsi, volRatio])

  useEffect(() => {
    const params = new URLSearchParams({
      rsi: '55',
      volumeRatio: '1.5',
      aboveEma50: 'true',
      aboveEma200: 'true',
    })
    void getScanner(params).then((response) => {
      setScannerResults(response.data)
      setUpdatedAt(response.generatedAt)
      setLoading(false)
    }).catch((cause) => {
      setError(cause instanceof Error ? cause.message : 'Unable to run scanner.')
      setLoading(false)
    })
  }, [])

  const rows = useMemo(
    () => [...scannerResults].sort((a, b) => (sortDesc ? b.score - a.score : a.score - b.score)),
    [scannerResults, sortDesc],
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Scanner"
        description="Screen the NSE universe with multi-factor technical and fundamental filters."
        actions={
          <>
            <Btn variant="outline"><Save className="size-4" /> Save Scanner</Btn>
            <Btn variant="outline"><FileSpreadsheet className="size-4" /> Export Excel</Btn>
            <Btn onClick={runScanner}><Play className="size-4" /> Run Scanner</Btn>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[340px_1fr]">
        {/* Filter panel */}
        <Card className="h-fit">
          <CardHeader title="Filters" subtitle="9 active criteria" icon={<SlidersHorizontal className="size-4" />} />
          <div className="space-y-5 p-5 pt-4">
            <Field label="Universe">
              <div className="flex flex-wrap gap-1.5">
                {universes.map((u) => (
                  <Chip key={u} active={universe.includes(u)} onClick={() => toggleUniverse(u)}>
                    {u}
                  </Chip>
                ))}
              </div>
            </Field>

            <Field label="Market Cap">
              <Select
                value={marketCap}
                onChange={(e) => setMarketCap(e.target.value)}
                options={['Large Cap', 'Large & Mid Cap', 'Mid Cap', 'Small Cap', 'All Caps']}
              />
            </Field>

            <Field label="RSI (14)" hint={`> ${rsi}`}>
              <Range value={rsi} onChange={setRsi} min={0} max={100} />
            </Field>

            <Field label="ATR %" hint={`> ${atr}`}>
              <Range value={atr} onChange={setAtr} min={0} max={80} />
            </Field>

            <Field label="Delivery %" hint={`> ${delivery}%`}>
              <Range value={delivery} onChange={setDelivery} min={0} max={100} />
            </Field>

            <Field label="Liquidity Score" hint={`> ${liquidity}`}>
              <Range value={liquidity} onChange={setLiquidity} min={0} max={100} />
            </Field>

            <Field label="Volume Ratio" hint={`> ${volRatio.toFixed(1)}x`}>
              <Range value={volRatio} onChange={setVolRatio} min={0.5} max={5} step={0.1} />
            </Field>

            <div className="space-y-3 rounded-xl border border-border/70 bg-background/40 p-3">
              {[
                'Price above EMA 50',
                'Price above EMA 200',
                'Relative Strength > 70',
                'Positive Sector Rotation',
              ].map((label, i) => (
                <ToggleRow key={label} label={label} defaultOn={i < 3} />
              ))}
            </div>

            <Btn className="w-full" onClick={runScanner}><Play className="size-4" /> Run Scanner</Btn>
          </div>
        </Card>

        {/* Results */}
        <Card className="min-w-0">
          <CardHeader
            title="Scanner Results"
            subtitle={`${rows.length} matches · ${updatedAt ? `Updated ${new Date(updatedAt).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })} IST` : 'Not run'}`}
            icon={<Radar className="size-4" />}
            action={
              <button
                onClick={() => setSortDesc((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground"
              >
                <ArrowUpDown className="size-3.5" /> Score
              </button>
            }
          />
          <div className="mt-3 overflow-x-auto px-2 pb-3">
            <table className="w-full min-w-[900px] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  {['Rank', 'Symbol', 'Company', 'Sector', 'Score', 'RSI', 'ATR', 'Delivery %', 'Liquidity', 'M-Cap', 'AI Conf.', ''].map((h) => (
                    <th key={h} className="px-3 py-2 font-medium whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={12} className="px-4 py-8 text-center">Running scanner...</td></tr>
                ) : error ? (
                  <tr><td colSpan={12} className="px-4 py-8 text-center text-danger">{error}</td></tr>
                ) : rows.map((s) => (
                  <tr key={s.symbol} className="border-t border-border/60 transition-colors hover:bg-secondary/40">
                    <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{s.rank}</td>
                    <td className="px-3 py-2.5 font-medium text-foreground">{s.symbol}</td>
                    <td className="px-3 py-2.5 text-muted-foreground whitespace-nowrap">{s.company}</td>
                    <td className="px-3 py-2.5"><Badge tone="neutral">{s.sector}</Badge></td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <span className="w-6 tabular-nums font-medium text-foreground">{s.score}</span>
                        <Meter value={s.score} tone="primary" className="w-14" />
                      </div>
                    </td>
                    <td className="px-3 py-2.5 tabular-nums text-foreground">{s.rsi}</td>
                    <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{s.atr ?? '—'}</td>
                    <td className="px-3 py-2.5 tabular-nums text-foreground">{s.delivery === null ? '—' : `${s.delivery}%`}</td>
                    <td className="px-3 py-2.5">
                      <Badge tone={s.liquidity === 'High' ? 'success' : 'warning'}>{s.liquidity}</Badge>
                    </td>
                    <td className="px-3 py-2.5 text-muted-foreground">{s.mcap ?? '—'}</td>
                    <td className="px-3 py-2.5 text-right font-medium tabular-nums text-primary">{s.confidence}%</td>
                    <td className="px-3 py-2.5">
                      <Btn variant="secondary" className="h-7 px-3 text-xs">Add</Btn>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  )
}

function ToggleRow({ label, defaultOn }: { label: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(!!defaultOn)
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-foreground">{label}</span>
      <Toggle checked={on} onChange={setOn} />
    </div>
  )
}
