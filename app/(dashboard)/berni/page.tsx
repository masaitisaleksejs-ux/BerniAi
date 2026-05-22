import { ChildrenSelector } from "@/components/children/children-selector"

// Demo seed data shown when Supabase is not configured
const DEMO_CHILDREN = [
  { id: "1", name: "Anna", surname: "Kalniņa", birth_date: "2020-03-15", group_id: "g1", group: { id: "g1", name: "Saulītes" }, teacher_id: "demo", created_at: "2024-09-01T00:00:00Z", updated_at: "2024-09-01T00:00:00Z" },
  { id: "2", name: "Jānis", surname: "Bērziņš", birth_date: "2020-07-22", group_id: "g1", group: { id: "g1", name: "Saulītes" }, teacher_id: "demo", created_at: "2024-09-01T00:00:00Z", updated_at: "2024-09-01T00:00:00Z" },
  { id: "3", name: "Marta", surname: "Liepiņa", birth_date: "2021-01-10", group_id: "g2", group: { id: "g2", name: "Zvaigznītes" }, teacher_id: "demo", created_at: "2024-09-02T00:00:00Z", updated_at: "2024-09-02T00:00:00Z" },
  { id: "4", name: "Pēteris", surname: "Ozoliņš", birth_date: "2021-05-18", group_id: "g2", group: { id: "g2", name: "Zvaigznītes" }, teacher_id: "demo", created_at: "2024-09-03T00:00:00Z", updated_at: "2024-09-03T00:00:00Z" },
  { id: "5", name: "Laura", surname: "Krūmiņa", birth_date: "2020-11-30", group_id: "g1", group: { id: "g1", name: "Saulītes" }, teacher_id: "demo", created_at: "2024-09-04T00:00:00Z", updated_at: "2024-09-04T00:00:00Z" },
]

const DEMO_GROUPS = [
  { id: "g1", name: "Saulītes", teacher_id: "demo", created_at: "2024-09-01T00:00:00Z" },
  { id: "g2", name: "Zvaigznītes", teacher_id: "demo", created_at: "2024-09-01T00:00:00Z" },
]

export default async function BerniPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const isConfigured = supabaseUrl?.startsWith("http") === true

  if (!isConfigured) {
    return (
      <ChildrenSelector
        initialChildren={DEMO_CHILDREN as any}
        groups={DEMO_GROUPS as any}
        teacherId="demo"
      />
    )
  }

  const { createClient } = await import("@/lib/supabase/server")
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: children } = await supabase
    .from("children")
    .select("*, group:groups(id, name)")
    .eq("teacher_id", user!.id)
    .order("surname")

  const { data: groups } = await supabase
    .from("groups")
    .select("*")
    .eq("teacher_id", user!.id)
    .order("name")

  return (
    <ChildrenSelector
      initialChildren={children ?? []}
      groups={groups ?? []}
      teacherId={user!.id}
    />
  )
}
