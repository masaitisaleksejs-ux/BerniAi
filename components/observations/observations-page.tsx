"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import type { Observation } from "@/types"
import { formatRelative, CATEGORY_COLORS, TALENT_EMOJIS } from "@/lib/utils"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ObservationCard } from "./observation-card"
import { Search, Filter, BookOpen, TrendingUp, Calendar, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "@/hooks/use-toast"
import * as XLSX from "xlsx"
import { formatDate } from "@/lib/utils"

interface ObsWithChild extends Omit<Observation, "child"> {
  child?: { id: string; name: string; surname: string } | null
}

interface ObservationsPageProps {
  initialObservations: ObsWithChild[]
  children: Array<{ id: string; name: string; surname: string }>
  teacherId: string
}

export function ObservationsPage({ initialObservations, children, teacherId }: ObservationsPageProps) {
  const [search, setSearch] = useState("")
  const [filterChild, setFilterChild] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")
  const router = useRouter()

  const filtered = useMemo(() => {
    return initialObservations.filter((o) => {
      const q = search.toLowerCase()
      const matchSearch = !q || o.positive_observation.toLowerCase().includes(q) ||
        `${o.child?.name} ${o.child?.surname}`.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q)
      const matchChild = filterChild === "all" || o.child_id === filterChild
      const matchCat = filterCategory === "all" || o.category === filterCategory
      return matchSearch && matchChild && matchCat
    })
  }, [initialObservations, search, filterChild, filterCategory])

  const categories = Array.from(new Set(initialObservations.map((o) => o.category)))

  function exportToXLSX() {
    const data = filtered.map((o) => ({
      "Datums": formatDate(o.created_at),
      "Bērns": `${o.child?.name ?? ""} ${o.child?.surname ?? ""}`.trim(),
      "Kategorija": o.category,
      "Talanta pazīmes": o.talent_trait ?? "",
      "Attīstības virziens": o.development_direction ?? "",
      "Pozitīvais novērojums": o.positive_observation,
      "Attīstāmais": o.developmental_observation ?? "",
      "Pedagoga piezīme": o.teacher_note ?? "",
    }))
    const ws = XLSX.utils.json_to_sheet(data)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, "Novērojumi")
    XLSX.writeFile(wb, `novērojumi_${new Date().toISOString().slice(0, 10)}.xlsx`)
    toast({ title: "XLSX eksportēts!", variant: "success" })
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#3d2c1e] mb-1">Novērojumi</h1>
          <p className="text-[#9c8b7e]">Visi jūsu pievienotie pedagoģiskie novērojumi</p>
        </div>
        <Button variant="outline" size="sm" onClick={exportToXLSX} className="gap-2">
          <Download className="w-4 h-4" />
          Eksportēt XLSX
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9c8b7e]" />
          <Input
            placeholder="Meklēt novērojumus..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11"
          />
        </div>
        <Select value={filterChild} onValueChange={setFilterChild}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Visi bērni" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Visi bērni</SelectItem>
            {children.map((c) => (
              <SelectItem key={c.id} value={c.id}>{c.name} {c.surname}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-full sm:w-52">
            <SelectValue placeholder="Visas kategorijas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Visas kategorijas</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Count badge */}
      <div className="flex items-center gap-2 mb-4">
        <Badge variant="secondary">{filtered.length} no {initialObservations.length} novērojumiem</Badge>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <h3 className="text-lg font-bold text-[#3d2c1e] mb-2">Nav atrasts neviens novērojums</h3>
          <p className="text-[#9c8b7e]">Mēģiniet mainīt meklēšanas filtrus</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((obs) => (
            <div key={obs.id}>
              {obs.child && (
                <div
                  className="text-xs text-[#9c8b7e] font-medium px-2 mb-1 cursor-pointer hover:text-[#7c6af7] transition-colors"
                  onClick={() => router.push(`/berni/${obs.child!.id}`)}
                >
                  👶 {obs.child.name} {obs.child.surname}
                </div>
              )}
              <ObservationCard observation={obs} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
