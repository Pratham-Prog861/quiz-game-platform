'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { Room } from '@/types'
import { RoomCard } from '@/components/room/RoomCard'
import { CreateRoomDialog } from '@/components/room/CreateRoomDialog'
import { JoinRoomDialog } from '@/components/room/JoinRoomDialog'
import { Button } from '@/components/ui/button'
import { LogOut, RefreshCw } from 'lucide-react'
import { useRealtime } from '@/hooks/useRealtime'

export default function LobbyPage() {
  const router = useRouter()
  const { user, loading, logout } = useAuth()
  const [rooms, setRooms] = useState<Room[]>([])
  const [playerCounts, setPlayerCounts] = useState<Record<string, number>>({})
  const [loadingRooms, setLoadingRooms] = useState(true)

  const fetchRooms = async () => {
    try {
      const { data: roomList, error } = await supabase
        .from('rooms')
        .select('*')
        .eq('status', 'waiting')
        .order('created_at', { ascending: false })
        .limit(20)

      if (error) throw error

      setRooms(roomList || [])

      const counts: Record<string, number> = {}
      for (const room of roomList || []) {
        const { data: players } = await supabase
          .from('players')
          .select('id')
          .eq('room_id', room.id)

        counts[room.id] = players?.length || 0
      }
      setPlayerCounts(counts)
    } catch (error) {
      console.error('Failed to fetch rooms:', error)
    } finally {
      setLoadingRooms(false)
    }
  }

  useEffect(() => {
    if (!loading && !user) {
      router.push('/')
      return
    }
    if (user) {
      fetchRooms()
    }
  }, [user, loading, router])

  useRealtime(
    'rooms',
    () => {
      fetchRooms()
    },
    !!user
  )

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800">
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Game Lobby</h1>
            <p className="text-white/80">Welcome, {user.user_metadata?.name || 'Guest'}!</p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="border-white/30 text-white" onClick={fetchRooms}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button variant="outline" className="border-white/30 text-white" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex gap-4 mb-8 justify-center"
        >
          <CreateRoomDialog userId={user.id} username={user.user_metadata?.name || 'Guest'} />
          <JoinRoomDialog userId={user.id} username={user.user_metadata?.name || 'Guest'} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <h2 className="text-2xl font-bold text-white mb-4">Available Rooms</h2>
          {loadingRooms ? (
            <div className="text-white text-center py-12">Loading rooms...</div>
          ) : rooms.length === 0 ? (
            <div className="text-white text-center py-12 bg-white/10 rounded-lg backdrop-blur-sm">
              <p className="text-xl mb-2">No rooms available</p>
              <p className="text-white/70">Create a new room to get started!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rooms.map((room, index) => (
                <motion.div
                  key={room.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <RoomCard room={room} playerCount={playerCounts[room.id] || 0} />
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  )
}
