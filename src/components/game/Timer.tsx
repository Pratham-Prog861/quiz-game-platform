'use client'

import { useEffect, useState } from 'react'
import { Progress } from '@/components/ui/progress'
import { motion } from 'framer-motion'
import { formatTime } from '@/lib/utils'

interface TimerProps {
  duration: number
  onTimeUp: () => void
  isActive: boolean
}

export function Timer({ duration, onTimeUp, isActive }: TimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(duration)

  useEffect(() => {
    setTimeRemaining(duration)
  }, [duration])

  useEffect(() => {
    if (!isActive) return

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [isActive])

  // Call onTimeUp when time reaches 0
  useEffect(() => {
    if (timeRemaining === 0 && isActive) {
      onTimeUp()
    }
  }, [timeRemaining, isActive, onTimeUp])

  const percentage = (timeRemaining / duration) * 100
  const isUrgent = timeRemaining <= 5

  return (
    <motion.div
      className="w-full space-y-2 bg-white/10 backdrop-blur-lg border-white/20 rounded-lg p-4"
      animate={isUrgent ? { scale: [1, 1.02, 1] } : {}}
      transition={{ repeat: Infinity, duration: 0.5 }}
    >
      <div className="flex justify-between items-center">
        <span className={`text-sm font-bold ${isUrgent ? 'text-red-400' : 'text-white'}`}>
          Time Remaining
        </span>
        <span className={`text-2xl font-bold ${isUrgent ? 'text-red-400' : 'text-white'}`}>
          {formatTime(timeRemaining)}
        </span>
      </div>
      <Progress
        value={percentage}
        className={`h-4 ${isUrgent ? 'bg-red-200' : 'bg-white/20'}`}
      />
    </motion.div>
  )
}
