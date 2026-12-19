"use client"

import type React from "react"

import { useSidebar } from "@/components/sidebar-context"
import { cn } from "@/lib/utils"

export function DashboardContent({ children }: { children: React.ReactNode }) {
  const { collapsed } = useSidebar()

  return (
    <main
      className={cn(
        "pt-14 lg:pt-16 pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0 min-h-screen overflow-x-clip transition-all duration-300 ml-0",
        collapsed ? "lg:ml-16" : "lg:ml-64"
      )}
    >
      {children}
    </main>
  )
}
