"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Moon, Sun, Bell, Search, Menu, X, Settings, LogOut, User } from "lucide-react"
import { useTheme } from "next-themes"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useSidebar } from "@/components/sidebar-context"
import { useAuth } from "@/contexts/AuthContext"
import { getThemeClasses } from "@/lib/pageThemes"
import { cn } from "@/lib/utils"

export function Header() {
  const { theme, setTheme } = useTheme()
  const { collapsed, setCollapsed } = useSidebar()
  const router = useRouter()
  const { user, logout, isAuthenticated } = useAuth() // Added isAuthenticated
  const pathname = usePathname()
  const themeClasses = getThemeClasses(pathname)
  const [notifications, setNotifications] = useState(3)

  const getInitials = (name?: string) => {
    if (!name) return "U"
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map(n => n[0].toUpperCase())
      .join("")
  }

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault()
    logout()
  }

  const pageTitle =
    pathname === '/kitchen' ? 'Kitchen' :
    pathname === '/arena' ? 'Arena' :
    pathname === '/sanctuary' ? 'Sanctuary' :
    pathname === '/ai-coach' ? 'AI Coach' :
    pathname === '/dashboard' ? 'Dashboard' :
    pathname === '/world-map' ? 'World Map' :
    pathname === '/guilds' ? 'Guilds' :
    pathname === '/settings' ? 'Settings' : ''

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border pt-[env(safe-area-inset-top)] transition-all duration-300">
      <div className="flex items-center justify-between h-14 lg:h-16 px-3 sm:px-4 gap-2">
        {/* Left Side */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className={cn("hidden lg:inline-flex text-muted-foreground hover:text-foreground hover:bg-accent transition-all duration-300", themeClasses.hoverItem)}
          >
            {collapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
          </Button>

          <Link href="/dashboard" className="flex items-center shrink-0 min-h-[44px] px-1" aria-label="FitQuest Dashboard">
            <img
              src="/assets/aistudio/fitquest-logo-light.png"
              alt="FitQuest"
              className="h-6 w-auto hidden sm:block dark:hidden"
            />
            <img
              src="/assets/aistudio/fitquest-logo.png"
              alt="FitQuest"
              className="h-6 w-auto hidden sm:dark:block"
            />
            <div className="flex sm:hidden h-8 w-8 items-center justify-center rounded-lg bg-[#090D16] p-1">
              <img
                src="/assets/aistudio/fitquest-icon.png"
                alt="FitQuest"
                className="h-full w-full object-contain"
              />
            </div>
          </Link>

          {pageTitle && (
            <span
              className={cn("sm:hidden text-base font-semibold truncate", themeClasses.theme.primary)}
              style={themeClasses.textGradientStyle || undefined}
            >
              {pageTitle}
            </span>
          )}
          
          <div className="relative hidden md:block">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search workouts, meals..."
              className="pl-10 w-64 lg:w-80 bg-muted/50 border-border/50 focus:border-primary/50 focus:ring-1 focus:ring-primary/20"
            />
          </div>
        </div>

        {/* Center - Page Title */}
        <div className="hidden lg:block">
          <h1 
            className={cn("text-xl font-semibold", themeClasses.theme.primary)}
            style={themeClasses.textGradientStyle || undefined}
          >
            {pathname === '/kitchen' && 'The Kitchen'}
            {pathname === '/arena' && 'The Arena'}
            {pathname === '/sanctuary' && 'The Sanctuary'}
            {pathname === '/ai-coach' && 'FitQuest AI'}
            {pathname === '/dashboard' && 'Dashboard'}
            {pathname === '/world-map' && 'World Map'}
            {pathname === '/guilds' && 'Guilds'}
            {pathname === '/settings' && 'Settings'}
          </h1>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Notifications (Hide if not logged in) */}
          {isAuthenticated && (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className={cn("relative h-10 w-10 sm:h-9 sm:w-9 text-muted-foreground hover:text-foreground hover:bg-accent transition-all duration-300", themeClasses.hoverItem)}
            >
              <Bell className="h-5 w-5" />
              {notifications > 0 && (
                <span 
                  className={cn("absolute top-0.5 right-0.5 h-4 min-w-[16px] px-1 rounded-full text-[10px] font-bold text-white flex items-center justify-center shadow-lg", themeClasses.buttonGradient)}
                  style={themeClasses.buttonGradientStyle || undefined}
                >
                  {notifications > 9 ? '9+' : notifications}
                </span>
              )}
            </Button>
          )}

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            aria-label="Toggle theme"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            className="h-10 w-10 sm:h-9 sm:w-9 text-muted-foreground hover:text-foreground hover:bg-accent transition-all duration-300"
          >
            <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
            <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
          </Button>

          {/* PROFILE SECTION - LOGIC CHANGE */}
          {isAuthenticated ? (
            // Logged In -> Show Dropdown
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="relative flex h-10 w-10 items-center justify-center focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-full">
                  <Avatar className={cn("h-8 w-8 sm:h-9 sm:w-9 border-2 cursor-pointer hover:border-primary transition-all duration-300", `border-${themeClasses.theme.primary?.replace('text-', '') || 'primary'}/50`)}>
                    {user?.avatar ? (
                      <AvatarImage
                        src={user.avatar}
                        alt={user?.username || "User"}
                      />
                    ) : null}
                    <AvatarFallback 
                      className={cn("bg-muted font-semibold text-sm", themeClasses.theme.primary)}
                    >
                      {getInitials(user?.username)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-background shadow-sm" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-card/95 backdrop-blur-xl border border-border/50 shadow-2xl">
                <div className="px-3 py-2">
                  <div className="text-sm font-semibold text-foreground">
                    {user?.username || 'User'}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {user?.email || 'user@fitquest.com'}
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => router.push("/profile")}
                  className="cursor-pointer"
                >
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push("/settings")}
                  className="cursor-pointer"
                >
                  <Settings className="mr-2 h-4 w-4" />
                  Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="cursor-pointer text-red-600 focus:text-red-600 dark:text-red-400 dark:focus:text-red-400"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            // Logged Out -> Show Login Button
            <Button 
              onClick={() => router.push('/login')}
              className="bg-[#8b5cf6] hover:bg-[#7c3aed] text-white font-medium"
            >
              Login
            </Button>
          )}
        </div>
      </div>
    </header>
  )
}