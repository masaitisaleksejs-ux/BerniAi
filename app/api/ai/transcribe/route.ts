import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { transcribeAudio } from "@/lib/openai"

export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  try {
    const formData = await request.formData()
    const audio = formData.get("audio") as File
    if (!audio) return NextResponse.json({ error: "No audio file" }, { status: 400 })

    const text = await transcribeAudio(audio)
    return NextResponse.json({ text })
  } catch (err: unknown) {
    console.error("Transcription error:", err)
    return NextResponse.json({ error: "Transkribēšana neizdevās" }, { status: 500 })
  }
}
