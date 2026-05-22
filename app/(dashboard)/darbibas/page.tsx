import { Suspense } from "react"
import { AIActionsPage } from "@/components/ai/ai-actions-page"

const DEMO_CHILDREN = [
  { id: "1", name: "Anna", surname: "Kalniņa", group: { name: "Saulītes" } },
  { id: "2", name: "Jānis", surname: "Bērziņš", group: { name: "Saulītes" } },
  { id: "3", name: "Marta", surname: "Liepiņa", group: { name: "Zvaigznītes" } },
  { id: "4", name: "Pēteris", surname: "Ozoliņš", group: { name: "Zvaigznītes" } },
  { id: "5", name: "Laura", surname: "Krūmiņa", group: { name: "Saulītes" } },
]

const DEMO_GROUPS = [
  { id: "g1", name: "Saulītes", teacher_id: "demo", created_at: "2024-09-01T00:00:00Z" },
  { id: "g2", name: "Zvaigznītes", teacher_id: "demo", created_at: "2024-09-01T00:00:00Z" },
]

export default async function DarbibasPage() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const isConfigured = supabaseUrl?.startsWith("http") === true

  if (!isConfigured) {
    return (
      <Suspense>
        <AIActionsPage
          children={DEMO_CHILDREN}
          groups={DEMO_GROUPS as any}
          isAdmin={false}
          teacherId="demo"
        />
      </Suspense>
    )
  }

  const { createClient } = await import("@/lib/supabase/server")
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: children } = await supabase
    .from("children")
    .select("id, name, surname, group:groups(name)")
    .eq("teacher_id", user!.id)
    .order("surname")

  const { data: groups } = await supabase
    .from("groups")
    .select("id, name")
    .eq("teacher_id", user!.id)

  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", user!.id)
    .single()

  const normalizedChildren = (children ?? []).map((c) => ({
    ...c,
    group: Array.isArray(c.group) ? c.group[0] ?? null : c.group ?? null,
  }))

  return (
    <Suspense>
      <AIActionsPage
        children={normalizedChildren}
        groups={groups ?? []}
        isAdmin={profile?.role === "admin"}
        teacherId={user!.id}
      />
    </Suspense>
  )
}
