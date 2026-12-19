"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import DashboardPreview from "./DashboardPreview"

export default function HeroSection() {
  const { isAuthenticated } = useAuth()

  return (
    <section
      id="overview"
      className="relative px-4 sm:px-6 pt-24 pb-14 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24 bg-[#090D16] border-b border-white/[0.06] overflow-x-clip"
    >
      <div className="mx-auto max-w-7xl w-full">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-8 items-center">

          {/* Left: editorial copy */}
          <div className="flex flex-col gap-5 sm:gap-6">
            <h1
              className="font-[family-name:var(--font-landing-display)] text-3xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.08] text-white"
              style={{ textWrap: "balance" }}
            >
              Train with structure.
              <br />
              Fuel with precision.
            </h1>

            <p className="text-[15px] sm:text-[17px] text-slate-400 leading-relaxed max-w-md">
              {isAuthenticated
                ? "Your workspace is ready. Pick up where you left off with today's meals, workouts, and mapped routes."
                : "One calm workspace to log workouts, balance protein, carbs, and fats around your diet, map outdoor runs, and track recovery."}
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 pt-1">
              {isAuthenticated ? (
                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white min-h-[46px] px-5 py-2.5 text-sm font-medium text-slate-950 hover:bg-slate-200 transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  Open dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/signup"
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-white min-h-[46px] px-5 py-2.5 text-sm font-medium text-slate-950 hover:bg-slate-200 transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    Create free account
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <a
                    href="#kitchen"
                    className="inline-flex items-center justify-center min-h-[44px] sm:min-h-0 text-sm font-medium text-slate-400 hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0"
                  >
                    Try the kitchen demo
                  </a>
                </>
              )}
            </div>

            {/* Quiet unboxed module index (replaces fabricated stats) */}
            <div className="pt-4 border-t border-white/[0.07] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-slate-500">
              <span>Workouts</span>
              <span aria-hidden="true">·</span>
              <span>Macro tracking</span>
              <span aria-hidden="true">·</span>
              <span>Route map</span>
              <span aria-hidden="true">·</span>
              <span>Recovery</span>
            </div>
          </div>

          {/* Right: Dashboard widget preview */}
          <div>
            <DashboardPreview />
          </div>

        </div>
      </div>
    </section>
  )
}
