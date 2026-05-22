import { notFound } from "next/navigation"
import { ChildProfile } from "@/components/children/child-profile"

const DEMO_CHILDREN = [
  { id: "1", name: "Anna", surname: "Kalniņa", birth_date: "2020-03-15", notes: "Ļoti radoša meitene.", teacher_id: "demo", group_id: "g1", created_at: "2024-09-01T00:00:00Z", group: { id: "g1", name: "Saulītes" } },
  { id: "2", name: "Jānis", surname: "Bērziņš", birth_date: "2019-11-22", notes: null, teacher_id: "demo", group_id: "g1", created_at: "2024-09-01T00:00:00Z", group: { id: "g1", name: "Saulītes" } },
  { id: "3", name: "Marta", surname: "Liepiņa", birth_date: "2020-06-08", notes: "Ļoti empātiska.", teacher_id: "demo", group_id: "g2", created_at: "2024-09-02T00:00:00Z", group: { id: "g2", name: "Zvaigznītes" } },
  { id: "4", name: "Pēteris", surname: "Ozoliņš", birth_date: "2020-01-30", notes: null, teacher_id: "demo", group_id: "g2", created_at: "2024-09-03T00:00:00Z", group: { id: "g2", name: "Zvaigznītes" } },
  { id: "5", name: "Laura", surname: "Krūmiņa", birth_date: "2019-09-14", notes: null, teacher_id: "demo", group_id: "g1", created_at: "2024-09-04T00:00:00Z", group: { id: "g1", name: "Saulītes" } },
]

const now = new Date()
const d = (offset: number) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - offset).toISOString()

const DEMO_OBSERVATIONS: Record<string, any[]> = {
  "1": [
    { id: "o1", child_id: "1", teacher_id: "demo", category: "Radošā darbība", talent_trait: "Mākslinieciskais talants", development_direction: null, voice_transcript: null, positive_observation: "Anna ar lielu aizrautību zīmēja krāsainus zirnekļus. Viņas darbs bija ļoti detalizēts un radošs.", developmental_observation: "Vēl veidojas spēja sadarboties kopīgos mākslas projektos.", teacher_note: "Ieteikt mākslas pulciņu.", created_at: d(1), updated_at: d(1) },
    { id: "o2", child_id: "1", teacher_id: "demo", category: "Valodas attīstība", talent_trait: "Valodas dāvana", development_direction: null, voice_transcript: null, positive_observation: "Anna pastāstīja plašu stāstu par savu nedēļas nogali, izmantojot bagātu vārdu krājumu.", developmental_observation: null, teacher_note: null, created_at: d(3), updated_at: d(3) },
  ],
  "2": [
    { id: "o3", child_id: "2", teacher_id: "demo", category: "Fiziskā attīstība", talent_trait: "Fiziski aktīvs", development_direction: "Motorikas attīstība", voice_transcript: null, positive_observation: "Jānis demonstrēja izcilu koordināciju rotaļu laukumā.", developmental_observation: "Turpināt attīstīt smalkās motorikas prasmes.", teacher_note: null, created_at: d(5), updated_at: d(5) },
  ],
  "3": [
    { id: "o4", child_id: "3", teacher_id: "demo", category: "Sociālā un emocionālā attīstība", talent_trait: "Empātija un rūpēšanās", development_direction: null, voice_transcript: null, positive_observation: "Marta palīdzēja biedram, kurš bija sarūgtināts, un mierināja viņu ļoti jūtīgi.", developmental_observation: null, teacher_note: "Apbrīnojama empātija tik jaunā vecumā.", created_at: d(7), updated_at: d(7) },
  ],
  "4": [],
  "5": [],
}

const DEMO_AI_REPORTS: Record<string, any[]> = {
  "1": [
    { id: "r1", child_id: "1", teacher_id: "demo", report_type: "monthly_summary", content: "Anna šomēnes ir izrādījusi izcilu radošumu un valodas attīstību.", created_at: d(10) },
  ],
  "2": [], "3": [], "4": [], "5": [],
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function ChildPage({ params }: PageProps) {
  const { id } = await params

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const isConfigured = supabaseUrl?.startsWith("http") === true

  if (!isConfigured) {
    const child = DEMO_CHILDREN.find((c) => c.id === id)
    if (!child) notFound()
    return (
      <ChildProfile
        child={child as any}
        observations={DEMO_OBSERVATIONS[id] ?? []}
        aiReports={DEMO_AI_REPORTS[id] ?? []}
        teacherId="demo"
      />
    )
  }

  const { createClient } = await import("@/lib/supabase/server")
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: child } = await supabase
    .from("children")
    .select("*, group:groups(id, name)")
    .eq("id", id)
    .eq("teacher_id", user!.id)
    .single()

  if (!child) notFound()

  const { data: observations } = await supabase
    .from("observations")
    .select("*")
    .eq("child_id", id)
    .order("created_at", { ascending: false })

  const { data: aiReports } = await supabase
    .from("ai_reports")
    .select("*")
    .eq("child_id", id)
    .order("created_at", { ascending: false })
    .limit(5)

  return (
    <ChildProfile
      child={child}
      observations={observations ?? []}
      aiReports={aiReports ?? []}
      teacherId={user!.id}
    />
  )
}
