"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/hooks/use-toast"
import { Download, FileText, X, Copy, Check } from "lucide-react"

interface AIResultModalProps {
  open: boolean
  onClose: () => void
  type: string
  content: string
  childId?: string
  groupId?: string
}

const TYPE_LABELS: Record<string, string> = {
  monthly_summary: "Mēneša kopsavilkums",
  talent_trends: "Talantu tendences",
  recommendations: "Individuālie ieteikumi",
  assessment: "AI Atzinums",
  group_report: "Grupas atskaite",
}

export function AIResultModal({ open, onClose, type, content, childId, groupId }: AIResultModalProps) {
  const [copied, setCopied] = useState(false)
  const [exporting, setExporting] = useState<string | null>(null)

  async function copyText() {
    await navigator.clipboard.writeText(content)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast({ title: "Kopēts!", variant: "success" })
  }

  async function exportAs(format: "pdf" | "word") {
    setExporting(format)
    try {
      const res = await fetch("/api/export", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, title: TYPE_LABELS[type] ?? type, format }),
      })
      if (!res.ok) throw new Error("Eksportēšana neizdevās")
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `${TYPE_LABELS[type] ?? "atskaite"}.${format === "pdf" ? "pdf" : "docx"}`
      a.click()
      URL.revokeObjectURL(url)
      toast({ title: `${format.toUpperCase()} eksportēts!`, variant: "success" })
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Kļūda eksportējot"
      toast({ title: "Kļūda", description: msg, variant: "error" })
    } finally {
      setExporting(null)
    }
  }

  // Format markdown-like content for display
  const formattedContent = content
    .replace(/^## (.*$)/gm, '<h3 class="text-base font-bold text-[#7c6af7] mt-4 mb-2">$1</h3>')
    .replace(/^### (.*$)/gm, '<h4 class="text-sm font-semibold text-[#3d2c1e] mt-3 mb-1">$1</h4>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/^- (.*$)/gm, '<li class="ml-4 text-sm text-[#3d2c1e] before:content-[\'✦\'] before:mr-2 before:text-[#7c6af7]">$1</li>')
    .replace(/\n\n/g, '</p><p class="mb-2">')
    .replace(/^(?!<[hl]|<li|<\/)(.*$)/gm, '<p class="text-sm text-[#3d2c1e] leading-relaxed mb-2">$1</p>')

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#7c6af7] to-[#9d8dff] flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <DialogTitle className="text-lg">{TYPE_LABELS[type] ?? type}</DialogTitle>
                <Badge variant="default" className="text-xs mt-0.5">AI ģenerēts</Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Content */}
        <div className="flex-1 overflow-y-auto mt-4">
          <div
            className="p-4 bg-[#fef9f5] rounded-2xl border border-[#e8ddd5] ai-content"
            dangerouslySetInnerHTML={{ __html: formattedContent }}
          />
        </div>

        {/* Actions */}
        <div className="flex-shrink-0 flex flex-wrap items-center gap-2 pt-4 border-t border-[#e8ddd5] mt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={copyText}
            className="gap-1.5"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#6ecfb5]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? "Kopēts!" : "Kopēt"}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportAs("pdf")}
            loading={exporting === "pdf"}
            className="gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            PDF
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportAs("word")}
            loading={exporting === "word"}
            className="gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            Word
          </Button>
          <div className="flex-1" />
          <Button variant="ghost" size="sm" onClick={onClose}>
            Aizvērt
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
