"use client"

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

interface PublicRouteProps {
  children: React.ReactNode
  redirectTo?: string
  disableAutoRedirect?: boolean
}

export function PublicRoute({
  children,
  redirectTo = '/dashboard',
  disableAutoRedirect = false,
}: PublicRouteProps) {
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const [isRedirecting, setIsRedirecting] = useState(false)
  const hasRedirectedRef = useRef(false)

  useEffect(() => {
    router.prefetch(redirectTo)
  }, [redirectTo, router])

  useEffect(() => {
    if (disableAutoRedirect) return
    if (!isLoading && isAuthenticated && !hasRedirectedRef.current) {
      hasRedirectedRef.current = true
      setIsRedirecting(true)
      router.replace(redirectTo)
    }
  }, [isAuthenticated, isLoading, redirectTo, router, disableAutoRedirect])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-muted-foreground">Checking session...</p>
        </div>
      </div>
    )
  }

  if (isRedirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground">Redirecting to dashboard...</p>
      </div>
    )
  }

  if (isAuthenticated && !disableAutoRedirect) {
    return null
  }

  return <>{children}</>
}