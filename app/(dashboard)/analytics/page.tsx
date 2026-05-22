import { AnalyticsDashboard } from "@/components/analytics/analytics-dashboard"

const DEMO_CHILDREN = [
  { id: "1", name: "Anna", surname: "Kalniņa", group_id: "g1", created_at: "2024-09-01T00:00:00Z" },
  { id: "2", name: "Jānis", surname: "Bērziņš", group_id: "g1", created_at: "2024-09-01T00:00:00Z" },
  { id: "3", name: "Marta", surname: "Liepiņa", group_id: "g2", created_at: "2024-09-02T00:00:00Z" },
  { id: "4", name: "Pēteris", surname: "Ozoliņš", group_id: "g2", created_at: "2024-09-03T00:00:00Z" },
  { id: "5", name: "Laura", surname: "Krūmiņa", group_id: "g1", created_at: "2024-09-04T00:00:00Z" },
]

const now = new Date()
const m = (offset: number) => new Date(now.getFullYear(), now.getMonth() - offset, 10).toISOString()

const DEMO_OBSERVATIONS = [
  { id: "o1", category: "Radošā darbība", talent_trait: "Mākslinieciskais talants", development_direction: null, created_at: m(0), child_id: "1" },
  { id: "o2", category: "Valodas attīstība", talent_trait: "Valodas dāvana", development_direction: null, created_at: m(0), child_id: "1" },
  { id: "o3", category: "Fiziskā attīstība", talent_trait: "Fiziski aktīvs", development_direction: "Motorikas attīstība", created_at: m(0), child_id: "2" },
  { id: "o4", category: "Sociālā un emocionālā attīstība", talent_trait: "Empātija un rūpēšanās", development_direction: null, created_at: m(1), child_id: "3" },
  { id: "o5", category: "Kognitīvā attīstība", talent_trait: "Zinātkāre un pētniecība", development_direction: null, created_at: m(1), child_id: "4" },
  { id: "o6", category: "Matemātiskā domāšana", talent_trait: "Matemātiskā domāšana", development_direction: "Loģiskā domāšana", created_at: m(1), child_id: "5" },
  { id: "o7", category: "Radošā darbība", talent_trait: "Radošā iztēle", development_direction: null, created_at: m(2), child_id: "1" },
  { id: "o8", category: "Sociālā un emocionālā attīstība", talent_trait: "Sociālā vadība", development_direction: "Sociālā saskarsme", created_at: m(2), child_id: "2" },
  { id: "o9", category: "Valodas attīstība", talent_trait: "Valodas dāvana", development_direction: null, created_at: m(3), child_id: "3" },
  { id: "o10", category: "Fiziskā attīstība", talent_trait: "Fiziski aktīvs", development_direction: null, created_at: m(3), child_id: "4" },
  { id: "o11", category: "Kognitīvā attīstība", talent_trait: "Tehnoloģiskā apdāvinātība", development_direction: null, created_at: m(4), child_id: "5" },
  { id: "o12", category: "Radošā darbība", talent_trait: "Mākslinieciskais talants", development_direction: "Radošuma veicināšana", created_at: m(4), child_id: "1" },
  { id: "o13", category: "Matemātiskā domāšana", talent_trait: "Matemātiskā domāšana", development_direction: null, created_at: m(5), child_id: "2" },
  { id: "o14", category: "Muzikālais talants", talent_trait: "Muzikālais talants", development_direction: null, created_at: m(5), child_id: "3" },
]

const DEMO_AI_REPORTS = [
  { id: "r1", report_type: "monthly_summary", created_at: m(0) },
  { id: "r2", report_type: "talent_trends", created_at: m(1) },
  { id: "r3", report_type: "assessment", created_at: m(2) },
]

const DEMO_GROUPS = [
  { id: "g1", name: "Saulītes", teacher_id: "demo", created_at: "2024-09-01T00:00:00Z" },
  { id: "g2", name: "Zvaigznītes", teacher_id: "demo", created_at: "2024-09-01T00:00:00Z" },
]

export default async function AnalyticsPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const isConfigured = supabaseUrl?.startsWith("http") === true

  if (!isConfigured) {
    return (
      <AnalyticsDashboard
        children={DEMO_CHILDREN}
        observations={DEMO_OBSERVATIONS as any}
        aiReports={DEMO_AI_REPORTS}
        groups={DEMO_GROUPS as any}
      />
    )
  }

  const { createClient } = await import("@/lib/supabase/server")
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const [
    { data: children },
    { data: observations },
    { data: aiReports },
    { data: groups },
  ] = await Promise.all([
    supabase.from("children").select("id, name, surname, group_id, created_at").eq("teacher_id", user!.id),
    supabase.from("observations").select("id, category, talent_trait, development_direction, created_at, child_id").eq("teacher_id", user!.id).order("created_at", { ascending: false }).limit(200),
    supabase.from("ai_reports").select("id, report_type, created_at").eq("teacher_id", user!.id),
    supabase.from("groups").select("id, name").eq("teacher_id", user!.id),
  ])

  return (
    <AnalyticsDashboard
      children={children ?? []}
      observations={observations ?? []}
      aiReports={aiReports ?? []}
      groups={groups ?? []}
    />
  )
}
