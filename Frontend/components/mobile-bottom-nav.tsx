"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutGrid,
  Apple,
  Swords,
  Map,
  Sparkles,
  Users,
  Brain,
  Settings,
} from "lucide-react"
import { cn } from "@/lib/utils"

const navTabs = [
  { name: "Home", href: "/dashboard", icon: LayoutGrid },
  { name: "Kitchen", href: "/kitchen", icon: Apple },
  { name: "Arena", href: "/arena", icon: Swords },
  { name: "Map", href: "/world-map", icon: Map },
  { name: "Sanctuary", href: "/sanctuary", icon: Sparkles },
  { name: "Guilds", href: "/guilds", icon: Users },
  { name: "AI Coach", href: "/ai-coach", icon: Brain },
  { name: "Settings", href: "/settings", icon: Settings },
]

export function MobileBottomNav() {
  const pathname = usePathname()
  const scrollRef = useRef<HTMLDivElement>(null)
  const activeTabRef = useRef<HTMLAnchorElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateScrollFades = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const { scrollLeft, scrollWidth, clientWidth } = el
    setCanScrollLeft(scrollLeft > 4)
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4)
  }, [])

  // Keep the active tab centered inside the horizontal strip on route change
  useEffect(() => {
    const container = scrollRef.current
    const activeEl = activeTabRef.current
    if (container && activeEl) {
      const targetLeft =
        activeEl.offsetLeft - container.clientWidth / 2 + activeEl.offsetWidth / 2
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" })
    }
    const raf = requestAnimationFrame(updateScrollFades)
    const timer = window.setTimeout(updateScrollFades, 350)
    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [pathname, updateScrollFades])

  useEffect(() => {
    updateScrollFades()
    window.addEventListener("resize", updateScrollFades)
    return () => window.removeEventListener("resize", updateScrollFades)
  }, [updateScrollFades])

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 lg:hidden border-t border-border/80 bg-background/92 backdrop-blur-xl pb-[env(safe-area-inset-bottom)]"
    >
      <div className="relative">
        {/* Subtle edge fades hinting more tabs are scrollable */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-gradient-to-r from-background/95 to-transparent transition-opacity duration-200",
            canScrollLeft ? "opacity-100" : "opacity-0"
          )}
        />
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-gradient-to-l from-background/95 to-transparent transition-opacity duration-200",
            canScrollRight ? "opacity-100" : "opacity-0"
          )}
        />

        <div
          ref={scrollRef}
          onScroll={updateScrollFades}
          className="flex h-16 items-stretch overflow-x-auto no-scrollbar snap-x snap-proximity touch-pan-x px-1.5"
        >
          {navTabs.map((tab) => {
            const Icon = tab.icon
            const active =
              pathname === tab.href || pathname?.startsWith(`${tab.href}/`)
            return (
              <Link
                key={tab.href}
                ref={active ? activeTabRef : undefined}
                href={tab.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex shrink-0 w-[21.5%] min-w-[76px] max-w-[96px] snap-center flex-col items-center justify-center gap-1 min-h-[48px] px-1 transition-colors active:scale-95",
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
        </div>
      </div>
    </nav>
  )
}
