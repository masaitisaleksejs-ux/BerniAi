"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { cn } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import type { User } from "@/types"
import {
  Users, BookOpen, Zap, BarChart2, Settings, LogOut,
  Sparkles, ChevronLeft, ChevronRight, Home, Menu, X
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { getInitials } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/berni", icon: Users, label: "Bērni", color: "#7c6af7" },
  { href: "/noverojumi", icon: BookOpen, label: "Novērojumi", color: "#ff8fab" },
  { href: "/darbibas", icon: Zap, label: "AI Darbības", color: "#ffb997" },
  { href: "/analytics", icon: BarChart2, label: "Analītika", color: "#6ecfb5" },
  { href: "/iestatijumi", icon: Settings, label: "Iestatījumi", color: "#74c0fc" },
]

interface SidebarProps {
  user: User
}

export function Sidebar({ user }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleLogout() {
    try {
      await supabase.auth.signOut()
    } catch {
      // ignore in demo mode
    }
    toast({ title: "Atrakstīts", variant: "info" })
    router.push("/prieksvajs")
    router.refresh()
  }

  const initials = getInitials(user.full_name || user.email)

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="fixed top-4 left-4 z-50 lg:hidden flex items-center justify-center w-10 h-10 rounded-2xl bg-white shadow-md border border-[#e8ddd5]"
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X className="w-5 h-5 text-[#7c6af7]" /> : <Menu className="w-5 h-5 text-[#7c6af7]" />}
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 h-full z-40 flex flex-col bg-white border-r border-[#e8ddd5] shadow-xl transition-all duration-300",
          collapsed ? "w-20" : "w-64",
          "lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className={cn(
          "flex items-center gap-3 p-5 border-b border-[#e8ddd5]",
          collapsed && "justify-center p-4"
        )}>
          <div className="flex-shrink-0 w-10 h-10 rounded-2xl bg-gradient-to-br from-[#7c6af7] to-[#9d8dff] flex items-center justify-center shadow-md">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div>
              <div className="font-black text-[#3d2c1e] text-lg leading-none">Bērns.AI</div>
              <div className="text-[10px] text-[#9c8b7e] leading-tight">Pedagoga asistents</div>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname.startsWith(item.href + "/")
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-2xl transition-all duration-200 group",
                  active
                    ? "bg-[#ede9ff] text-[#7c6af7] font-semibold"
                    : "text-[#9c8b7e] hover:bg-[#f5f0eb] hover:text-[#3d2c1e]",
                  collapsed && "justify-center px-2"
                )}
                title={collapsed ? item.label : undefined}
              >
                <item.icon
                  className="w-5 h-5 flex-shrink-0"
                  style={{ color: active ? item.color : undefined }}
                />
                {!collapsed && <span className="text-sm">{item.label}</span>}
                {active && !collapsed && (
                  <div
                    className="ml-auto w-1.5 h-5 rounded-full"
                    style={{ background: item.color }}
                  />
                )}
              </Link>
            )
          })}
        </nav>

        {/* User area */}
        <div className="p-3 border-t border-[#e8ddd5]">
          <div className={cn(
            "flex items-center gap-3 p-3 rounded-2xl bg-[#f5f0eb] mb-2",
            collapsed && "justify-center p-2"
          )}>
            <Avatar className="w-9 h-9 flex-shrink-0">
              <AvatarImage src={user.avatar_url} />
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            {!collapsed && (
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-[#3d2c1e] truncate">{user.full_name || "Pedagogs"}</div>
                <div className="text-xs text-[#9c8b7e] truncate">{user.email}</div>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-3 w-full px-3 py-2.5 rounded-2xl text-[#9c8b7e] hover:bg-red-50 hover:text-red-500 transition-all text-sm",
              collapsed && "justify-center"
            )}
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {!collapsed && "Atrakstīties"}
          </button>
        </div>

        {/* Collapse toggle (desktop) */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex absolute -right-3 top-20 w-6 h-6 rounded-full bg-white border border-[#e8ddd5] shadow-md items-center justify-center hover:bg-[#ede9ff] transition-colors"
        >
          {collapsed
            ? <ChevronRight className="w-3 h-3 text-[#7c6af7]" />
            : <ChevronLeft className="w-3 h-3 text-[#7c6af7]" />
          }
        </button>
      </aside>
    </>
  )
}
