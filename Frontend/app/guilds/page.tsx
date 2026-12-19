"use client"

import { useState, useCallback } from "react"
import { Card } from "@/components/ui/card"
import { Sparkles } from "lucide-react"
import { ProtectedLayout } from "@/components/layouts/ProtectedLayout"
import { PageHeader } from "@/components/page-header"
import FriendsComponent from "@/components/guilds/friends"
import { FriendKitchenCard } from "@/components/guilds/FriendKitchenCard"
import { FriendArenaCard } from "@/components/guilds/FriendArenaCard"
import { FriendWorldMapCard } from "@/components/guilds/FriendWorldMapCard"

interface Friend {
  id: string
  name: string
  avatar: string
  level: number
  online: boolean
}

export default function GuildsPage() {
  const [friends, setFriends] = useState<Friend[]>([])

  const handleFriendsChange = useCallback((nextFriends: Friend[]) => {
    setFriends(nextFriends)
  }, [])

  return (
    <ProtectedLayout>
      <div className="min-h-screen flex flex-col bg-background">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-8 lg:px-20 flex-1 flex flex-col pt-2 sm:pt-4 pb-8 space-y-5 sm:space-y-6">
          {/* Modern Header */}
          <PageHeader 
            className="px-0"
            title="Guilds"
            subtitle="Connect with friends and share progress"
          />

      {/* Friends Section */}
      <FriendsComponent onFriendsChange={handleFriendsChange} />

      {/* Activity Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">

        {/* Kitchen Section — LIVE */}
        <FriendKitchenCard friends={friends} />

        {/* Arena Section — LIVE */}
        <FriendArenaCard friends={friends} />

        {/* Sanctuary Section */}
        <Card className="bg-card border border-border p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-[#BF94E5]/10 rounded-lg">
              <Sparkles className="h-5 w-5 text-[#BF94E5]" />
            </div>
            <h3 className="text-lg font-semibold text-foreground">Sanctuary</h3>
          </div>
          <div className="flex flex-col items-center justify-center py-8 gap-2 text-center">
            <p className="text-xs text-muted-foreground/50">Live sanctuary data coming soon</p>
          </div>
        </Card>

        {/* World Map Section — LIVE */}
        <FriendWorldMapCard friends={friends} />
      </div>
        </div>
      </div>
    </ProtectedLayout>
  )
}