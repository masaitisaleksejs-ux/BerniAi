import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { generateWithOpenAI } from "@/lib/openai"
import { getAICleanupPrompt } from "@/lib/prompts"

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { text } = await request.json()
  if (!text?.trim()) return NextResponse.json({ error: "No text" }, { status: 400 })

  try {
    const { system, user: userPrompt } = getAICleanupPrompt(text)
    const cleaned = await generateWithOpenAI(system, userPrompt, {
      maxTokens: 400,
      temperature: 0.4,
    })
    return NextResponse.json({ cleaned })
  } catch (err) {
    return NextResponse.json({ error: "Kļūda uzlabojot tekstu" }, { status: 500 })
  }
}
