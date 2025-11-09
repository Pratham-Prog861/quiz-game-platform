'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { LoginForm } from '@/components/auth/LoginForm'
import { SignupForm } from '@/components/auth/SignupForm'
import { Input } from '@/components/ui/input'
import { Sparkles, Zap, Users, Trophy } from 'lucide-react'
import toast from 'react-hot-toast'

export default function HomePage() {
  const router = useRouter()
  const { user, loading, loginAsGuest } = useAuth()
  const [showAuth, setShowAuth] = useState<'login' | 'signup' | null>(null)
  const [guestName, setGuestName] = useState('')
  const [guestLoading, setGuestLoading] = useState(false)

  useEffect(() => {
    if (user && !loading) {
      router.push('/lobby')
    }
  }, [user, loading, router])

  const handleGuestLogin = async () => {
    if (!guestName.trim()) {
      toast.error('Please enter a username')
      return
    }
    setGuestLoading(true)
    try {
      await loginAsGuest(guestName)
    } catch (error) {
      // Error handled by hook
    } finally {
      setGuestLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    )
  }

  if (showAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800 p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {showAuth === 'login' ? (
            <LoginForm
              onSuccess={() => router.push('/lobby')}
              onSwitchToSignup={() => setShowAuth('signup')}
            />
          ) : (
            <SignupForm
              onSuccess={() => router.push('/lobby')}
              onSwitchToLogin={() => setShowAuth('login')}
            />
          )}
          <div className="text-center mt-4">
            <Button variant="link" className="text-white" onClick={() => setShowAuth(null)}>
              Back to Home
            </Button>
          </div>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800 overflow-hidden">
      <div className="container mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h1 className="text-6xl md:text-8xl font-bold text-white mb-6 flex items-center justify-center gap-4">
            <Sparkles className="h-16 w-16 md:h-24 md:w-24" />
            QuizMaster
          </h1>
          <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto">
            Real-time multiplayer quiz battles. Challenge your friends and prove your knowledge!
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="max-w-md mx-auto bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 shadow-2xl"
        >
          <h2 className="text-2xl font-bold text-white mb-6 text-center">Get Started</h2>
          
          <div className="space-y-4 mb-6">
            <div>
              <Input
                placeholder="Enter your username"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="bg-white/20 border-white/30 text-white placeholder:text-white/60"
                onKeyDown={(e) => e.key === 'Enter' && handleGuestLogin()}
              />
            </div>
            <Button
              size="lg"
              className="w-full bg-white text-purple-600 hover:bg-white/90"
              onClick={handleGuestLogin}
              disabled={guestLoading}
            >
              {guestLoading ? 'Joining...' : 'Play as Guest'}
            </Button>
          </div>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/30"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-transparent text-white/70">or</span>
            </div>
          </div>

          <div className="space-y-3">
            <Button
              size="lg"
              variant="outline"
              className="w-full border-white/30 text-white hover:bg-white/10"
              onClick={() => setShowAuth('login')}
            >
              Login
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="w-full border-white/30 text-white hover:bg-white/10"
              onClick={() => setShowAuth('signup')}
            >
              Sign Up
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8 }}
          className="grid md:grid-cols-3 gap-8 mt-16 max-w-4xl mx-auto"
        >
          <div className="text-center text-white">
            <Zap className="h-12 w-12 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Real-Time Action</h3>
            <p className="text-white/80">Instant synchronization across all players</p>
          </div>
          <div className="text-center text-white">
            <Users className="h-12 w-12 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Multiplayer Fun</h3>
            <p className="text-white/80">Play with 2-10 friends simultaneously</p>
          </div>
          <div className="text-center text-white">
            <Trophy className="h-12 w-12 mx-auto mb-4" />
            <h3 className="text-xl font-bold mb-2">Compete & Win</h3>
            <p className="text-white/80">Climb the leaderboard and earn achievements</p>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
