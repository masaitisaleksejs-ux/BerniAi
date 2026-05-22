import { redirect } from "next/navigation"
import { Sidebar } from "@/components/layout/sidebar"
import type { User } from "@/types"

const DEMO_USER: User = {
  id: "demo",
  email: "demo@berns.ai",
  full_name: "Ilze Bērziņa",
  role: "teacher",
  created_at: new Date().toISOString(),
}

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const isConfigured = supabaseUrl?.startsWith("http") === true

  let appUser: User = DEMO_USER

  if (isConfigured) {
    const { createClient } = await import("@/lib/supabase/server")
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect("/prieksvajs")

    let { data: profile } = await supabase
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single()

    if (!profile) {
      const { data: newProfile } = await supabase
        .from("users")
        .upsert({
          id: user.id,
          email: user.email ?? "",
          full_name: user.user_metadata?.full_name ?? user.email?.split("@")[0] ?? "Pedagogs",
          avatar_url: user.user_metadata?.avatar_url ?? null,
          role: "teacher",
        })
        .select()
        .single()
      profile = newProfile
    }

    appUser = {
      id: user.id,
      email: user.email ?? "",
      full_name: profile?.full_name ?? user.user_metadata?.full_name ?? "Pedagogs",
      avatar_url: profile?.avatar_url ?? user.user_metadata?.avatar_url,
      role: profile?.role ?? "teacher",
      created_at: profile?.created_at ?? new Date().toISOString(),
    }
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar user={appUser} />
      <main className="flex-1 overflow-y-auto lg:ml-64 transition-all duration-300">
        <div className="min-h-screen p-4 sm:p-6 pt-16 lg:pt-6">
          {children}
        </div>
      </main>
    </div>
  )
}
