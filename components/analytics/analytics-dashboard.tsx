"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { CATEGORY_COLORS, TALENT_EMOJIS, formatDate } from "@/lib/utils"
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend
} from "recharts"
import { format, parseISO, startOfMonth, eachMonthOfInterval, subMonths } from "date-fns"
import { lv } from "date-fns/locale"
import {
  TrendingUp, Users, BookOpen, Brain, Star, Calendar, Activity
} from "lucide-react"

interface AnalyticsDashboardProps {
  children: Array<{ id: string; name: string; surname: string; group_id?: string; created_at: string }>
  observations: Array<{ id: string; category: string; talent_trait?: string; development_direction?: string; created_at: string; child_id: string }>
  aiReports: Array<{ id: string; report_type: string; created_at: string }>
  groups: Array<{ id: string; name: string }>
}

const COLORS = ["#7c6af7", "#ff8fab", "#6ecfb5", "#ffb997", "#74c0fc", "#ffd43b", "#a78bfa", "#4ade80"]

export function AnalyticsDashboard({ children, observations, aiReports, groups }: AnalyticsDashboardProps) {
  const now = new Date()
  const thisMonth = observations.filter((o) => {
    const d = parseISO(o.created_at)
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
  })

  // Monthly trend - last 6 months
  const months = eachMonthOfInterval({ start: subMonths(now, 5), end: now })
  const monthlyTrend = months.map((month) => {
    const count = observations.filter((o) => {
      const d = parseISO(o.created_at)
      return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear()
    }).length
    return {
      month: format(month, "MMM", { locale: lv }),
      novērojumi: count,
    }
  })

  // Category breakdown
  const categoryData = Object.entries(
    observations.reduce<Record<string, number>>((acc, o) => {
      acc[o.category] = (acc[o.category] || 0) + 1
      return acc
    }, {})
  )
    .sort(([, a], [, b]) => b - a)
    .slice(0, 8)
    .map(([name, value]) => ({ name: name.length > 20 ? name.slice(0, 18) + "…" : name, value, fullName: name }))

  // Talent breakdown
  const talentData = Object.entries(
    observations.reduce<Record<string, number>>((acc, o) => {
      if (o.talent_trait) acc[o.talent_trait] = (acc[o.talent_trait] || 0) + 1
      return acc
    }, {})
  ).sort(([, a], [, b]) => b - a).slice(0, 6)

  const maxTalent = Math.max(...talentData.map(([, v]) => v), 1)

  // Stats
  const stats = [
    { label: "Kopā bērni", value: children.length, icon: Users, color: "#7c6af7", bg: "bg-[#ede9ff]" },
    { label: "Kopā novērojumi", value: observations.length, icon: BookOpen, color: "#ff8fab", bg: "bg-[#fff0f5]" },
    { label: "Šis mēnesis", value: thisMonth.length, icon: Activity, color: "#6ecfb5", bg: "bg-[#e8faf5]" },
    { label: "AI atskaites", value: aiReports.length, icon: Brain, color: "#ffb997", bg: "bg-[#fff1e8]" },
    { label: "Grupas", value: groups.length, icon: Calendar, color: "#74c0fc", bg: "bg-[#e8f4ff]" },
    { label: "Vidēji / bērns", value: children.length ? Math.round(observations.length / children.length) : 0, icon: TrendingUp, color: "#ffd43b", bg: "bg-[#fff9e0]" },
  ]

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-[#3d2c1e] mb-1">Analītika</h1>
        <p className="text-[#9c8b7e]">Pārskats par pedagogu aktivitāti un bērnu attīstības tendencēm</p>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        {stats.map((s, i) => (
          <Card key={s.label} className="border-0 shadow-sm animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
            <CardContent className="p-4">
              <div className={`w-9 h-9 rounded-xl ${s.bg} flex items-center justify-center mb-2`}>
                <s.icon className="w-4 h-4" style={{ color: s.color }} />
              </div>
              <div className="text-2xl font-black text-[#3d2c1e]">{s.value}</div>
              <div className="text-xs text-[#9c8b7e] mt-0.5">{s.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Monthly trend chart */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#7c6af7]" />
              Novērojumu tendence (6 mēneši)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={monthlyTrend} margin={{ top: 5, right: 20, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f0eb" />
                <XAxis dataKey="month" tick={{ fill: "#9c8b7e", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#9c8b7e", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: "white", border: "1px solid #e8ddd5", borderRadius: "1rem" }}
                  formatter={(v) => [`${v}`, "Novērojumi"]}
                />
                <Line
                  type="monotone"
                  dataKey="novērojumi"
                  stroke="#7c6af7"
                  strokeWidth={3}
                  dot={{ fill: "#7c6af7", r: 5, strokeWidth: 0 }}
                  activeDot={{ r: 7 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Category pie */}
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#ff8fab]" />
              Kategoriju sadalījums
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categoryData.length === 0 ? (
              <div className="text-center py-8 text-[#9c8b7e]">Nav datu</div>
            ) : (
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="55%" height={180}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {categoryData.map((_, index) => (
                        <Cell
                          key={index}
                          fill={Object.values(CATEGORY_COLORS)[index % Object.values(CATEGORY_COLORS).length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "white", border: "1px solid #e8ddd5", borderRadius: "1rem" }}
                      formatter={(v, _, p) => [v, p.payload.fullName]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="flex-1 space-y-1.5">
                  {categoryData.slice(0, 5).map(({ name, value, fullName }, i) => (
                    <div key={name} className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ background: Object.values(CATEGORY_COLORS)[i % Object.values(CATEGORY_COLORS).length] }}
                      />
                      <span className="text-xs text-[#3d2c1e] truncate flex-1">{name}</span>
                      <span className="text-xs font-semibold text-[#9c8b7e]">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Talent heatmap */}
      <Card className="border-0 shadow-sm mb-6">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Star className="w-4 h-4 text-[#ffd43b] fill-current" />
            Talantu profils
          </CardTitle>
        </CardHeader>
        <CardContent>
          {talentData.length === 0 ? (
            <div className="text-center py-8 text-[#9c8b7e]">Nav datu par talantiem</div>
          ) : (
            <div className="space-y-3">
              {talentData.map(([trait, count], i) => (
                <div key={trait} className="flex items-center gap-3">
                  <span className="text-xl w-8 flex-shrink-0">{TALENT_EMOJIS[trait] ?? "✨"}</span>
                  <span className="text-sm text-[#3d2c1e] w-48 flex-shrink-0 truncate">{trait}</span>
                  <div className="flex-1">
                    <Progress value={(count / maxTalent) * 100} color={COLORS[i % COLORS.length]} />
                  </div>
                  <span className="text-sm font-semibold text-[#9c8b7e] w-6 text-right flex-shrink-0">{count}</span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Category bar chart */}
      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Novērojumi pa kategorijām</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={categoryData} margin={{ top: 5, right: 20, left: -10, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f5f0eb" />
              <XAxis
                dataKey="name"
                tick={{ fill: "#9c8b7e", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                angle={-35}
                textAnchor="end"
                interval={0}
              />
              <YAxis tick={{ fill: "#9c8b7e", fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "white", border: "1px solid #e8ddd5", borderRadius: "1rem" }}
                formatter={(v, _, p) => [v, p.payload.fullName]}
                cursor={{ fill: "#ede9ff" }}
              />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {categoryData.map((_, index) => (
                  <Cell key={index} fill={Object.values(CATEGORY_COLORS)[index % Object.values(CATEGORY_COLORS).length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  )
}
