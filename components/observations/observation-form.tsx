"use client"

import { useState, useRef, useCallback } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { createClient } from "@/lib/supabase/client"
import type { Observation } from "@/types"
import { OBSERVATION_CATEGORIES, TALENT_TRAITS, DEVELOPMENT_DIRECTIONS } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Mic, MicOff, Square, Sparkles, Save, X, Loader2 } from "lucide-react"

const schema = z.object({
  category: z.string().min(1, "Izvēlieties kategoriju"),
  talent_trait: z.string().optional(),
  development_direction: z.string().optional(),
  positive_observation: z.string().min(10, "Lūdzu aprakstiet novērojumu (min. 10 rakstzīmes)"),
  developmental_observation: z.string().optional(),
  teacher_note: z.string().optional(),
})

type FormData = z.infer<typeof schema>

interface ObservationFormProps {
  childId: string
  teacherId: string
  onObservationAdded: (obs: Observation) => void
  onCancel?: () => void
}

export function ObservationForm({ childId, teacherId, onObservationAdded, onCancel }: ObservationFormProps) {
  const [saving, setSaving] = useState(false)
  const [recording, setRecording] = useState(false)
  const [transcribing, setTranscribing] = useState(false)
  const [cleaningAI, setCleaningAI] = useState(false)
  const [activeField, setActiveField] = useState<"positive" | "developmental" | "note">("positive")
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const supabase = createClient()

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const positiveText = watch("positive_observation") ?? ""
  const developmentalText = watch("developmental_observation") ?? ""
  const noteText = watch("teacher_note") ?? ""

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const recorder = new MediaRecorder(stream)
      chunksRef.current = []
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data)
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop())
        const blob = new Blob(chunksRef.current, { type: "audio/webm" })
        await transcribeRecording(blob)
      }
      recorder.start()
      mediaRecorderRef.current = recorder
      setRecording(true)
    } catch {
      toast({ title: "Kļūda", description: "Mikrofons nav pieejams", variant: "error" })
    }
  }

  function stopRecording() {
    mediaRecorderRef.current?.stop()
    setRecording(false)
  }

  async function transcribeRecording(blob: Blob) {
    setTranscribing(true)
    try {
      const formData = new FormData()
      formData.append("audio", blob, "recording.webm")
      formData.append("field", activeField)
      const res = await fetch("/api/ai/transcribe", { method: "POST", body: formData })
      const data = await res.json()
      if (data.text) {
        const field = activeField === "positive" ? "positive_observation"
          : activeField === "developmental" ? "developmental_observation" : "teacher_note"
        const current = watch(field) ?? ""
        setValue(field, current ? `${current} ${data.text}` : data.text)
        toast({ title: "Transkripcija veiksmīga!", variant: "success" })
      }
    } catch {
      toast({ title: "Kļūda", description: "Neizdevās transkribēt ierakstu", variant: "error" })
    } finally {
      setTranscribing(false)
    }
  }

  async function cleanWithAI() {
    const field = activeField === "positive" ? "positive_observation"
      : activeField === "developmental" ? "developmental_observation" : "teacher_note"
    const text = watch(field) ?? ""
    if (!text.trim()) return
    setCleaningAI(true)
    try {
      const res = await fetch("/api/ai/cleanup-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      })
      const data = await res.json()
      if (data.cleaned) {
        setValue(field, data.cleaned)
        toast({ title: "Teksts uzlabots ar AI!", variant: "success" })
      }
    } catch {
      toast({ title: "Kļūda", description: "Neizdevās uzlabot tekstu", variant: "error" })
    } finally {
      setCleaningAI(false)
    }
  }

  async function onSubmit(data: FormData, generateAI = false) {
    setSaving(true)
    try {
      const { data: obs, error } = await supabase
        .from("observations")
        .insert({
          child_id: childId,
          teacher_id: teacherId,
          category: data.category,
          talent_trait: data.talent_trait || null,
          development_direction: data.development_direction || null,
          positive_observation: data.positive_observation,
          developmental_observation: data.developmental_observation || null,
          teacher_note: data.teacher_note || null,
        })
        .select()
        .single()
      if (error) throw error
      toast({ title: "Novērojums saglabāts!", variant: "success" })
      onObservationAdded(obs as Observation)

      if (generateAI) {
        // Navigate to AI actions for this child
        window.location.href = `/darbibas?child=${childId}&action=monthly`
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Kļūda saglabājot"
      toast({ title: "Kļūda", description: msg, variant: "error" })
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="border-2 border-[#7c6af7]/20 shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#ede9ff] flex items-center justify-center">
              <BookOpenIcon className="w-4 h-4 text-[#7c6af7]" />
            </div>
            Jauns novērojums
          </CardTitle>
          {onCancel && (
            <button onClick={onCancel} className="p-1.5 rounded-xl text-[#9c8b7e] hover:bg-[#f5f0eb]">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </CardHeader>

      <form onSubmit={handleSubmit((d) => onSubmit(d, false))}>
        <CardContent className="space-y-5">
          {/* Dropdowns row */}
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Kategorija *</Label>
              <Select onValueChange={(v) => setValue("category", v)}>
                <SelectTrigger className={errors.category ? "border-red-400" : ""}>
                  <SelectValue placeholder="Izvēlēties..." />
                </SelectTrigger>
                <SelectContent>
                  {OBSERVATION_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-xs text-red-500">{errors.category.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label>Talanta pazīmes</Label>
              <Select onValueChange={(v) => setValue("talent_trait", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Neobligāti..." />
                </SelectTrigger>
                <SelectContent>
                  {TALENT_TRAITS.map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Attīstības virziens</Label>
              <Select onValueChange={(v) => setValue("development_direction", v)}>
                <SelectTrigger>
                  <SelectValue placeholder="Neobligāti..." />
                </SelectTrigger>
                <SelectContent>
                  {DEVELOPMENT_DIRECTIONS.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Voice + AI toolbar */}
          <div className="flex items-center gap-2 p-3 bg-[#f5f0eb] rounded-2xl">
            <span className="text-xs text-[#9c8b7e] font-medium mr-1">Lauks:</span>
            {[
              { key: "positive", label: "Pozitīvais" },
              { key: "developmental", label: "Attīstāmais" },
              { key: "note", label: "Piezīme" },
            ].map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setActiveField(f.key as typeof activeField)}
                className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                  activeField === f.key
                    ? "bg-[#7c6af7] text-white"
                    : "bg-white text-[#9c8b7e] hover:text-[#3d2c1e]"
                }`}
              >
                {f.label}
              </button>
            ))}
            <div className="flex-1" />
            {recording ? (
              <Button type="button" variant="destructive" size="sm" onClick={stopRecording} className="gap-1">
                <Square className="w-3 h-3 fill-current" />
                Apturēt
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={startRecording}
                disabled={transcribing}
                className="gap-1"
              >
                {transcribing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Mic className="w-3 h-3" />}
                {transcribing ? "Transkribē..." : "Ierakstīt"}
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={cleanWithAI}
              disabled={cleaningAI}
              className="gap-1"
            >
              {cleaningAI ? <Loader2 className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
              AI uzlabojums
            </Button>
          </div>

          {recording && (
            <div className="flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-200 rounded-2xl">
              <div className="w-2.5 h-2.5 rounded-full bg-red-500 recording-indicator" />
              <span className="text-sm text-red-600 font-medium">Ieraksts notiek...</span>
            </div>
          )}

          {/* Text areas */}
          <div className="space-y-1.5">
            <Label>
              Novērojums — pozitīvais *
              <span className="ml-2 text-xs text-[#9c8b7e] font-normal">
                {positiveText.length} rakstzīmes
              </span>
            </Label>
            <Textarea
              placeholder="Aprakstiet, ko bērns darīja labi, kādas prasmes demonstrēja, kādi uzvedības modeļi novēroti pozitīvi..."
              className={`min-h-[100px] ${activeField === "positive" ? "border-[#7c6af7] ring-2 ring-[#7c6af7]/20" : ""}`}
              {...register("positive_observation")}
              onFocus={() => setActiveField("positive")}
            />
            {errors.positive_observation && (
              <p className="text-xs text-red-500">{errors.positive_observation.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>
              Novērojums — attīstāmais
              <span className="ml-2 text-xs text-[#9c8b7e] font-normal">neobligāts</span>
            </Label>
            <Textarea
              placeholder="Ko bērns vēl mācās, kādas grūtības novērotas, kas varētu tikt uzlabots..."
              className={`min-h-[80px] ${activeField === "developmental" ? "border-[#7c6af7] ring-2 ring-[#7c6af7]/20" : ""}`}
              {...register("developmental_observation")}
              onFocus={() => setActiveField("developmental")}
            />
          </div>

          <div className="space-y-1.5">
            <Label>
              Pedagoga piezīme
              <span className="ml-2 text-xs text-[#9c8b7e] font-normal">neobligāts</span>
            </Label>
            <Textarea
              placeholder="Personīgās piezīmes, konteksts, ko vērts atcerēties..."
              className={`min-h-[60px] ${activeField === "note" ? "border-[#7c6af7] ring-2 ring-[#7c6af7]/20" : ""}`}
              {...register("teacher_note")}
              onFocus={() => setActiveField("note")}
            />
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row gap-2 pt-2">
            <Button type="submit" loading={saving} className="gap-2 flex-1 sm:flex-none">
              <Save className="w-4 h-4" />
              Saglabāt
            </Button>
            <Button
              type="button"
              variant="peach"
              loading={saving}
              className="gap-2 flex-1 sm:flex-none"
              onClick={handleSubmit((d) => onSubmit(d, true))}
            >
              <Sparkles className="w-4 h-4" />
              Saglabāt un ģenerēt AI ieskatu
            </Button>
            {onCancel && (
              <Button type="button" variant="ghost" onClick={onCancel} className="sm:ml-auto">
                Atcelt
              </Button>
            )}
          </div>
        </CardContent>
      </form>
    </Card>
  )
}

function BookOpenIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
      <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
    </svg>
  )
}
