"use client"

import type { Observation } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp } from "lucide-react"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line
} from "recharts"
import { format, parseISO, startOfMonth } from "date-fns"
import { lv } from "date-fns/locale"

interface DevelopmentChartProps {
  observations: Observation[]
}

export function DevelopmentChart({ observations }: DevelopmentChartProps) {
  // Monthly trend data
  const monthlyData = observations.reduce<Record<string, number>>((acc, obs) => {
    const month = format(parseISO(obs.created_at), "MMM yyyy", { locale: lv })
    acc[month] = (acc[month] || 0) + 1
    return acc
  }, {})

  const chartData = Object.entries(monthlyData)
    .slice(-6)
    .map(([month, count]) => ({ month, count }))

  if (observations.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-8 text-center">
          <div className="text-4xl mb-3">📊</div>
          <p className="text-[#9c8b7e]">Nav pietiekami datu grafikiem</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-[#6ecfb5]" />
          Novērojumu tendence pa mēnešiem
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={chartData} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f5f0eb" />
            <XAxis
              dataKey="month"
              tick={{ fill: "#9c8b7e", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#9c8b7e", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              contentStyle={{
                background: "white",
                border: "1px solid #e8ddd5",
                borderRadius: "1rem",
                boxShadow: "0 4px 20px rgba(124,106,247,0.1)",
              }}
              cursor={{ fill: "#ede9ff" }}
              formatter={(v) => [`${v} novērojumi`, ""]}
            />
            <Bar
              dataKey="count"
              fill="url(#barGradient)"
              radius={[8, 8, 0, 0]}
            />
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7c6af7" />
                <stop offset="100%" stopColor="#9d8dff" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
