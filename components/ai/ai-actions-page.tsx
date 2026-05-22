"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import type { Child } from "@/types"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { AIResultModal } from "./ai-result-modal"
import { toast } from "@/hooks/use-toast"
import { getInitials } from "@/lib/utils"
import {
  FileText, TrendingUp, Lightbulb, Award, BarChart2,
  Sparkles, ArrowRight, Zap, Brain, ChevronDown
} from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface SimpleChild {
  id: string
  name: string
  surname: string
  group?: { name: string } | null
}

interface SimpleGroup {
  id: string
  name: string
}

interface AIActionsPageProps {
  children: SimpleChild[]
  groups: SimpleGroup[]
  isAdmin: boolean
  teacherId: string
}

const AI_ACTIONS = [
  {
    id: "monthly_summary",
    icon: FileText,
    emoji: "📋",
    title: "Mēneša kopsavilkums",
    description: "Ģenerē detalizētu mēneša kopsavilkumu par bērna attīstību, stiprajām pusēm un progresu.",
    color: "#7c6af7",
    bg: "from-[#ede9ff] to-[#f0eeff]",
    border: "border-[#7c6af7]/20",
    forChild: true,
    forGroup: false,
    adminOnly: false,
  },
  {
    id: "talent_trends",
    icon: TrendingUp,
    emoji: "🌟",
    title: "Talantu tendences",
    description: "Analizē bērna talantus, atklāj slēptās stiprās puses un sniedz talantu klāsteru analīzi.",
    color: "#ffb997",
    bg: "from-[#fff1e8] to-[#fff5f0]",
    border: "border-[#ffb997]/30",
    forChild: true,
    forGroup: false,
    adminOnly: false,
  },
  {
    id: "recommendations",
    icon: Lightbulb,
    emoji: "💡",
    title: "Individuālie ieteikumi",
    description: "Personalizēti ieteikumi pedagogam, vecākiem, logopēdam un sporta pedagogam.",
    color: "#6ecfb5",
    bg: "from-[#e8faf5] to-[#edfaf7]",
    border: "border-[#6ecfb5]/30",
    forChild: true,
    forGroup: false,
    adminOnly: false,
  },
  {
    id: "assessment",
    icon: Award,
    emoji: "📝",
    title: "AI Atzinums",
    description: "Profesionāls bērna attīstības atzinums ar skolas gatavības novērtējumu. Eksportējams Word/PDF formātā.",
    color: "#ff8fab",
    bg: "from-[#fff0f5] to-[#fff5f8]",
    border: "border-[#ff8fab]/30",
    forChild: true,
    forGroup: false,
    adminOnly: false,
  },
  {
    id: "group_report",
    icon: BarChart2,
    emoji: "📊",
    title: "Kopsavilkuma atskaite vadībai",
    description: "Grupas analītika vadībai ar attīstības riska signāliem, tendencēm un statistiku.",
    color: "#74c0fc",
    bg: "from-[#e8f4ff] to-[#eef6ff]",
    border: "border-[#74c0fc]/30",
    forChild: false,
    forGroup: true,
    adminOnly: false,
  },
]

export function AIActionsPage({ children, groups, isAdmin, teacherId }: AIActionsPageProps) {
  const searchParams = useSearchParams()
  const [selectedChild, setSelectedChild] = useState<string>(searchParams.get("child") ?? "")
  const [selectedGroup, setSelectedGroup] = useState<string>("")
  const [loading, setLoading] = useState<string | null>(null)
  const [result, setResult] = useState<{ type: string; content: string; childId?: string; groupId?: string } | null>(null)

  const autoAction = searchParams.get("action")
  const childInfo = children.find((c) => c.id === selectedChild)

  async function runAction(actionId: string) {
    if (AI_ACTIONS.find((a) => a.id === actionId)?.forGroup && !selectedGroup) {
      toast({ title: "Izvēlieties grupu", description: "Lūdzu izvēlieties grupu šai darbībai", variant: "error" })
      return
    }
    if (AI_ACTIONS.find((a) => a.id === actionId)?.forChild && !selectedChild) {
      toast({ title: "Izvēlieties bērnu", description: "Lūdzu izvēlieties bērnu šai darbībai", variant: "error" })
      return
    }

    setLoading(actionId)
    try {
      const res = await fetch("/api/ai/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: actionId,
          childId: selectedChild || undefined,
          groupId: selectedGroup || undefined,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? "Kļūda ģenerējot")
      setResult({ type: actionId, content: data.content, childId: selectedChild, groupId: selectedGroup })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Kļūda"
      toast({ title: "AI kļūda", description: msg, variant: "error" })
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 rounded-3xl bg-gradient-to-br from-[#7c6af7] to-[#9d8dff] flex items-center justify-center shadow-lg">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[#3d2c1e]">AI Darbības</h1>
            <p className="text-[#9c8b7e] text-sm">Ģenerējiet AI vadītus ieskatus un atskaites</p>
          </div>
        </div>
      </div>

      {/* Selectors */}
      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <Label className="mb-2 block">Bērns (individuālajām darbībām)</Label>
            <Select value={selectedChild} onValueChange={setSelectedChild}>
              <SelectTrigger className="h-14 rounded-2xl bg-[#fef9f5]">
                {selectedChild && childInfo ? (
                  <div className="flex items-center gap-3">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="text-xs">
                        {getInitials(childInfo.name, childInfo.surname)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-left">
                      <div className="font-semibold text-sm">{childInfo.name} {childInfo.surname}</div>
                      {childInfo.group && <div className="text-xs text-[#9c8b7e]">{childInfo.group.name}</div>}
                    </div>
                  </div>
                ) : (
                  <SelectValue placeholder="Izvēlēties bērnu..." />
                )}
              </SelectTrigger>
              <SelectContent>
                {children.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{c.name} {c.surname}</span>
                      {c.group && <span className="text-xs text-[#9c8b7e]">— {c.group.name}</span>}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardContent className="p-5">
            <Label className="mb-2 block">Grupa (grupas atskaites)</Label>
            <Select value={selectedGroup} onValueChange={setSelectedGroup}>
              <SelectTrigger className="h-14 rounded-2xl bg-[#fef9f5]">
                <SelectValue placeholder="Izvēlēties grupu..." />
              </SelectTrigger>
              <SelectContent>
                {groups.map((g) => (
                  <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>
      </div>

      {/* Action cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {AI_ACTIONS.filter((a) => !a.adminOnly || isAdmin).map((action, idx) => (
          <Card
            key={action.id}
            className={`border-2 ${action.border} shadow-sm overflow-hidden animate-fade-in`}
            style={{ animationDelay: `${idx * 80}ms` }}
          >
            <div className={`h-2 bg-gradient-to-r ${action.bg.replace("from-", "from-").replace("to-", "to-")}`}
              style={{ background: `linear-gradient(90deg, ${action.color}60, ${action.color}30)` }}
            />
            <CardContent className="p-5">
              <div className="mb-4">
                <div className="flex items-start justify-between mb-3">
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                    style={{ background: `${action.color}20` }}
                  >
                    {action.emoji}
                  </div>
                  {action.adminOnly && (
                    <Badge variant="secondary" className="text-xs">Admins</Badge>
                  )}
                </div>
                <h3 className="font-bold text-[#3d2c1e] mb-1">{action.title}</h3>
                <p className="text-sm text-[#9c8b7e] leading-relaxed">{action.description}</p>
              </div>

              <div className="flex items-center gap-2 text-xs text-[#9c8b7e] mb-4">
                {action.forChild && (
                  <Badge variant="outline" className="text-xs">👶 Bērnam</Badge>
                )}
                {action.forGroup && (
                  <Badge variant="outline" className="text-xs">👥 Grupai</Badge>
                )}
              </div>

              <Button
                onClick={() => runAction(action.id)}
                loading={loading === action.id}
                className="w-full gap-2"
                style={
                  loading !== action.id
                    ? { background: `linear-gradient(135deg, ${action.color}, ${action.color}cc)` }
                    : undefined
                }
                disabled={
                  (action.forChild && !selectedChild) ||
                  (action.forGroup && !selectedGroup && groups.length > 0)
                }
              >
                {loading !== action.id && <Sparkles className="w-4 h-4" />}
                Ģenerēt
                {loading !== action.id && <ArrowRight className="w-4 h-4" />}
              </Button>

              {action.forChild && !selectedChild && (
                <p className="text-xs text-[#9c8b7e] text-center mt-2">
                  Izvēlieties bērnu augšā
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* AI safety note */}
      <Card className="mt-6 border-0 bg-[#f5f0eb]">
        <CardContent className="p-4 flex items-start gap-3">
          <Brain className="w-5 h-5 text-[#9c8b7e] flex-shrink-0 mt-0.5" />
          <div className="text-xs text-[#9c8b7e]">
            <span className="font-semibold">AI drošība:</span> Visi AI ģenerētie teksti balstās tikai uz faktiskiem novērojumiem.
            Sistēma nekad nepiedomā faktus. Ja datu ir maz, AI norādīs par nepietiekamu informāciju.
          </div>
        </CardContent>
      </Card>

      {/* Result modal */}
      {result && (
        <AIResultModal
          open={!!result}
          onClose={() => setResult(null)}
          type={result.type}
          content={result.content}
          childId={result.childId}
          groupId={result.groupId}
        />
      )}
    </div>
  )
}
