import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { generateWithOpenAI } from "@/lib/openai"
import {
  getMonthlySummaryPrompt,
  getTalentTrendsPrompt,
  getRecommendationsPrompt,
  getAssessmentPrompt,
  getGroupReportPrompt,
} from "@/lib/prompts"
import { format } from "date-fns"
import { lv } from "date-fns/locale"

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { action, childId, groupId } = await request.json()

  let systemPrompt = ""
  let userPrompt = ""

  try {
    if (action !== "group_report") {
      if (!childId) return NextResponse.json({ error: "childId required" }, { status: 400 })

      const { data: child } = await supabase
        .from("children")
        .select("*, group:groups(name)")
        .eq("id", childId)
        .eq("teacher_id", user.id)
        .single()

      if (!child) return NextResponse.json({ error: "Child not found" }, { status: 404 })

      const { data: observations } = await supabase
        .from("observations")
        .select("*")
        .eq("child_id", childId)
        .order("created_at", { ascending: false })
        .limit(30)

      const currentMonth = format(new Date(), "MMMM yyyy", { locale: lv })

      let prompts: { system: string; user: string }

      switch (action) {
        case "monthly_summary":
          prompts = getMonthlySummaryPrompt(child, observations ?? [], currentMonth)
          break
        case "talent_trends":
          prompts = getTalentTrendsPrompt(child, observations ?? [])
          break
        case "recommendations":
          prompts = getRecommendationsPrompt(child, observations ?? [])
          break
        case "assessment":
          prompts = getAssessmentPrompt(child, observations ?? [])
          break
        default:
          return NextResponse.json({ error: "Unknown action" }, { status: 400 })
      }

      systemPrompt = prompts.system
      userPrompt = prompts.user

      const content = await generateWithOpenAI(systemPrompt, userPrompt, {
        maxTokens: 2500,
        temperature: 0.7,
      })

      // Save report to database
      await supabase.from("ai_reports").insert({
        child_id: childId,
        teacher_id: user.id,
        report_type: action,
        content,
      })

      // Log activity
      await supabase.from("activity_logs").insert({
        user_id: user.id,
        action: `ai_generate_${action}`,
        entity_type: "child",
        entity_id: childId,
      })

      return NextResponse.json({ content })

    } else {
      // Group report
      const targetGroupId = groupId
      if (!targetGroupId) return NextResponse.json({ error: "groupId required" }, { status: 400 })

      const { data: group } = await supabase
        .from("groups")
        .select("*")
        .eq("id", targetGroupId)
        .single()

      const { data: children } = await supabase
        .from("children")
        .select("*")
        .eq("group_id", targetGroupId)
        .eq("teacher_id", user.id)

      const childIds = (children ?? []).map((c) => c.id)
      const { data: observations } = childIds.length > 0
        ? await supabase
          .from("observations")
          .select("*")
          .in("child_id", childIds)
          .order("created_at", { ascending: false })
          .limit(100)
        : { data: [] }

      const prompts = getGroupReportPrompt(
        group?.name ?? "Grupa",
        children ?? [],
        observations ?? []
      )

      const content = await generateWithOpenAI(prompts.system, prompts.user, {
        maxTokens: 2000,
        temperature: 0.6,
      })

      await supabase.from("ai_reports").insert({
        teacher_id: user.id,
        report_type: "group_report",
        content,
        metadata: { group_id: targetGroupId },
      })

      return NextResponse.json({ content })
    }
  } catch (err: unknown) {
    console.error("AI generate error:", err)
    const msg = err instanceof Error ? err.message : "AI kļūda"

    if (msg.includes("API key") || msg.includes("authentication")) {
      return NextResponse.json({ error: "OpenAI API atslēga nav konfigurēta" }, { status: 500 })
    }

    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
