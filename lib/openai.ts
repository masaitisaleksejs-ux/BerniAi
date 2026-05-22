import OpenAI from "openai"

let openaiClient: OpenAI | null = null

export function getOpenAI() {
  if (!openaiClient) {
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  }
  return openaiClient
}

export async function generateWithOpenAI(
  systemPrompt: string,
  userPrompt: string,
  options: {
    model?: string
    maxTokens?: number
    temperature?: number
  } = {}
) {
  const client = getOpenAI()
  const response = await client.chat.completions.create({
    model: options.model ?? "gpt-4o",
    max_tokens: options.maxTokens ?? 2000,
    temperature: options.temperature ?? 0.7,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  })
  return response.choices[0]?.message?.content ?? ""
}

export async function transcribeAudio(audioBlob: File) {
  const client = getOpenAI()
  const response = await client.audio.transcriptions.create({
    file: audioBlob,
    model: "whisper-1",
    language: "lv",
    response_format: "text",
  })
  return response
}
