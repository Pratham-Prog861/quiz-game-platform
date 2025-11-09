'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Room } from '@/types'
import { Users, Lock, Unlock } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface RoomCardProps {
  room: Room
  playerCount: number
}

export function RoomCard({ room, playerCount }: RoomCardProps) {
  const router = useRouter()

  const handleJoin = () => {
    router.push(`/room/${room.id}`)
  }

  const isFull = playerCount >= room.max_players

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="h-full bg-gradient-to-br from-white to-purple-50 dark:from-slate-900 dark:to-slate-800 border-2 hover:border-purple-500 transition-colors">
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg font-bold text-gray-900 dark:text-white">{room.room_name}</CardTitle>
            {room.is_private ? (
              <Lock className="h-4 w-4 text-gray-600 dark:text-gray-400" />
            ) : (
              <Unlock className="h-4 w-4 text-gray-600 dark:text-gray-400" />
            )}
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <Users className="h-4 w-4" />
            <span className="font-medium">
              {playerCount}/{room.max_players} players
            </span>
          </div>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex gap-2 flex-wrap">
            <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">{room.category}</Badge>
            <Badge variant={room.status === 'waiting' ? 'default' : 'outline'} className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
              {room.status}
            </Badge>
          </div>
          <p className="text-sm font-mono bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100 px-3 py-2 rounded font-bold">
            Code: {room.room_code}
          </p>
        </CardContent>
        <CardFooter>
          <Button
            className="w-full"
            onClick={handleJoin}
            disabled={isFull || room.status !== 'waiting'}
          >
            {isFull ? 'Room Full' : room.status !== 'waiting' ? 'In Progress' : 'Join Room'}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  )
}
