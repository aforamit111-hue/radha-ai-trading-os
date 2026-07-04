'use client'

import { useEffect, useState } from 'react'
import { BookOpen, Plus, Camera, Sparkles, Smile } from 'lucide-react'
import { Card, CardHeader, PageHeader, Badge, Btn } from '@/components/kit'
import { getJournal, type JournalResponse } from '@/lib/api'

const reviewTone = (r: string) => (r.startsWith('A') ? 'success' : r === 'B' ? 'primary' : r === 'C' ? 'warning' : 'danger')

export default function JournalPage() {
  const [journalTrades, setJournalTrades] = useState<JournalResponse['trades']>([])

  useEffect(() => {
    void getJournal().then((response) => setJournalTrades(response.trades))
  }, [])

  const stats = [
    { label: 'Total Trades', value: String(journalTrades.length) },
    { label: 'Win Rate', value: 'N/A', tone: 'success' },
    { label: 'Avg Win', value: 'N/A', tone: 'success' },
    { label: 'Avg Loss', value: 'N/A', tone: 'danger' },
    { label: 'Discipline Score', value: 'N/A', tone: 'primary' },
  ]
  return (
    <div className="space-y-6">
      <PageHeader
        title="Trade Journal"
        description="Log every trade with rationale, emotions and mistakes — then let AI review your process."
        actions={<Btn><Plus className="size-4" /> New Entry</Btn>}
      />

      <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
        {stats.map((s) => (
          <Card key={s.label} className="p-4">
            <p className="text-xs font-medium text-muted-foreground">{s.label}</p>
            <p className={`mt-1.5 text-xl font-semibold tabular-nums ${s.tone === 'success' ? 'text-success' : s.tone === 'danger' ? 'text-danger' : s.tone === 'primary' ? 'text-primary' : 'text-foreground'}`}>{s.value}</p>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader title="Trade History" subtitle="Most recent entries" icon={<BookOpen className="size-4" />} />
        <div className="space-y-3 p-5 pt-4">
          {journalTrades.map((t) => (
            <div key={t.id} className="rounded-2xl border border-border/70 bg-background/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-xl bg-secondary text-xs font-semibold text-foreground">{t.symbol.slice(0, 3)}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-foreground">{t.symbol}</span>
                      <Badge tone="primary">{t.side}</Badge>
                      <span className="text-xs text-muted-foreground">{t.date}</span>
                    </div>
                    <p className="text-xs text-muted-foreground">Entry ₹{t.entry} → Exit ₹{t.exit}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className={`text-lg font-semibold tabular-nums ${t.pnlPct >= 0 ? 'text-success' : 'text-danger'}`}>{t.pnlPct > 0 ? '+' : ''}{t.pnlPct}%</p>
                    <p className="text-xs text-muted-foreground">P&L</p>
                  </div>
                  <Badge tone={reviewTone(t.review)}>Grade {t.review}</Badge>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 md:grid-cols-4">
                <JournalMeta label="Reason" value={t.reason} />
                <JournalMeta label="Mistake" value={t.mistake} tone={t.mistake === 'None' ? 'success' : 'danger'} />
                <JournalMeta label="Emotion" value={t.emotion} icon={<Smile className="size-3" />} />
                <div className="flex items-center gap-2 rounded-xl border border-dashed border-border bg-secondary/30 px-3 py-2 text-xs text-muted-foreground">
                  <Camera className="size-3.5" /> Chart screenshot
                </div>
              </div>

              <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-primary/30 bg-primary/5 p-3">
                <Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" />
                <p className="text-xs leading-relaxed text-muted-foreground"><span className="font-medium text-foreground">AI Analysis:</span> {t.ai}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

function JournalMeta({ label, value, tone, icon }: { label: string; value: string; tone?: 'success' | 'danger'; icon?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border/60 bg-secondary/20 px-3 py-2">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={`mt-0.5 flex items-center gap-1 text-xs font-medium ${tone === 'success' ? 'text-success' : tone === 'danger' ? 'text-danger' : 'text-foreground'}`}>
        {icon}{value}
      </p>
    </div>
  )
}
