"use client"

import type { Observation } from "@/types"
import { formatRelative, CATEGORY_COLORS, TALENT_EMOJIS } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, TrendingUp, MessageSquare, Mic } from "lucide-react"
import { useState } from "react"

interface ObservationCardProps {
  observation: Omit<Observation, "child"> & { child?: unknown }
}

export function ObservationCard({ observation: obs }: ObservationCardProps) {
  const [expanded, setExpanded] = useState(false)
  const color = CATEGORY_COLORS[obs.category] ?? "#7c6af7"

  return (
    <Card
      className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
      onClick={() => setExpanded(!expanded)}
    >
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          {/* Color indicator */}
          <div
            className="w-1 h-full min-h-[40px] rounded-full flex-shrink-0 mt-0.5"
            style={{ background: color }}
          />

          <div className="flex-1 min-w-0">
            {/* Top row */}
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex flex-wrap gap-1.5">
                <Badge variant="secondary" className="text-xs" style={{ background: `${color}20`, color }}>
                  {obs.category}
                </Badge>
                {obs.talent_trait && (
                  <Badge variant="default" className="text-xs gap-1">
                    <span>{TALENT_EMOJIS[obs.talent_trait] ?? "✨"}</span>
                    {obs.talent_trait}
                  </Badge>
                )}
                {obs.development_direction && (
                  <Badge variant="mint" className="text-xs gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {obs.development_direction}
                  </Badge>
                )}
              </div>
              <span className="text-xs text-[#9c8b7e] flex-shrink-0">{formatRelative(obs.created_at)}</span>
            </div>

            {/* Positive observation */}
            <div className="flex items-start gap-2 mb-2">
              <Star className="w-3.5 h-3.5 text-[#ffd43b] fill-current flex-shrink-0 mt-0.5" />
              <p className={`text-sm text-[#3d2c1e] leading-relaxed ${!expanded ? "line-clamp-2" : ""}`}>
                {obs.positive_observation}
              </p>
            </div>

            {/* Expanded content */}
            {expanded && (
              <div className="space-y-2 mt-3 pt-3 border-t border-[#f5f0eb] animate-fade-in">
                {obs.developmental_observation && (
                  <div className="flex items-start gap-2">
                    <TrendingUp className="w-3.5 h-3.5 text-[#6ecfb5] flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-[#6b5544] leading-relaxed">{obs.developmental_observation}</p>
                  </div>
                )}
                {obs.teacher_note && (
                  <div className="flex items-start gap-2">
                    <MessageSquare className="w-3.5 h-3.5 text-[#9c8b7e] flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-[#9c8b7e] italic leading-relaxed">{obs.teacher_note}</p>
                  </div>
                )}
                {obs.voice_transcript && (
                  <div className="flex items-start gap-2 p-2 bg-[#f5f0eb] rounded-xl">
                    <Mic className="w-3.5 h-3.5 text-[#9c8b7e] flex-shrink-0 mt-0.5" />
                    <p className="text-xs text-[#9c8b7e] italic">{obs.voice_transcript}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
