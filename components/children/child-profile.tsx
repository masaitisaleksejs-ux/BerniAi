"use client"

import { useState } from "react"
import Link from "next/link"
import type { Child, Observation, AIReport } from "@/types"
import { getInitials, getAge, formatDate, formatRelative, CATEGORY_COLORS, TALENT_EMOJIS } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Progress } from "@/components/ui/progress"
import { ObservationForm } from "@/components/observations/observation-form"
import { ObservationCard } from "@/components/observations/observation-card"
import { DevelopmentChart } from "@/components/analytics/development-chart"
import {
  ArrowLeft, Star, Zap, BookOpen, TrendingUp, Calendar,
  Plus, Brain, Heart, Lightbulb
} from "lucide-react"

interface ChildProfileProps {
  child: Child
  observations: Observation[]
  aiReports: AIReport[]
  teacherId: string
}

export function ChildProfile({ child, observations, aiReports, teacherId }: ChildProfileProps) {
  const [allObservations, setAllObservations] = useState(observations)
  const [showForm, setShowForm] = useState(false)

  // Stats
  const categoryStats = allObservations.reduce<Record<string, number>>((acc, o) => {
    acc[o.category] = (acc[o.category] || 0) + 1
    return acc
  }, {})

  const talentStats = allObservations.reduce<Record<string, number>>((acc, o) => {
    if (o.talent_trait) acc[o.talent_trait] = (acc[o.talent_trait] || 0) + 1
    return acc
  }, {})

  const topTalents = Object.entries(talentStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)

  const topCategories = Object.entries(categoryStats)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3)

  const totalObs = allObservations.length
  const maxCount = Math.max(...Object.values(categoryStats), 1)

  function handleObservationAdded(obs: Observation) {
    setAllObservations((prev) => [obs, ...prev])
    setShowForm(false)
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back */}
      <Link
        href="/berni"
        className="inline-flex items-center gap-2 text-[#9c8b7e] hover:text-[#7c6af7] text-sm mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Atpakaļ pie bērniem
      </Link>

      {/* Hero card */}
      <Card className="mb-6 overflow-hidden border-0 shadow-lg">
        <div className="h-3 bg-gradient-to-r from-[#7c6af7] via-[#ff8fab] to-[#6ecfb5]" />
        <CardContent className="p-6">
          <div className="flex items-start gap-5">
            <Avatar className="w-20 h-20 flex-shrink-0 text-xl shadow-md">
              <AvatarImage src={child.profile_image_url} />
              <AvatarFallback className="text-2xl">
                {getInitials(child.name, child.surname)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h1 className="text-2xl font-black text-[#3d2c1e]">
                {child.name} {child.surname}
              </h1>
              <div className="flex flex-wrap gap-2 mt-2">
                {child.birth_date && (
                  <Badge variant="secondary" className="gap-1">
                    <Calendar className="w-3 h-3" />
                    {getAge(child.birth_date)}
                  </Badge>
                )}
                {child.group && (
                  <Badge variant="default">{child.group.name}</Badge>
                )}
                <Badge variant="peach" className="gap-1">
                  <BookOpen className="w-3 h-3" />
                  {totalObs} novērojumi
                </Badge>
              </div>
              {child.notes && (
                <p className="mt-3 text-sm text-[#9c8b7e] leading-relaxed">{child.notes}</p>
              )}
            </div>
            <Button
              onClick={() => setShowForm(!showForm)}
              size="lg"
              className="gap-2 hidden sm:flex"
            >
              <Plus className="w-4 h-4" />
              Novērojums
            </Button>
          </div>

          {/* Top talents */}
          {topTalents.length > 0 && (
            <div className="mt-5 pt-5 border-t border-[#f5f0eb]">
              <div className="flex items-center gap-2 mb-3">
                <Star className="w-4 h-4 text-[#ffd43b] fill-current" />
                <span className="text-sm font-bold text-[#3d2c1e]">Galvenie talanti</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {topTalents.map(([trait, count]) => (
                  <div
                    key={trait}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-gradient-to-r from-[#ede9ff] to-[#fff0f5] border border-[#e8ddd5]"
                  >
                    <span className="text-base">{TALENT_EMOJIS[trait] ?? "✨"}</span>
                    <span className="text-xs font-semibold text-[#5a4fcf]">{trait}</span>
                    <span className="text-xs text-[#9c8b7e]">({count}×)</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Inline form */}
      {showForm && (
        <div className="mb-6 animate-fade-in">
          <ObservationForm
            childId={child.id}
            teacherId={teacherId}
            onObservationAdded={handleObservationAdded}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      <Tabs defaultValue="novērojumi" className="w-full">
        <TabsList className="w-full sm:w-auto mb-6">
          <TabsTrigger value="novērojumi" className="gap-2">
            <BookOpen className="w-4 h-4" />
            Novērojumi
          </TabsTrigger>
          <TabsTrigger value="attistiba" className="gap-2">
            <TrendingUp className="w-4 h-4" />
            Attīstība
          </TabsTrigger>
          <TabsTrigger value="atskaites" className="gap-2">
            <Brain className="w-4 h-4" />
            AI atskaites
          </TabsTrigger>
        </TabsList>

        {/* Observations tab */}
        <TabsContent value="novērojumi">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#3d2c1e]">
              Novērojumu vēsture ({allObservations.length})
            </h2>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowForm(true)}
              className="gap-2"
            >
              <Plus className="w-3 h-3" />
              Pievienot
            </Button>
          </div>
          {allObservations.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">📝</div>
              <h3 className="text-lg font-bold text-[#3d2c1e] mb-2">Nav novērojumu</h3>
              <p className="text-[#9c8b7e] mb-4">Sāciet, pievienojot pirmo novērojumu</p>
              <Button onClick={() => setShowForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Pievienot novērojumu
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {allObservations.map((obs) => (
                <ObservationCard key={obs.id} observation={obs} />
              ))}
            </div>
          )}
        </TabsContent>

        {/* Development tab */}
        <TabsContent value="attistiba">
          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            {/* Category breakdown */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-[#ffb997]" />
                  Kategoriju sadalījums
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {topCategories.length === 0 ? (
                  <p className="text-sm text-[#9c8b7e]">Nav datu</p>
                ) : (
                  Object.entries(categoryStats)
                    .sort(([, a], [, b]) => b - a)
                    .map(([cat, count]) => (
                      <div key={cat}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-[#3d2c1e] font-medium truncate pr-2">{cat}</span>
                          <span className="text-[#9c8b7e] flex-shrink-0">{count}</span>
                        </div>
                        <Progress
                          value={(count / maxCount) * 100}
                          color={CATEGORY_COLORS[cat] ?? "#7c6af7"}
                        />
                      </div>
                    ))
                )}
              </CardContent>
            </Card>

            {/* Talent traits */}
            <Card className="border-0 shadow-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Star className="w-4 h-4 text-[#ffd43b] fill-current" />
                  Talantu profils
                </CardTitle>
              </CardHeader>
              <CardContent>
                {topTalents.length === 0 ? (
                  <p className="text-sm text-[#9c8b7e]">Nav datu</p>
                ) : (
                  <div className="space-y-3">
                    {Object.entries(talentStats)
                      .sort(([, a], [, b]) => b - a)
                      .map(([trait, count]) => (
                        <div key={trait} className="flex items-center gap-3">
                          <span className="text-xl w-7 flex-shrink-0">
                            {TALENT_EMOJIS[trait] ?? "✨"}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-medium text-[#3d2c1e] truncate">{trait}</div>
                            <Progress value={(count / Math.max(...Object.values(talentStats))) * 100} color="#7c6af7" />
                          </div>
                          <span className="text-xs text-[#9c8b7e] flex-shrink-0">{count}×</span>
                        </div>
                      ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Chart */}
          <DevelopmentChart observations={allObservations} />
        </TabsContent>

        {/* AI Reports tab */}
        <TabsContent value="atskaites">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#3d2c1e]">AI ģenerētās atskaites</h2>
            <Link href={`/darbibas?child=${child.id}`}>
              <Button variant="secondary" size="sm" className="gap-2">
                <Zap className="w-3 h-3" />
                Ģenerēt jaunu
              </Button>
            </Link>
          </div>
          {aiReports.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🤖</div>
              <h3 className="text-lg font-bold text-[#3d2c1e] mb-2">Nav AI atskaišu</h3>
              <p className="text-[#9c8b7e] mb-4">Dodieties uz AI Darbības, lai ģenerētu atskaiti</p>
              <Link href={`/darbibas?child=${child.id}`}>
                <Button>
                  <Zap className="w-4 h-4 mr-2" />
                  Iet uz AI Darbībām
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {aiReports.map((report) => (
                <Card key={report.id} className="border-0 shadow-sm">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <Badge variant="default" className="mb-2">
                          {report.report_type === "monthly_summary" && "Mēneša kopsavilkums"}
                          {report.report_type === "talent_trends" && "Talantu tendences"}
                          {report.report_type === "recommendations" && "Ieteikumi"}
                          {report.report_type === "assessment" && "AI Atzinums"}
                          {report.report_type === "group_report" && "Grupas atskaite"}
                        </Badge>
                        <div className="text-xs text-[#9c8b7e]">{formatRelative(report.created_at)}</div>
                      </div>
                    </div>
                    <div
                      className="text-sm text-[#3d2c1e] leading-relaxed ai-content line-clamp-4"
                      dangerouslySetInnerHTML={{ __html: report.content.replace(/\n/g, "<br/>") }}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Mobile FAB */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-6 right-6 sm:hidden w-14 h-14 rounded-full bg-gradient-to-br from-[#7c6af7] to-[#9d8dff] text-white shadow-xl shadow-[#7c6af7]/30 flex items-center justify-center"
      >
        <Plus className="w-6 h-6" />
      </button>
    </div>
  )
}
