"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"

export default function CTASection() {
  const { isAuthenticated } = useAuth()

  return (
    <section className="px-4 sm:px-6 py-16 sm:py-24 bg-[#090D16] border-t border-white/[0.06]">
      <div className="mx-auto max-w-2xl text-center flex flex-col items-center gap-5 sm:gap-6">
        <h2
          className="font-[family-name:var(--font-landing-display)] text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-white"
          style={{ textWrap: "balance" }}
        >
          Built for consistent training.
        </h2>

        <p className="text-[15px] sm:text-base text-slate-400 leading-relaxed max-w-lg">
          {isAuthenticated
            ? "Open your dashboard to check today's remaining macros, workouts, and mapped routes."
            : "Create an account to log workouts, track daily nutrition around your diet preferences, and map your routes."}
        </p>

        <div className="pt-1 w-full sm:w-auto">
          <Link
            href={isAuthenticated ? "/dashboard" : "/signup"}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-white min-h-[46px] px-6 py-3 text-sm font-medium text-slate-950 hover:bg-slate-200 transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            {isAuthenticated ? "Open dashboard" : "Create free account"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-slate-500 pt-1">
          <span>Free to start</span>
          <span aria-hidden="true">·</span>
          <span>No credit card required</span>
        </div>
      </div>
    </section>
  )
}
