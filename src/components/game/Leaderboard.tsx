'use client'

import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Player } from '@/types'
import { Trophy, Medal, Award } from 'lucide-react'

interface LeaderboardProps {
  players: Player[]
  showFinal?: boolean
}

export function Leaderboard({ players, showFinal = false }: LeaderboardProps) {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score)

  const getPositionIcon = (position: number) => {
    switch (position) {
      case 0:
        return <Trophy className="h-6 w-6 text-yellow-500" />
      case 1:
        return <Medal className="h-6 w-6 text-gray-400" />
      case 2:
        return <Award className="h-6 w-6 text-orange-600" />
      default:
        return null
    }
  }

  const getPositionColor = (position: number) => {
    switch (position) {
      case 0:
        return 'from-yellow-400 to-yellow-600'
      case 1:
        return 'from-gray-300 to-gray-500'
      case 2:
        return 'from-orange-400 to-orange-600'
      default:
        return 'from-blue-400 to-blue-600'
    }
  }

  return (
    <Card className="w-full bg-white/10 backdrop-blur-lg border-white/20">
      <CardHeader>
        <CardTitle className="text-center text-white text-xl">
          {showFinal ? '🎉 Final Results 🎉' : 'Leaderboard'}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {sortedPlayers.map((player, index) => (
          <motion.div
            key={player.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`relative overflow-hidden rounded-lg p-4 ${
              index === 0 && showFinal
                ? 'bg-gradient-to-r from-yellow-400/30 to-yellow-600/30 border-2 border-yellow-400'
                : 'bg-white/10'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-br ${getPositionColor(index)} text-white font-bold`}>
                  {getPositionIcon(index) || index + 1}
                </div>
                <div>
                  <p className="font-semibold text-lg text-white">{player.username}</p>
                  <p className="text-sm text-white/80 font-medium">
                    {player.answered_questions.length} questions answered
                  </p>
                </div>
              </div>
              <div className="text-right">
                <motion.p
                  className="text-2xl font-bold text-white"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: index * 0.1 + 0.2 }}
                >
                  {player.score}
                </motion.p>
                <p className="text-xs text-white/70 font-medium">points</p>
              </div>
            </div>
          </motion.div>
        ))}
      </CardContent>
    </Card>
  )
}
