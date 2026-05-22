"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User, Group } from "@/types"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { toast } from "@/hooks/use-toast"
import { getInitials } from "@/lib/utils"
import {
  User as UserIcon, Users, Shield, Plus, Trash2, Settings,
  Building, Save, ChevronRight
} from "lucide-react"

interface SettingsPageProps {
  profile: User
  groups: Group[]
}

export function SettingsPage({ profile, groups: initialGroups }: SettingsPageProps) {
  const [saving, setSaving] = useState(false)
  const [groups, setGroups] = useState(initialGroups)
  const [newGroupName, setNewGroupName] = useState("")
  const [addingGroup, setAddingGroup] = useState(false)
  const [form, setForm] = useState({
    full_name: profile.full_name ?? "",
  })
  const supabase = createClient()

  async function saveProfile() {
    setSaving(true)
    try {
      const { error } = await supabase
        .from("users")
        .update({ full_name: form.full_name })
        .eq("id", profile.id)
      if (error) throw error
      toast({ title: "Profils saglabāts!", variant: "success" })
    } catch (err: unknown) {
      toast({ title: "Kļūda", description: (err as Error).message, variant: "error" })
    } finally {
      setSaving(false)
    }
  }

  async function addGroup() {
    if (!newGroupName.trim()) return
    setAddingGroup(true)
    try {
      const { data, error } = await supabase
        .from("groups")
        .insert({ name: newGroupName.trim(), teacher_id: profile.id })
        .select()
        .single()
      if (error) throw error
      setGroups((prev) => [...prev, data as Group])
      setNewGroupName("")
      toast({ title: "Grupa pievienota!", variant: "success" })
    } catch (err: unknown) {
      toast({ title: "Kļūda", description: (err as Error).message, variant: "error" })
    } finally {
      setAddingGroup(false)
    }
  }

  async function deleteGroup(id: string) {
    if (!confirm("Dzēst šo grupu?")) return
    try {
      const { error } = await supabase.from("groups").delete().eq("id", id)
      if (error) throw error
      setGroups((prev) => prev.filter((g) => g.id !== id))
      toast({ title: "Grupa dzēsta", variant: "info" })
    } catch (err: unknown) {
      toast({ title: "Kļūda", description: (err as Error).message, variant: "error" })
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-black text-[#3d2c1e] mb-1">Iestatījumi</h1>
        <p className="text-[#9c8b7e]">Pārvaldiet savu profilu un darba grupu struktūru</p>
      </div>

      {/* Profile card */}
      <Card className="border-0 shadow-sm mb-6">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-[#7c6af7]" />
            Profila informācija
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="w-16 h-16">
              <AvatarFallback className="text-xl">
                {getInitials(profile.full_name || profile.email)}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-bold text-[#3d2c1e]">{profile.full_name || "Nav norādīts"}</div>
              <div className="text-sm text-[#9c8b7e]">{profile.email}</div>
              <Badge variant="default" className="mt-1">
                {profile.role === "admin" ? "Administrators" : "Pedagogs"}
              </Badge>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Vārds Uzvārds</Label>
            <Input
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="Piem.: Ilze Bērziņa"
            />
          </div>

          <div className="space-y-1.5">
            <Label>E-pasta adrese</Label>
            <Input value={profile.email} disabled className="bg-[#f5f0eb] cursor-not-allowed" />
            <p className="text-xs text-[#9c8b7e]">E-pastu nevar mainīt</p>
          </div>

          <Button onClick={saveProfile} loading={saving} className="gap-2">
            <Save className="w-4 h-4" />
            Saglabāt profilu
          </Button>
        </CardContent>
      </Card>

      {/* Groups management */}
      <Card className="border-0 shadow-sm mb-6">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Users className="w-4 h-4 text-[#ff8fab]" />
            Grupas ({groups.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {groups.length === 0 ? (
            <div className="text-center py-6 text-[#9c8b7e]">
              <div className="text-3xl mb-2">👥</div>
              <p>Vēl nav izveidotas grupas</p>
            </div>
          ) : (
            <div className="space-y-2">
              {groups.map((g) => (
                <div
                  key={g.id}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#f5f0eb]"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-[#ede9ff] flex items-center justify-center">
                      <Users className="w-4 h-4 text-[#7c6af7]" />
                    </div>
                    <span className="font-medium text-[#3d2c1e] text-sm">{g.name}</span>
                  </div>
                  <button
                    onClick={() => deleteGroup(g.id)}
                    className="p-1.5 rounded-xl text-[#9c8b7e] hover:bg-red-100 hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <Input
              placeholder="Jaunas grupas nosaukums..."
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addGroup()}
            />
            <Button onClick={addGroup} loading={addingGroup} className="gap-1 flex-shrink-0">
              <Plus className="w-4 h-4" />
              Pievienot
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Info card */}
      <Card className="border-0 bg-[#ede9ff]">
        <CardContent className="p-5 flex items-start gap-3">
          <Shield className="w-5 h-5 text-[#7c6af7] flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-[#5a4fcf] mb-1">Datu drošība</div>
            <p className="text-sm text-[#7c6af7]/80">
              Visi bērnu dati tiek glabāti droši Supabase platformā ar rindu līmeņa drošību (RLS).
              Katrs pedagogs redz tikai savus datus. Dati netiek izmantoti AI modeļu apmācībai.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
