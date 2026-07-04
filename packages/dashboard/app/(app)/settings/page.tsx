'use client'

import { useState } from 'react'
import { User, ShieldCheck, Plug, Bell, SlidersHorizontal, IndianRupee } from 'lucide-react'
import { Card, CardHeader, PageHeader, Badge, Btn } from '@/components/kit'
import { Field, TextInput, Select, Range, Toggle } from '@/components/controls'

export default function SettingsPage() {
  const [capital, setCapital] = useState(1000000)
  const [maxWeight, setMaxWeight] = useState(15)
  const [riskProfile, setRiskProfile] = useState('Balanced')
  const [notif, setNotif] = useState({ push: true, email: true, digest: false })

  const integrations = [
    { name: 'Zerodha Kite', desc: 'Broker execution & holdings sync', connected: true },
    { name: 'NSE Market Data', desc: 'Real-time quotes & indices', connected: true },
    { name: 'OpenAI GPT-4o', desc: 'AI assistant reasoning engine', connected: false },
    { name: 'Telegram Alerts', desc: 'Route alerts to a channel', connected: false },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your profile, risk preferences, integrations, and notifications." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Profile" subtitle="Your account details" icon={<User className="size-4" />} />
          <div className="grid grid-cols-1 gap-4 p-5 pt-4 sm:grid-cols-2">
            <Field label="Full name">
              <TextInput defaultValue="Arjun Mehta" />
            </Field>
            <Field label="Email">
              <TextInput defaultValue="arjun@moneymagnet.io" />
            </Field>
            <Field label="Base currency">
              <Select options={['INR (₹)', 'USD ($)', 'EUR (€)']} />
            </Field>
            <Field label="Time zone">
              <Select options={['Asia/Kolkata (IST)', 'UTC', 'America/New_York']} />
            </Field>
          </div>
        </Card>

        <Card>
          <CardHeader title="Risk & Trading Preferences" subtitle="Applied across baskets & automation" icon={<SlidersHorizontal className="size-4" />} />
          <div className="space-y-5 p-5 pt-4">
            <Field label="Default deployable capital" hint={`₹${capital.toLocaleString('en-IN')}`}>
              <Range value={capital} onChange={setCapital} min={100000} max={5000000} step={50000} />
            </Field>
            <Field label="Max single stock weight" hint={`${maxWeight}%`}>
              <Range value={maxWeight} onChange={setMaxWeight} min={5} max={30} step={1} />
            </Field>
            <Field label="Risk profile">
              <div className="flex gap-2">
                {['Conservative', 'Balanced', 'Aggressive'].map((p) => (
                  <button
                    key={p}
                    onClick={() => setRiskProfile(p)}
                    className={`flex-1 rounded-xl border py-2 text-sm font-medium transition-colors ${
                      riskProfile === p
                        ? 'border-primary/50 bg-primary/15 text-primary'
                        : 'border-border bg-background text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </Field>
          </div>
        </Card>

        <Card>
          <CardHeader title="Integrations" subtitle="Brokers, data & AI providers" icon={<Plug className="size-4" />} />
          <div className="space-y-3 p-5 pt-4">
            {integrations.map((it) => (
              <div key={it.name} className="flex items-center gap-3 rounded-xl border border-border/70 bg-background/40 p-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{it.name}</p>
                    <Badge tone={it.connected ? 'success' : 'muted'}>{it.connected ? 'Connected' : 'Not connected'}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{it.desc}</p>
                </div>
                <Btn variant={it.connected ? 'outline' : 'primary'}>{it.connected ? 'Manage' : 'Connect'}</Btn>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <CardHeader title="Notifications" subtitle="How we reach you" icon={<Bell className="size-4" />} />
          <div className="divide-y divide-border/60 p-5 pt-4">
            {[
              { key: 'push' as const, label: 'Push notifications', desc: 'Real-time trade & alert pushes' },
              { key: 'email' as const, label: 'Email alerts', desc: 'Basket generation & rebalance summaries' },
              { key: 'digest' as const, label: 'Weekly digest', desc: 'Performance recap every Sunday' },
            ].map((n) => (
              <div key={n.key} className="flex items-center justify-between py-3">
                <div>
                  <p className="text-sm font-medium text-foreground">{n.label}</p>
                  <p className="text-xs text-muted-foreground">{n.desc}</p>
                </div>
                <Toggle checked={notif[n.key]} onChange={(v) => setNotif((s) => ({ ...s, [n.key]: v }))} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Danger Zone" subtitle="Irreversible account actions" icon={<ShieldCheck className="size-4" />} />
        <div className="flex flex-col gap-3 p-5 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg bg-danger/10 text-danger">
              <IndianRupee className="size-4" />
            </span>
            <div>
              <p className="text-sm font-medium text-foreground">Reset workspace data</p>
              <p className="text-xs text-muted-foreground">Clears all baskets, journal entries, and backtests.</p>
            </div>
          </div>
          <Btn variant="outline" className="border-danger/40 text-danger hover:bg-danger/10">
            Reset workspace
          </Btn>
        </div>
      </Card>
    </div>
  )
}
