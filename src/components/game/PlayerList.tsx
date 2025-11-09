'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Player } from '@/types'
import { Crown, Check, User } from 'lucide-react'

interface PlayerListProps {
  players: Player[]
  currentUserId?: string
}

export function PlayerList({ players, currentUserId }: PlayerListProps) {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score)

  return (
    <Card className="w-full bg-white/10 backdrop-blur-lg border-white/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-white">
          <User className="h-5 w-5" />
          Players ({players.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <AnimatePresence mode="popLayout">
          {sortedPlayers.map((player, index) => (
            <motion.div
              key={player.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.05 }}
              layout
              className={`flex items-center justify-between p-3 rounded-lg ${
                player.user_id === currentUserId
                  ? 'bg-purple-500/40 border-2 border-purple-300'
                  : 'bg-white/10'
              }`}
            >
              <div className="flex items-center gap-3">
                {player.is_host && (
                  <Crown className="h-4 w-4 text-yellow-400" />
                )}
                <div>
                  <p className="font-semibold text-white">
                    {player.username}
                    {player.user_id === currentUserId && ' (You)'}
                  </p>
                  <p className="text-sm text-white/80 font-medium">
                    Score: {player.score}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {player.is_ready && (
                  <Badge variant="default" className="bg-green-500 text-white">
                    <Check className="h-3 w-3 mr-1" />
                    Ready
                  </Badge>
                )}
                {index === 0 && players.length > 1 && (
                  <Badge variant="default" className="bg-yellow-500 text-white">
                    1st
                  </Badge>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </CardContent>
    </Card>
  )
}
