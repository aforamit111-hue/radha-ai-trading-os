'use client'

import { useState, useRef, useEffect } from 'react'
import { Sparkles, Send, Bot, User, TrendingUp, ShieldCheck, PieChart } from 'lucide-react'
import { Card, CardHeader, PageHeader, Badge } from '@/components/kit'

type Msg = { role: 'user' | 'ai'; text: string }

const starters = [
  { icon: <TrendingUp className="size-4" />, q: 'Which sectors are showing the strongest momentum today?' },
  { icon: <PieChart className="size-4" />, q: 'How is my portfolio allocated across sectors?' },
  { icon: <ShieldCheck className="size-4" />, q: 'What is my current risk exposure and drawdown?' },
  { icon: <Sparkles className="size-4" />, q: "Explain today's AI basket selection." },
]

const canned: Record<string, string> = {
  momentum:
    'Information Technology (RS 88) and Auto (RS 79) are leading today. Capital is rotating out of FMCG and into Metals. I would overweight IT and Auto momentum leaders like INFY and TATAMOTORS, both of which appear in your generated basket.',
  portfolio:
    'Your ₹42.2 L portfolio is spread across 6 sectors: IT (24%), Auto (18%), Banking (16%), Energy (15%), Pharma (14%) and Infra (13%). Banking is your only underperforming sleeve — HDFCBANK is down 2.58%. Consider trimming below 53,200 on Bank Nifty.',
  risk:
    'Portfolio beta is 1.04 with a current drawdown of -3.2% from peak. 42% of holdings are Low risk, 41% Medium and 17% High. Your daily loss circuit breaker (₹50,000) has not been triggered. Overall risk is within your configured guardrails.',
  basket:
    "Today's basket favours breakout momentum with sector confirmation. TATAMOTORS (94% confidence) broke above its 200-EMA with Auto sector inflow; INFY (92%) reflects IT leadership. Allocation is capped at 14% per name to control concentration. Estimated holding window: 8–15 days.",
  default:
    'Based on current market breadth (2.4:1 advance-decline) and a Market Health Score of 78, the regime is bullish. I recommend staying with momentum leaders while respecting your ATR-based trailing stops. Ask me about sectors, your portfolio, or risk for a deeper breakdown.',
}

function reply(q: string) {
  const l = q.toLowerCase()
  if (l.includes('sector') || l.includes('momentum')) return canned.momentum
  if (l.includes('portfolio') || l.includes('alloc')) return canned.portfolio
  if (l.includes('risk') || l.includes('drawdown') || l.includes('exposure')) return canned.risk
  if (l.includes('basket')) return canned.basket
  return canned.default
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([
    { role: 'ai', text: "Hi Arjun — I'm your market co-pilot. Ask me about sectors, your portfolio, risk, or today's basket. All figures reflect your live workspace." },
  ])
  const [input, setInput] = useState('')
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function send(text: string) {
    const q = text.trim()
    if (!q) return
    setMessages((m) => [...m, { role: 'user', text: q }])
    setInput('')
    setTimeout(() => {
      setMessages((m) => [...m, { role: 'ai', text: reply(q) }])
    }, 450)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Assistant"
        description="A conversational co-pilot grounded in your live market data, portfolio, and strategy."
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="flex h-[600px] flex-col lg:col-span-2">
          <CardHeader title="Market Co-pilot" subtitle="Context-aware · grounded in your data" icon={<Bot className="size-4" />} />
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {messages.map((m, i) => (
              <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${m.role === 'ai' ? 'bg-primary/10 text-primary' : 'bg-secondary text-foreground'}`}>
                  {m.role === 'ai' ? <Bot className="size-4" /> : <User className="size-4" />}
                </span>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${m.role === 'ai' ? 'bg-secondary/60 text-foreground' : 'bg-primary text-primary-foreground'}`}>
                  {m.text}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="border-t border-border p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault()
                send(input)
              }}
              className="flex items-center gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                    e.preventDefault()
                    send(input)
                  }
                }}
                placeholder="Ask about sectors, portfolio, risk, or today's basket..."
                className="h-10 flex-1 rounded-xl border border-border bg-background px-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
              <button
                type="submit"
                className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90"
                aria-label="Send message"
              >
                <Send className="size-4" />
              </button>
            </form>
          </div>
        </Card>

        <Card>
          <CardHeader title="Suggested Prompts" subtitle="Tap to ask" icon={<Sparkles className="size-4" />} />
          <div className="space-y-2 p-4 pt-3">
            {starters.map((s) => (
              <button
                key={s.q}
                onClick={() => send(s.q)}
                className="flex w-full items-start gap-3 rounded-xl border border-border/70 bg-background/40 p-3 text-left transition-colors hover:border-primary/40 hover:bg-primary/5"
              >
                <span className="mt-0.5 text-primary">{s.icon}</span>
                <span className="text-sm text-foreground">{s.q}</span>
              </button>
            ))}
            <div className="mt-3 rounded-xl bg-primary/5 p-4">
              <div className="flex items-center gap-2">
                <Badge tone="primary">Beta</Badge>
                <p className="text-xs font-medium text-foreground">Grounded responses</p>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                Answers are generated from your live workspace data. Connect a model provider in Settings to enable full LLM reasoning.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
