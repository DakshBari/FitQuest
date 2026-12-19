"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutGrid,
  Apple,
  Swords,
  Map,
  MoreHorizontal,
  Sparkles,
  Users,
  Brain,
  Settings,
  X,
  ChevronRight,
} from "lucide-react"
import { cn } from "@/lib/utils"

const primaryTabs = [
  { name: "Home", href: "/dashboard", icon: LayoutGrid },
  { name: "Kitchen", href: "/kitchen", icon: Apple },
  { name: "Arena", href: "/arena", icon: Swords },
  { name: "Map", href: "/world-map", icon: Map },
]

const moreItems = [
  {
    name: "Sanctuary",
    description: "Breathing, stretching & recovery",
    href: "/sanctuary",
    icon: Sparkles,
  },
  {
    name: "Guilds",
    description: "Friends & shared progress",
    href: "/guilds",
    icon: Users,
  },
  {
    name: "AI Coach",
    description: "Personalized training Q&A",
    href: "/ai-coach",
    icon: Brain,
  },
  {
    name: "Settings",
    description: "Profile, diet & preferences",
    href: "/settings",
    icon: Settings,
  },
]

export function MobileBottomNav() {
  const pathname = usePathname()
  const [moreOpen, setMoreOpen] = useState(false)

  // Close sheet automatically on navigation
  useEffect(() => {
    setMoreOpen(false)
  }, [pathname])

  // Close sheet on Escape key
  useEffect(() => {
    if (!moreOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMoreOpen(false)
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [moreOpen])

  const isMoreActive = moreItems.some(
    (item) => pathname === item.href || pathname?.startsWith(`${item.href}/`)
  )

  return (
    <>
      {/* Slide-up "More" Bottom Sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="More destinations"
        >
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
            onClick={() => setMoreOpen(false)}
          />
          <div className="relative z-10 w-full rounded-t-3xl border-t border-border bg-card/98 backdrop-blur-xl shadow-2xl px-4 pt-2.5 pb-[calc(1rem+env(safe-area-inset-bottom))] animate-in">
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-muted-foreground/30" />
            <div className="mb-2 flex items-center justify-between px-1">
              <h2 className="text-base font-semibold text-foreground">More</h2>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="flex h-11 w-11 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground active:scale-95 transition-all"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-col divide-y divide-border/50">
              {moreItems.map((item) => {
                const Icon = item.icon
                const active =
                  pathname === item.href || pathname?.startsWith(`${item.href}/`)
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      "flex min-h-[60px] items-center gap-3.5 rounded-xl px-2 py-2.5 transition-colors active:scale-[0.99]",
                      active
                        ? "bg-primary/10 text-foreground"
                        : "hover:bg-accent/50 text-foreground"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                        active
                          ? "border-primary/40 bg-primary/15 text-primary"
                          : "border-border bg-muted/60 text-muted-foreground"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[15px] font-medium leading-tight">
                        {item.name}
                      </div>
                      <div className="text-xs text-muted-foreground truncate mt-0.5">
                        {item.description}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Fixed Bottom Tab Bar */}
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-40 lg:hidden border-t border-border/80 bg-background/92 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5 h-16 items-stretch">
          {primaryTabs.map((tab) => {
            const Icon = tab.icon
            const active =
              pathname === tab.href || pathname?.startsWith(`${tab.href}/`)
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 transition-colors active:scale-95",
                  active
                    ? "text-primary font-semibold"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                    active ? "bg-primary/15" : "bg-transparent"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </span>
                <span className="text-[11px] leading-none tracking-tight whitespace-nowrap">
                  {tab.name}
                </span>
              </Link>
            )
          })}

          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-expanded={moreOpen}
            aria-label="More pages"
            className={cn(
              "flex flex-col items-center justify-center gap-1 min-h-[48px] px-1 transition-colors active:scale-95",
              isMoreActive || moreOpen
                ? "text-primary font-semibold"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <span
              className={cn(
                "flex h-7 w-12 items-center justify-center rounded-full transition-colors",
                isMoreActive || moreOpen ? "bg-primary/15" : "bg-transparent"
              )}
            >
              <MoreHorizontal className="h-5 w-5" />
            </span>
            <span className="text-[11px] leading-none tracking-tight whitespace-nowrap">
              More
            </span>
          </button>
        </div>
      </nav>
    </>
  )
}
