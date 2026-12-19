"use client"

import { useState } from "react"
import { MeditationSection } from "@/components/sanctuary/MeditationSection"
import { StretchingSection } from "@/components/sanctuary/StretchingSection"
import { Sparkles, Moon } from "lucide-react"
import { cn } from "@/lib/utils"
import { ProtectedLayout } from "@/components/layouts/ProtectedLayout"
import { PageHeader } from "@/components/page-header"

const TABS = [
  { id: "meditation", label: "Meditation", icon: Sparkles, sub: "Mind & breath practices" },
  { id: "stretching", label: "Stretching", icon: Moon,     sub: "Mobility & recovery"   },
] as const

type Tab = typeof TABS[number]["id"]

export default function SanctuaryPage() {
  const [active, setActive] = useState<Tab>("meditation")

  return (
    <ProtectedLayout>
      <div className="min-h-screen flex flex-col bg-background">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-20 flex-1 flex flex-col pt-2 sm:pt-4 pb-8 space-y-5 sm:space-y-6">
          
          <PageHeader 
            className="px-0"
            title="The Sanctuary"
            subtitle="Your retreat for mind, breath, and body"
          />

          {/* Underline tab strip */}
          <div className="grid grid-cols-2 sm:flex border-b border-border/40">
            {TABS.map(t => (
              <button
                key={t.id}
                onClick={() => setActive(t.id)}
                className={cn(
                  "flex flex-col items-center sm:items-start justify-center min-h-[52px] px-3 sm:px-5 py-3 border-b-2 -mb-px transition-all duration-150",
                  active === t.id
                    ? "border-[#7F22FE] text-[#7F22FE]"
                    : "border-transparent text-muted-foreground hover:text-foreground hover:border-border/60"
                )}
              >
                <span className="text-sm font-semibold">{t.label}</span>
                <span className="text-[11px] text-muted-foreground/70 mt-0.5 truncate max-w-full">{t.sub}</span>
              </button>
            ))}
          </div>

          {/* ── Content ──────────────────────────────── */}
          <div className="flex-1 py-2">
            {active === "meditation" && <MeditationSection />}
            {active === "stretching" && <StretchingSection />}
          </div>
        </div>
      </div>
    </ProtectedLayout>
  )
}
