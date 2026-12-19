"use client"

import { usePathname } from "next/navigation"
import { TabsTrigger } from "@/components/ui/tabs"
import { getThemeClasses } from "@/lib/pageThemes"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface ThemedTabsTriggerProps {
  value: string
  icon: LucideIcon
  children: React.ReactNode
  className?: string
}

export function ThemedTabsTrigger({ value, icon: Icon, children, className }: ThemedTabsTriggerProps) {
  const pathname = usePathname()
  const themeClasses = getThemeClasses(pathname)

  return (
    <TabsTrigger 
      value={value} 
      className={cn(
        "gap-1.5 sm:gap-2 rounded-xl font-medium transition-all duration-300 data-[state=active]:text-white data-[state=active]:shadow-xl text-muted-foreground hover:text-foreground min-h-[44px] px-3.5 sm:px-6 py-2.5 whitespace-nowrap shrink-0 text-xs sm:text-sm", 
        `data-[state=active]:${themeClasses.buttonGradient}`, 
        `data-[state=active]:${themeClasses.shadow}`,
        className
      )}
    >
      <Icon className="w-4 h-4 shrink-0" />
      {children}
    </TabsTrigger>
  )
}

// Re-export other components for convenience
export { Tabs, TabsList, TabsContent } from "@/components/ui/tabs"