'use client'

import { useMemo } from 'react'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts'
import type { WeekClassification } from '@/domain/models/week-classification'

interface TrendChartProps {
  history: WeekClassification[]
  metric: 'color' | 'sleepScore' | 'confidence'
}

const colorToNumber = { green: 3, orange: 2, red: 1 }
const numberToColor = { 1: '#dc2626', 2: '#ea580c', 3: '#16a34a' }

function formatWeekLabel(weekStart: string): string {
  const d = new Date(weekStart + 'T00:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

export function TrendChart({ history, metric }: TrendChartProps) {
  const data = useMemo(() => {
    const sorted = [...history].sort((a, b) => a.weekStart.localeCompare(b.weekStart))

    return sorted.map((c) => {
      const sleepSignal = c.signals.find((s) => s.ruleId === 'sleep-score')
      const scoreMatch = sleepSignal?.label.match(/(\d+)/)
      const sleepScore = scoreMatch ? Number(scoreMatch[1]) : null

      return {
        week: formatWeekLabel(c.weekStart),
        weekStart: c.weekStart,
        colorValue: colorToNumber[c.color],
        color: c.color,
        confidence: Math.round(c.confidence * 100),
        sleepScore,
        triggeredCount: c.signals.filter((s) => s.triggered).length,
      }
    })
  }, [history])

  if (data.length < 2) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-stone-400">
          Need at least 2 weeks of data to show trends.
        </p>
      </div>
    )
  }

  if (metric === 'color') {
    return (
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
          Week color over time
        </h4>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 10, fill: '#a8a29e' }}
                axisLine={{ stroke: '#d6d3d1' }}
              />
              <YAxis
                domain={[0.5, 3.5]}
                ticks={[1, 2, 3]}
                tickFormatter={(v: number) =>
                  v === 3 ? 'Green' : v === 2 ? 'Orange' : 'Red'
                }
                tick={{ fontSize: 10, fill: '#a8a29e' }}
                axisLine={{ stroke: '#d6d3d1' }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.[0]) return null
                  const d = payload[0].payload
                  return (
                    <div className="bg-white border border-stone-200 rounded-lg shadow-sm p-2 text-xs">
                      <p className="font-medium">{d.week}</p>
                      <p className="capitalize">{d.color} week</p>
                      <p>{d.triggeredCount} signals active</p>
                    </div>
                  )
                }}
              />
              <ReferenceLine y={2} stroke="#f59e0b" strokeDasharray="3 3" strokeOpacity={0.5} />
              <Area
                type="stepAfter"
                dataKey="colorValue"
                stroke="#78716c"
                strokeWidth={2}
                fill="url(#colorGradient)"
                dot={(props: Record<string, unknown>) => {
                  const { cx, cy, payload } = props as { cx: number; cy: number; payload: { color: string } }
                  const fill =
                    numberToColor[
                      colorToNumber[payload.color as keyof typeof colorToNumber] as keyof typeof numberToColor
                    ] ?? '#78716c'
                  return <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={4} fill={fill} stroke="white" strokeWidth={2} />
                }}
              />
              <defs>
                <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#78716c" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#78716c" stopOpacity={0.02} />
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    )
  }

  if (metric === 'sleepScore') {
    const hasScores = data.some((d) => d.sleepScore != null)
    if (!hasScores) {
      return (
        <div className="text-center py-8">
          <p className="text-sm text-stone-400">No sleep score data available.</p>
        </div>
      )
    }

    return (
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
          Average sleep score
        </h4>
        <div className="h-48">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
              <XAxis
                dataKey="week"
                tick={{ fontSize: 10, fill: '#a8a29e' }}
                axisLine={{ stroke: '#d6d3d1' }}
              />
              <YAxis
                domain={[40, 100]}
                tick={{ fontSize: 10, fill: '#a8a29e' }}
                axisLine={{ stroke: '#d6d3d1' }}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.[0]) return null
                  const d = payload[0].payload
                  return (
                    <div className="bg-white border border-stone-200 rounded-lg shadow-sm p-2 text-xs">
                      <p className="font-medium">{d.week}</p>
                      <p>Sleep score: {d.sleepScore ?? 'N/A'}</p>
                    </div>
                  )
                }}
              />
              <ReferenceLine y={65} stroke="#16a34a" strokeDasharray="3 3" strokeOpacity={0.5} label={{ value: '65', fontSize: 10, fill: '#16a34a' }} />
              <ReferenceLine y={60} stroke="#ea580c" strokeDasharray="3 3" strokeOpacity={0.5} label={{ value: '60', fontSize: 10, fill: '#ea580c' }} />
              <Area
                type="monotone"
                dataKey="sleepScore"
                stroke="#6366f1"
                strokeWidth={2}
                fill="url(#sleepGradient)"
                connectNulls
                dot={{ r: 3, fill: '#6366f1', stroke: 'white', strokeWidth: 2 }}
              />
              <defs>
                <linearGradient id="sleepGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                </linearGradient>
              </defs>
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    )
  }

  // confidence
  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold text-stone-500 uppercase tracking-wide">
        Data completeness
      </h4>
      <div className="h-48">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
            <XAxis
              dataKey="week"
              tick={{ fontSize: 10, fill: '#a8a29e' }}
              axisLine={{ stroke: '#d6d3d1' }}
            />
            <YAxis
              domain={[0, 100]}
              tickFormatter={(v: number) => `${v}%`}
              tick={{ fontSize: 10, fill: '#a8a29e' }}
              axisLine={{ stroke: '#d6d3d1' }}
            />
            <Area
              type="monotone"
              dataKey="confidence"
              stroke="#78716c"
              strokeWidth={2}
              fill="url(#confGradient)"
              dot={{ r: 3, fill: '#78716c', stroke: 'white', strokeWidth: 2 }}
            />
            <defs>
              <linearGradient id="confGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#78716c" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#78716c" stopOpacity={0.02} />
              </linearGradient>
            </defs>
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
