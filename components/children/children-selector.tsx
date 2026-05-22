"use client"

import { useState, useMemo } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import type { Child, Group } from "@/types"
import { getInitials, getAge, formatDate } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { AddChildDialog } from "./add-child-dialog"
import {
  Search, Plus, Users, Baby, Star, Clock, ChevronRight,
  Filter, SortAsc
} from "lucide-react"

interface ChildrenSelectorProps {
  initialChildren: Child[]
  groups: Group[]
  teacherId: string
}

export function ChildrenSelector({ initialChildren, groups, teacherId }: ChildrenSelectorProps) {
  const [children, setChildren] = useState(initialChildren)
  const [search, setSearch] = useState("")
  const [selectedGroup, setSelectedGroup] = useState<string>("all")
  const [addOpen, setAddOpen] = useState(false)
  const router = useRouter()

  const filtered = useMemo(() => {
    return children.filter((c) => {
      const q = search.toLowerCase()
      const matchSearch = !q ||
        c.name.toLowerCase().includes(q) ||
        c.surname.toLowerCase().includes(q)
      const matchGroup = selectedGroup === "all" || c.group_id === selectedGroup
      return matchSearch && matchGroup
    })
  }, [children, search, selectedGroup])

  function handleChildAdded(child: Child) {
    setChildren((prev) => [...prev, child].sort((a, b) => a.surname.localeCompare(b.surname)))
    setAddOpen(false)
    toast({ title: "Bērns pievienots!", description: `${child.name} ${child.surname} veiksmīgi pievienots.`, variant: "success" })
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-[#3d2c1e] mb-1">Mani Bērni</h1>
          <p className="text-[#9c8b7e]">Izvēlieties bērnu, lai skatītu profilu un pievienotu novērojumus</p>
        </div>
        <Button onClick={() => setAddOpen(true)} size="lg" className="gap-2 hidden sm:flex">
          <Plus className="w-4 h-4" />
          Pievienot bērnu
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Kopā bērni", value: children.length, icon: Baby, color: "bg-[#ede9ff] text-[#7c6af7]" },
          { label: "Grupas", value: groups.length, icon: Users, color: "bg-[#e8faf5] text-[#1a6b55]" },
          { label: "Šis mēnesis", value: children.filter(c => {
            const d = new Date(c.created_at)
            const now = new Date()
            return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
          }).length, icon: Clock, color: "bg-[#fff1e8] text-[#c45a1a]" },
        ].map((stat) => (
          <Card key={stat.label} className="border-0 shadow-sm">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-black text-[#3d2c1e]">{stat.value}</div>
                <div className="text-xs text-[#9c8b7e]">{stat.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search + filters */}
      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9c8b7e]" />
          <Input
            placeholder="Meklēt bērnu..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-11"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            onClick={() => setSelectedGroup("all")}
            className={`px-4 py-2 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all ${
              selectedGroup === "all"
                ? "bg-[#7c6af7] text-white"
                : "bg-white border-2 border-[#e8ddd5] text-[#9c8b7e] hover:border-[#7c6af7]/40"
            }`}
          >
            Visas grupas
          </button>
          {groups.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGroup(g.id)}
              className={`px-4 py-2 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all ${
                selectedGroup === g.id
                  ? "bg-[#7c6af7] text-white"
                  : "bg-white border-2 border-[#e8ddd5] text-[#9c8b7e] hover:border-[#7c6af7]/40"
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      </div>

      {/* Children grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">👶</div>
          <h3 className="text-xl font-bold text-[#3d2c1e] mb-2">
            {search ? "Nav atrasts neviens bērns" : "Vēl nav bērnu"}
          </h3>
          <p className="text-[#9c8b7e] mb-6">
            {search ? "Mēģiniet mainīt meklēšanas vārdus" : "Sāciet, pievienojot pirmo bērnu"}
          </p>
          {!search && (
            <Button onClick={() => setAddOpen(true)} size="lg">
              <Plus className="w-4 h-4 mr-2" />
              Pievienot bērnu
            </Button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((child, idx) => (
            <Card
              key={child.id}
              hover
              onClick={() => router.push(`/berni/${child.id}`)}
              className="animate-fade-in cursor-pointer group"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <CardContent className="p-5">
                <div className="flex items-start gap-4">
                  <Avatar className="w-14 h-14 flex-shrink-0">
                    <AvatarImage src={child.profile_image_url} />
                    <AvatarFallback className="text-lg">
                      {getInitials(child.name, child.surname)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-[#3d2c1e] text-base leading-tight">
                      {child.name} {child.surname}
                    </div>
                    <div className="text-sm text-[#9c8b7e] mt-0.5">
                      {child.birth_date ? getAge(child.birth_date) : "Vecums nav norādīts"}
                    </div>
                    {child.group && (
                      <Badge variant="default" className="mt-2 text-xs">
                        {child.group.name}
                      </Badge>
                    )}
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#c4b4a8] group-hover:text-[#7c6af7] transition-colors flex-shrink-0 mt-1" />
                </div>

                <div className="mt-4 pt-4 border-t border-[#f5f0eb] flex items-center justify-between text-xs text-[#9c8b7e]">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Piev. {formatDate(child.created_at, "d. MMM")}
                  </div>
                  <div className="flex items-center gap-1 text-[#7c6af7] font-semibold">
                    <Star className="w-3 h-3 fill-current" />
                    Skatīt profilu
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Add card */}
          <Card
            className="border-2 border-dashed border-[#e8ddd5] bg-transparent hover:border-[#7c6af7]/50 hover:bg-[#ede9ff]/30 cursor-pointer transition-all group"
            onClick={() => setAddOpen(true)}
          >
            <CardContent className="p-5 flex flex-col items-center justify-center h-full min-h-[140px] gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#ede9ff] flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6 text-[#7c6af7]" />
              </div>
              <span className="text-sm font-semibold text-[#9c8b7e] group-hover:text-[#7c6af7]">
                Pievienot bērnu
              </span>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Mobile FAB */}
      <button
        onClick={() => setAddOpen(true)}
        className="fixed bottom-6 right-6 sm:hidden w-14 h-14 rounded-full bg-gradient-to-br from-[#7c6af7] to-[#9d8dff] text-white shadow-xl shadow-[#7c6af7]/30 flex items-center justify-center"
      >
        <Plus className="w-6 h-6" />
      </button>

      <AddChildDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        groups={groups}
        teacherId={teacherId}
        onChildAdded={handleChildAdded}
      />
    </div>
  )
}
