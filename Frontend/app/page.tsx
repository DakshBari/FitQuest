"use client"

import Link from "next/link"
import { Plus_Jakarta_Sans, DM_Sans } from "next/font/google"
import LandingNav from "@/components/landing/LandingNav"
import HeroSection from "@/components/landing/HeroSection"
import KitchenPreview from "@/components/landing/KitchenPreview"
import MapPreview from "@/components/landing/MapPreview"
import CTASection from "@/components/landing/CTASection"

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-landing-display",
})

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-landing-body",
})

function LandingFooter() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#090D16] px-6 py-10">
      <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-6">
        <Link href="/" className="inline-flex items-center shrink-0">
          <img
            src="/assets/aistudio/fitquest-logo.png"
            alt="FitQuest"
            className="h-6 w-auto"
          />
        </Link>

        <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
          <a href="#overview" className="hover:text-slate-300 transition-colors whitespace-nowrap">Overview</a>
          <a href="#kitchen" className="hover:text-slate-300 transition-colors whitespace-nowrap">Kitchen</a>
          <a href="#map" className="hover:text-slate-300 transition-colors whitespace-nowrap">World Map</a>
          <Link href="/login" className="hover:text-slate-300 transition-colors whitespace-nowrap">Log in</Link>
          <Link href="/signup" className="hover:text-slate-300 transition-colors whitespace-nowrap">Sign up</Link>
        </nav>

        <p className="text-xs text-slate-600 whitespace-nowrap">
          © {new Date().getFullYear()} FitQuest
        </p>
      </div>
    </footer>
  )
}

export default function LandingPage() {
  return (
    <div
      className={`${plusJakartaSans.variable} ${dmSans.variable} min-h-screen bg-[#090D16] text-white`}
      style={{ fontFamily: "var(--font-landing-body), system-ui, sans-serif" }}
    >
      <LandingNav />
      <main>
        {/* 1. Hero with restored Dashboard widget */}
        <HeroSection />

        {/* 2. Restored interactive Kitchen Fuel Gauge */}
        <div id="kitchen">
          <KitchenPreview />
        </div>

        {/* 3. World Map (untouched component) */}
        <div id="map">
          <MapPreview />
        </div>

        {/* 4. Closing CTA */}
        <CTASection />
      </main>
      <LandingFooter />
    </div>
  )
}