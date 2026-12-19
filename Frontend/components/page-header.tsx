"use client"

import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { getThemeClasses } from "@/lib/pageThemes"
import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"

interface PageHeaderProps {
  icon?: LucideIcon
  title: string
  subtitle?: string
  actions?: React.ReactNode
  className?: string
}

export function PageHeader({ 
  icon: Icon, 
  title, 
  subtitle, 
  actions, 
  className 
}: PageHeaderProps) {
  const pathname = usePathname()
  const themeClasses = getThemeClasses(pathname)

  return (
    <div className={cn("flex-shrink-0 px-4 sm:px-6 pt-5 sm:pt-8 pb-4 sm:pb-6", className)}>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
          {Icon && (
            <div className="relative shrink-0">
              <div 
                className={cn("w-11 h-11 sm:w-14 sm:h-14 rounded-2xl sm:rounded-3xl flex items-center justify-center shadow-lg sm:shadow-2xl ring-1", themeClasses.logoGradient, themeClasses.logoShadow)}
                style={themeClasses.logoGradientStyle ? { 
                  ...themeClasses.logoGradientStyle,
                  ...themeClasses.logoShadowStyle 
                } : undefined}
              >
                <Icon className="w-5 h-5 sm:w-7 sm:h-7 text-white drop-shadow-sm" />
              </div>
              <div className={cn("hidden sm:block absolute -top-1 -right-1 w-5 h-5 rounded-full border-2 animate-pulse shadow-lg border-background", themeClasses.logoGradient)}></div>
            </div>
          )}
          <div className="min-w-0">
            <h1 
              className={cn("text-2xl sm:text-3xl font-bold font-inter tracking-tight drop-shadow-sm truncate", themeClasses.textGradient)}
              style={themeClasses.textGradientStyle || undefined}
            >
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs sm:text-sm text-muted-foreground font-medium mt-0.5 line-clamp-2">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        {actions && (
          <div className="flex flex-wrap gap-2 sm:gap-3 w-full md:w-auto">
            {actions}
          </div>
        )}
      </div>
    </div>
  )
}

// Themed Button component for use in page headers
interface ThemedButtonProps extends React.ComponentProps<typeof Button> {
  children: React.ReactNode
}

export function ThemedButton({ children, className, ...props }: ThemedButtonProps) {
  const pathname = usePathname()
  const themeClasses = getThemeClasses(pathname)

  return (
    <Button 
      className={cn("border-border/50 text-muted-foreground hover:text-foreground bg-card backdrop-blur-sm font-medium rounded-xl transition-all duration-300 shadow-lg", themeClasses.hoverItem, className)}
      {...props}
    >
      {children}
    </Button>
  )
}