import { SettingsPage } from "@/components/settings/settings-page"

const DEMO_PROFILE = { id: "demo", email: "demo@berns.ai", full_name: "Ilze Bērziņa", role: "teacher" as const, created_at: "2024-09-01T00:00:00Z" }
const DEMO_GROUPS = [
  { id: "g1", name: "Saulītes", teacher_id: "demo", created_at: "2024-09-01T00:00:00Z" },
  { id: "g2", name: "Zvaigznītes", teacher_id: "demo", created_at: "2024-09-01T00:00:00Z" },
]

export default async function IestatijumiPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const isConfigured = supabaseUrl?.startsWith("http") === true

  if (!isConfigured) {
    return <SettingsPage profile={DEMO_PROFILE} groups={DEMO_GROUPS as any} />
  }

  const { createClient } = await import("@/lib/supabase/server")
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase.from("users").select("*").eq("id", user!.id).single()
  const { data: groups } = await supabase.from("groups").select("*").eq("teacher_id", user!.id).order("name")

  return (
    <SettingsPage
      profile={profile ?? { id: user!.id, email: user!.email ?? "", full_name: "", role: "teacher", created_at: "" }}
      groups={groups ?? []}
    />
  )
}
