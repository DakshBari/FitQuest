"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

const navLinks = [
  { label: "Overview", href: "#overview" },
  { label: "Kitchen", href: "#kitchen" },
  { label: "World Map", href: "#map" },
  { label: "Log in", href: "/login", isRoute: true },
]

export default function LandingNav() {
  const [scrolled, setScrolled] = useState(false)
  const { isAuthenticated } = useAuth()
  const router = useRouter()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12)
    handler()
    window.addEventListener("scroll", handler, { passive: true })
    return () => window.removeEventListener("scroll", handler)
  }, [])

  return (
    <header
      className={[
        "fixed top-0 left-0 right-0 z-50 transition-colors duration-200",
        scrolled
          ? "bg-[#090D16]/90 backdrop-blur-md border-b border-white/[0.08]"
          : "bg-transparent border-b border-transparent",
      ].join(" ")}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 sm:gap-8 px-4 sm:px-6">
        {/* Brand logo */}
        <Link
          href="/"
          className="flex items-center shrink-0 min-h-[44px]"
          aria-label="FitQuest Home"
        >
          <img
            src="/assets/aistudio/fitquest-logo.png"
            alt="FitQuest"
            className="h-6 sm:h-7 w-auto"
          />
        </Link>

        {/* Navigation */}
        <nav className="hidden md:flex items-center gap-7">
          {navLinks.map((link) =>
            link.isRoute ? (
              !isAuthenticated && (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-sm font-medium text-slate-400 hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  {link.label}
                </Link>
              )
            ) : (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-400 hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        {/* Primary action */}
        <div className="shrink-0 flex items-center gap-2">
          {isAuthenticated ? (
            <button
              onClick={() => router.push("/dashboard")}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white min-h-[40px] px-3.5 sm:px-4 py-2 text-sm font-medium text-slate-950 hover:bg-slate-200 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Open app
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white min-h-[40px] px-3.5 sm:px-4 py-2 text-sm font-medium text-slate-950 hover:bg-slate-200 transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Get started
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
