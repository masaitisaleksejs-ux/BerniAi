"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { toast } from "@/hooks/use-toast"
import { Sparkles, Mail, Lock, User, Eye, EyeOff, ArrowRight, AlertCircle } from "lucide-react"

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ email: "", password: "", name: "" })
  const router = useRouter()

  const supabaseConfigured =
    typeof process !== "undefined" &&
    process.env.NEXT_PUBLIC_SUPABASE_URL?.startsWith("http") === true

  async function getSupabase() {
    const { createClient } = await import("@/lib/supabase/client")
    return createClient()
  }

  async function handleGoogleLogin() {
    if (!supabaseConfigured) {
      toast({ title: "Demo režīms", description: "Supabase nav konfigurēts. Skatiet README uzstādīšanai.", variant: "info" })
      return
    }
    setLoading(true)
    const supabase = await getSupabase()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/api/auth/callback` },
    })
    if (error) {
      toast({ title: "Kļūda", description: error.message, variant: "error" })
      setLoading(false)
    }
  }

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault()
    if (!supabaseConfigured) {
      toast({ title: "Demo režīms", description: "Supabase nav konfigurēts. Skatiet README uzstādīšanai.", variant: "info" })
      return
    }
    setLoading(true)
    try {
      const supabase = await getSupabase()
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: form.email,
          password: form.password,
        })
        if (error) throw error
        toast({ title: "Laipni lūgti!", description: "Veiksmīgi pierakstījāties.", variant: "success" })
        router.push("/berni")
        router.refresh()
      } else {
        const { error } = await supabase.auth.signUp({
          email: form.email,
          password: form.password,
          options: {
            data: { full_name: form.name },
            emailRedirectTo: `${window.location.origin}/api/auth/callback`,
          },
        })
        if (error) throw error
        toast({
          title: "Konts izveidots!",
          description: "Pārbaudiet e-pastu apstiprinājuma saitei.",
          variant: "success",
        })
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Kļūda"
      toast({ title: "Kļūda", description: msg, variant: "error" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
      {/* Decorative blobs */}
      <div className="fixed top-0 left-0 w-64 h-64 rounded-full bg-[#7c6af7]/10 blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-96 h-96 rounded-full bg-[#ff8fab]/10 blur-3xl translate-x-1/2 translate-y-1/2 pointer-events-none" />
      <div className="fixed top-1/2 right-10 w-48 h-48 rounded-full bg-[#6ecfb5]/10 blur-3xl pointer-events-none" />

      <div className="w-full max-w-md animate-fade-in">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-[#7c6af7] to-[#9d8dff] shadow-xl shadow-[#7c6af7]/30 mb-4">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-black text-[#3d2c1e] mb-1">Bērns.AI</h1>
          <p className="text-[#9c8b7e] text-sm">Pirmsskolas pedagoga AI asistents</p>
        </div>

        {/* Setup notice */}
        {!supabaseConfigured && (
          <div className="mb-4 p-4 bg-[#fff9e0] border border-[#ffd43b]/50 rounded-2xl flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#856404] flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <div className="font-semibold text-[#856404] mb-1">Uzstādīšana nepieciešama</div>
              <p className="text-[#856404]/80">
                Pievienojiet Supabase un OpenAI atslēgas <code className="bg-[#ffd43b]/30 px-1 rounded">.env.local</code> failā. Skatiet README.
              </p>
            </div>
          </div>
        )}

        <Card className="border-0 shadow-2xl shadow-[#7c6af7]/10">
          <CardHeader className="pb-2">
            <div className="flex gap-1 p-1 bg-[#f5f0eb] rounded-2xl">
              {(["login", "register"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${
                    mode === m
                      ? "bg-white text-[#7c6af7] shadow-sm"
                      : "text-[#9c8b7e] hover:text-[#3d2c1e]"
                  }`}
                >
                  {m === "login" ? "Pierakstīties" : "Reģistrēties"}
                </button>
              ))}
            </div>
          </CardHeader>

          <CardContent className="pt-4 space-y-4">
            {/* Google button */}
            <Button
              type="button"
              variant="outline"
              className="w-full gap-3 h-12 border-2"
              onClick={handleGoogleLogin}
              loading={loading}
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Turpināt ar Google
            </Button>

            <div className="relative flex items-center gap-4">
              <div className="flex-1 h-px bg-[#e8ddd5]" />
              <span className="text-xs text-[#9c8b7e] font-medium">vai ar e-pastu</span>
              <div className="flex-1 h-px bg-[#e8ddd5]" />
            </div>

            <form onSubmit={handleEmailAuth} className="space-y-4">
              {mode === "register" && (
                <div className="space-y-1.5">
                  <Label>Vārds Uzvārds</Label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9c8b7e]" />
                    <Input
                      placeholder="Piem.: Ilze Bērziņa"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="pl-11"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <Label>E-pasta adrese</Label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9c8b7e]" />
                  <Input
                    type="email"
                    placeholder="pedagogs@skola.lv"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="pl-11"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Parole</Label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#9c8b7e]" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="pl-11 pr-12"
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9c8b7e] hover:text-[#3d2c1e]"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full gap-2" size="lg" loading={loading}>
                {mode === "login" ? "Pierakstīties" : "Izveidot kontu"}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </form>

            <p className="text-center text-xs text-[#9c8b7e]">
              Piesakoties, jūs piekrītat mūsu{" "}
              <span className="text-[#7c6af7] cursor-pointer hover:underline">privātuma politikai</span>
            </p>
          </CardContent>
        </Card>

        {/* Feature highlights */}
        <div className="mt-8 grid grid-cols-3 gap-3">
          {[
            { icon: "🎨", label: "AI ieskati" },
            { icon: "🎤", label: "Balss ieraksts" },
            { icon: "📊", label: "Analītika" },
          ].map((f) => (
            <div
              key={f.label}
              className="bg-white/70 backdrop-blur rounded-2xl p-3 text-center border border-[#e8ddd5]"
            >
              <div className="text-2xl mb-1">{f.icon}</div>
              <div className="text-xs font-semibold text-[#9c8b7e]">{f.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
