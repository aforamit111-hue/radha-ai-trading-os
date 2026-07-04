'use client'

import { useEffect, useState } from 'react'
import { Zap, Bell, Clock, ShieldCheck, Play, Pause, Plus } from 'lucide-react'
import { Card, CardHeader, PageHeader, Badge, Btn } from '@/components/kit'
import { Toggle } from '@/components/controls'
import { getAutomation, type AutomationResponse } from '@/lib/api'

export default function AutomationPage() {
  const [rules, setRules] = useState<AutomationResponse['rules']>([])
  const [recentAlerts, setRecentAlerts] = useState<AutomationResponse['alerts']>([])

  useEffect(() => {
    void getAutomation().then((response) => {
      setRules(response.rules)
      setRecentAlerts(response.alerts)
    })
  }, [])

  function toggle(id: string) {
    setRules((r) => r.map((x) => (x.id === id ? { ...x, enabled: !x.enabled } : x)))
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Automation"
        description="Schedule scans, auto-generate baskets, and route alerts without lifting a finger."
        actions={
          <Btn>
            <Plus className="size-4" /> New Rule
          </Btn>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Automation Rules" subtitle="Triggers, schedules & actions" icon={<Zap className="size-4" />} />
          <div className="space-y-3 p-5 pt-4">
            {rules.map((r) => (
              <div key={r.id} className="flex items-center gap-4 rounded-xl border border-border/70 bg-background/40 p-4">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${r.enabled ? 'bg-primary/10 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                  {r.enabled ? <Play className="size-4" /> : <Pause className="size-4" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{r.name}</p>
                    <Badge tone={r.enabled ? 'success' : 'muted'}>{r.enabled ? 'Active' : 'Paused'}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{r.desc}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> {r.schedule}</span>
                    <span className="inline-flex items-center gap-1"><Bell className="size-3.5" /> {r.channel}</span>
                  </div>
                </div>
                <Toggle checked={r.enabled} onChange={() => toggle(r.id)} />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Recent Alerts" subtitle="Last 24 hours" icon={<Bell className="size-4" />} />
          <div className="divide-y divide-border/60 p-2">
            {recentAlerts.map((a) => (
              <div key={a.id} className="flex gap-3 px-3 py-3">
                <span className={`mt-1 size-2 shrink-0 rounded-full ${a.tone === 'success' ? 'bg-success' : a.tone === 'danger' ? 'bg-danger' : 'bg-warning'}`} />
                <div>
                  <p className="text-sm leading-snug text-foreground">{a.message}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">{a.time}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Guardrails" subtitle="Risk limits applied to all automated actions" icon={<ShieldCheck className="size-4" />} />
        <div className="grid grid-cols-1 gap-4 p-5 pt-4 md:grid-cols-3">
          {[
            { label: 'Max capital per basket', value: 'N/A' },
            { label: 'Max single stock weight', value: 'N/A' },
            { label: 'Daily loss circuit breaker', value: 'N/A' },
          ].map((g) => (
            <div key={g.label} className="rounded-xl border border-border/70 bg-background/40 p-4">
              <p className="text-xs text-muted-foreground">{g.label}</p>
              <p className="mt-1 text-lg font-semibold tabular-nums text-foreground">{g.value}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
