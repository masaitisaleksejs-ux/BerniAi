"use client"

import { useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { Child, Group } from "@/types"
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/hooks/use-toast"
import { Baby, Plus } from "lucide-react"

interface AddChildDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  groups: Group[]
  teacherId: string
  onChildAdded: (child: Child) => void
}

export function AddChildDialog({ open, onOpenChange, groups, teacherId, onChildAdded }: AddChildDialogProps) {
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: "", surname: "", birth_date: "", group_id: "", notes: ""
  })
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.surname.trim()) {
      toast({ title: "Kļūda", description: "Lūdzu ievadiet vārdu un uzvārdu", variant: "error" })
      return
    }
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("children")
        .insert({
          name: form.name.trim(),
          surname: form.surname.trim(),
          birth_date: form.birth_date || null,
          group_id: form.group_id || null,
          notes: form.notes.trim() || null,
          teacher_id: teacherId,
        })
        .select("*, group:groups(id, name)")
        .single()
      if (error) throw error
      onChildAdded(data as Child)
      setForm({ name: "", surname: "", birth_date: "", group_id: "", notes: "" })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Kļūda saglabājot"
      toast({ title: "Kļūda", description: msg, variant: "error" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#ede9ff] flex items-center justify-center">
              <Baby className="w-5 h-5 text-[#7c6af7]" />
            </div>
            <DialogTitle>Pievienot jaunu bērnu</DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Vārds *</Label>
              <Input
                placeholder="Jānis"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Uzvārds *</Label>
              <Input
                placeholder="Bērziņš"
                value={form.surname}
                onChange={(e) => setForm({ ...form, surname: e.target.value })}
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Dzimšanas datums</Label>
            <Input
              type="date"
              value={form.birth_date}
              onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
              max={new Date().toISOString().split("T")[0]}
            />
          </div>

          {groups.length > 0 && (
            <div className="space-y-1.5">
              <Label>Grupa</Label>
              <Select
                value={form.group_id}
                onValueChange={(v) => setForm({ ...form, group_id: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Izvēlēties grupu" />
                </SelectTrigger>
                <SelectContent>
                  {groups.map((g) => (
                    <SelectItem key={g.id} value={g.id}>{g.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-1.5">
            <Label>Piezīmes (neobligāti)</Label>
            <Textarea
              placeholder="Īpaša informācija par bērnu..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="min-h-[80px]"
            />
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Atcelt
            </Button>
            <Button type="submit" loading={loading} className="gap-2">
              <Plus className="w-4 h-4" />
              Pievienot
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
