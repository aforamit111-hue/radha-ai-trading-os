'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid,
  RadialBar,
  RadialBarChart,
} from 'recharts'

const axisStyle = { fontSize: 11, fill: 'var(--muted-foreground)' }

const tooltipStyle = {
  contentStyle: {
    background: 'var(--popover)',
    border: '1px solid var(--border)',
    borderRadius: 12,
    fontSize: 12,
    color: 'var(--popover-foreground)',
    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
  },
  labelStyle: { color: 'var(--muted-foreground)', marginBottom: 4 },
  itemStyle: { color: 'var(--popover-foreground)' },
}

export function Sparkline({
  data,
  color = 'var(--chart-1)',
  height = 44,
}: {
  data: { x: number; y: number }[]
  color?: string
  height?: number
}) {
  const id = `spark-${color.replace(/[^a-z0-9]/gi, '')}`
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 2, right: 0, bottom: 0, left: 0 }}>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.35} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area
          type="monotone"
          dataKey="y"
          stroke={color}
          strokeWidth={2}
          fill={`url(#${id})`}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function EquityCurve({
  data,
  height = 300,
}: {
  data: { month: string; strategy: number; benchmark: number }[]
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -8 }}>
        <defs>
          <linearGradient id="eq" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
            <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="month" tick={axisStyle} tickLine={false} axisLine={false} interval={9} />
        <YAxis
          tick={axisStyle}
          tickLine={false}
          axisLine={false}
          width={54}
          tickFormatter={(v) => `${(v / 100000).toFixed(0)}L`}
        />
        <Tooltip {...tooltipStyle} formatter={(v) => `₹${Number(v).toLocaleString('en-IN')}`} />
        <Area
          type="monotone"
          dataKey="benchmark"
          stroke="var(--muted-foreground)"
          strokeWidth={1.5}
          strokeDasharray="4 4"
          fill="none"
          isAnimationActive={false}
        />
        <Area
          type="monotone"
          dataKey="strategy"
          stroke="var(--chart-1)"
          strokeWidth={2.5}
          fill="url(#eq)"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function DrawdownChart({
  data,
  height = 200,
}: {
  data: { month: string; dd: number }[]
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -8 }}>
        <defs>
          <linearGradient id="dd" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--danger)" stopOpacity={0} />
            <stop offset="100%" stopColor="var(--danger)" stopOpacity={0.35} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="month" tick={axisStyle} tickLine={false} axisLine={false} interval={9} />
        <YAxis tick={axisStyle} tickLine={false} axisLine={false} width={40} tickFormatter={(v) => `${v}%`} />
        <Tooltip {...tooltipStyle} formatter={(v) => `${Number(v).toFixed(1)}%`} />
        <Area type="monotone" dataKey="dd" stroke="var(--danger)" strokeWidth={2} fill="url(#dd)" isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function ReturnBars({
  data,
  dataKey = 'ret',
  height = 240,
}: {
  data: Array<Record<string, string | number>>
  dataKey?: string
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -12 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey={data[0]?.month ? 'month' : 'year'} tick={axisStyle} tickLine={false} axisLine={false} />
        <YAxis tick={axisStyle} tickLine={false} axisLine={false} width={40} tickFormatter={(v) => `${v}%`} />
        <Tooltip {...tooltipStyle} cursor={{ fill: 'var(--secondary)', opacity: 0.4 }} formatter={(v) => `${Number(v)}%`} />
        <Bar dataKey={dataKey} radius={[6, 6, 0, 0]}>
          {data.map((d, i) => (
            <Cell key={i} fill={Number(d[dataKey]) >= 0 ? 'var(--chart-2)' : 'var(--danger)'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}

export function GroupedBars({
  data,
  height = 260,
}: {
  data: { year: string; strategy: number; benchmark: number }[]
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -12 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis dataKey="year" tick={axisStyle} tickLine={false} axisLine={false} />
        <YAxis tick={axisStyle} tickLine={false} axisLine={false} width={40} tickFormatter={(v) => `${v}%`} />
        <Tooltip {...tooltipStyle} cursor={{ fill: 'var(--secondary)', opacity: 0.4 }} formatter={(v) => `${Number(v)}%`} />
        <Bar dataKey="benchmark" fill="var(--muted-foreground)" radius={[6, 6, 0, 0]} />
        <Bar dataKey="strategy" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function Donut({
  data,
  height = 240,
  inner = 58,
  outer = 88,
}: {
  data: { name: string; value: number; fill: string }[]
  height?: number
  inner?: number
  outer?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          innerRadius={inner}
          outerRadius={outer}
          paddingAngle={2}
          stroke="var(--card)"
          strokeWidth={2}
          isAnimationActive={false}
        >
          {data.map((d, i) => (
            <Cell key={i} fill={d.fill} />
          ))}
        </Pie>
        <Tooltip {...tooltipStyle} formatter={(v, n) => [`${Number(v)}%`, n as string]} />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function Gauge({
  value,
  height = 180,
  color = 'var(--chart-1)',
}: {
  value: number
  height?: number
  color?: string
}) {
  const data = [{ name: 'score', value, fill: color }]
  return (
    <ResponsiveContainer width="100%" height={height}>
      <RadialBarChart
        innerRadius="70%"
        outerRadius="100%"
        data={data}
        startAngle={220}
        endAngle={-40}
      >
        <RadialBar background={{ fill: 'var(--secondary)' }} dataKey="value" cornerRadius={12} />
      </RadialBarChart>
    </ResponsiveContainer>
  )
}

export function MiniLine({
  data,
  color = 'var(--chart-1)',
  height = 60,
}: {
  data: { x: number; y: number }[]
  color?: string
  height?: number
}) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data}>
        <Line type="monotone" dataKey="y" stroke={color} strokeWidth={2} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  )
}
