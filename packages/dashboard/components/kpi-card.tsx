import type { ReactNode } from 'react'
import { Card, Delta } from '@/components/kit'
import { Sparkline } from '@/components/charts'
import { cn } from '@/lib/utils'

export function KpiCard({
  label,
  value,
  sub,
  delta,
  icon,
  spark,
  sparkColor = 'var(--chart-1)',
  accent,
}: {
  label: string
  value: ReactNode
  sub?: ReactNode
  delta?: number
  icon?: ReactNode
  spark?: { x: number; y: number }[]
  sparkColor?: string
  accent?: 'success' | 'danger' | 'primary' | 'warning'
}) {
  const accentText = accent
    ? {
        success: 'text-success',
        danger: 'text-danger',
        primary: 'text-primary',
        warning: 'text-warning',
      }[accent]
    : 'text-foreground'
  return (
    <Card className="flex flex-col justify-between p-4">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          {icon ? (
            <span className="flex size-8 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
              {icon}
            </span>
          ) : null}
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
        </div>
        {typeof delta === 'number' ? <Delta value={delta} /> : null}
      </div>
      <div className="mt-3">
        <p className={cn('text-2xl font-semibold tracking-tight tabular-nums', accentText)}>
          {value}
        </p>
        {sub ? <p className="mt-0.5 text-xs text-muted-foreground">{sub}</p> : null}
      </div>
      {spark ? (
        <div className="mt-2 -mb-1">
          <Sparkline data={spark} color={sparkColor} height={40} />
        </div>
      ) : null}
    </Card>
  )
}
