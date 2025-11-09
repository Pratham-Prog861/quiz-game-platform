'use client'

import { useEffect, useState, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/hooks/useAuth'
import { useGame } from '@/hooks/useGame'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PlayerList } from '@/components/game/PlayerList'
import { QuestionCard } from '@/components/game/QuestionCard'
import { Timer } from '@/components/game/Timer'
import { Leaderboard } from '@/components/game/Leaderboard'
import { ArrowLeft, Play, Check } from 'lucide-react'
import { calculateScore } from '@/lib/utils'
import confetti from 'canvas-confetti'
import toast from 'react-hot-toast'

export default function RoomPage() {
  const router = useRouter()
  const params = useParams()
  const roomId = params.id as string
  const { user, loading: authLoading } = useAuth()
  const { gameState, loading, updatePlayerReady, submitAnswer, startGame, nextQuestion, endGame } = useGame(
    roomId,
    user?.id || null
  )

  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [hasAnswered, setHasAnswered] = useState(false)
  const [showResult, setShowResult] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [nextQuestionIn, setNextQuestionIn] = useState<number | null>(null)
  const progressingRef = useRef(false)

  useEffect(() => {
    console.log("Room page - User info:", {
      user: user ? { id: user.id, email: user.email } : null,
      roomId,
      authLoading
    });
  }, [user, roomId, authLoading]);

  const currentQuestion = gameState.questions[gameState.room?.current_question_index || 0]
  const isWaiting = gameState.room?.status === 'waiting'
  const isActive = gameState.room?.status === 'active'
  const isFinished = gameState.room?.status === 'finished'
  const allPlayersReady = gameState.players.every((p) => p.is_ready || p.is_host)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/')
    }
  }, [user, authLoading, router])

  useEffect(() => {
    console.log("Question changed:", {
      questionIndex: gameState.room?.current_question_index,
      isActive,
      currentQuestion: currentQuestion?.id
    });
    
    if (isActive && currentQuestion) {
      setSelectedAnswer(null)
      setHasAnswered(false)
      setShowResult(false)
      setTimeRemaining(currentQuestion.time_limit)
      setNextQuestionIn(null)
    }
  }, [gameState.room?.current_question_index, isActive, currentQuestion])

  useEffect(() => {
    if (isFinished && gameState.players.length > 0) {
      const winner = [...gameState.players].sort((a, b) => b.score - a.score)[0]
      if (winner.user_id === user?.id) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        })
        toast.success('🎉 Congratulations! You won!')
      }
    }
  }, [isFinished, gameState.players, user])

  // Auto-progress to next question when all players have answered (host only)
  useEffect(() => {
    if (!isActive || !gameState.isHost || !currentQuestion) {
      setNextQuestionIn(null);
      progressingRef.current = false;
      return;
    }

    const currentQuestionId = currentQuestion.id;
    const allAnswered = gameState.players.every((p) =>
      p.answered_questions.includes(currentQuestionId)
    );

    if (allAnswered && showResult && !progressingRef.current) {
      console.log("All players answered, moving to next question in 3 seconds...");
      progressingRef.current = true;
      setNextQuestionIn(3);
      
      const countdown = setInterval(() => {
        setNextQuestionIn((prev) => {
          if (prev === null || prev <= 1) {
            clearInterval(countdown);
            return null;
          }
          return prev - 1;
        });
      }, 1000);

      const timer = setTimeout(async () => {
        const nextIndex = gameState.room!.current_question_index + 1;
        console.log("Moving to next question:", { nextIndex, totalQuestions: gameState.questions.length });
        
        if (nextIndex >= gameState.questions.length) {
          console.log("Game over, ending game...");
          await endGame();
        } else {
          console.log("Loading next question...");
          await nextQuestion();
        }
        setNextQuestionIn(null);
        progressingRef.current = false;
      }, 3000);

      return () => {
        clearTimeout(timer);
        clearInterval(countdown);
      };
    } else if (!allAnswered || !showResult) {
      setNextQuestionIn(null);
      progressingRef.current = false;
    }
  }, [gameState.players, showResult, isActive, gameState.isHost, currentQuestion, gameState.room, gameState.questions.length, nextQuestion, endGame])

  const handleAnswer = async (answerIndex: number) => {
    if (hasAnswered) return
    setSelectedAnswer(answerIndex)
    setHasAnswered(true)
    await submitAnswer(answerIndex, timeRemaining)
    
    setTimeout(() => {
      setShowResult(true)
    }, 500)
  }

  const handleTimeUp = () => {
    if (!hasAnswered && selectedAnswer === null) {
      setHasAnswered(true)
      setShowResult(true)
    }
  }

  const handleReady = () => {
    console.log("Ready button clicked", {
      currentPlayer: gameState.currentPlayer,
      currentReadyStatus: gameState.currentPlayer?.is_ready,
      newStatus: !gameState.currentPlayer?.is_ready
    });
    updatePlayerReady(!gameState.currentPlayer?.is_ready)
  }

  const handleStartGame = () => {
    if (!allPlayersReady) {
      toast.error('All players must be ready!')
      return
    }
    if (gameState.players.length < 2) {
      toast.error('Need at least 2 players to start!')
      return
    }
    startGame()
  }

  const handleLeaveRoom = () => {
    router.push('/lobby')
  }

  if (authLoading || loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800">
        <div className="text-white text-2xl">Loading...</div>
      </div>
    )
  }

  if (!gameState.room) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-600 via-blue-600 to-purple-800">
        <Card>
          <CardHeader>
            <CardTitle>Room not found</CardTitle>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push('/lobby')}>Back to Lobby</Button>
          </CardContent>
        </Card>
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
            <h1 className="text-3xl font-bold text-white mb-1">{gameState.room.room_name}</h1>
            <p className="text-white/80 font-semibold text-lg">Room Code: {gameState.room.room_code}</p>
          </div>
          <Button variant="outline" className="border-white/30 text-white" onClick={handleLeaveRoom}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Leave Room
          </Button>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence mode="wait">
              {isWaiting && (
                <motion.div
                  key="waiting"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <Card className="bg-white/10 backdrop-blur-lg border-white/20">
                    <CardHeader>
                      <CardTitle className="text-white text-center text-2xl">Waiting for Players</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-white text-center text-lg font-medium">
                        Share the room code with your friends to join!
                      </p>
                      <div className="flex justify-center gap-4">
                        {gameState.isHost ? (
                          <Button
                            size="lg"
                            onClick={handleStartGame}
                            disabled={!allPlayersReady || gameState.players.length < 2}
                            className="gap-2"
                          >
                            <Play className="h-5 w-5" />
                            Start Game
                          </Button>
                        ) : (
                          <Button
                            size="lg"
                            onClick={handleReady}
                            variant={gameState.currentPlayer?.is_ready ? 'secondary' : 'default'}
                            className="gap-2"
                          >
                            <Check className="h-5 w-5" />
                            {gameState.currentPlayer?.is_ready ? 'Ready!' : 'Ready Up'}
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {isActive && currentQuestion && (
                <motion.div
                  key={`question-${gameState.room.current_question_index}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <Timer
                    duration={currentQuestion.time_limit}
                    onTimeUp={handleTimeUp}
                    isActive={!hasAnswered}
                  />
                  <QuestionCard
                    question={currentQuestion}
                    questionNumber={gameState.room.current_question_index + 1}
                    totalQuestions={gameState.questions.length}
                    onAnswer={handleAnswer}
                    selectedAnswer={selectedAnswer}
                    showResult={showResult}
                    disabled={hasAnswered}
                  />
                  {nextQuestionIn !== null && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center"
                    >
                      <Card className="bg-blue-500/20 backdrop-blur-lg border-blue-400/50">
                        <CardContent className="py-4">
                          <p className="text-white text-lg font-bold">
                            Next question in {nextQuestionIn}...
                          </p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  )}
                </motion.div>
              )}

              {isFinished && (
                <motion.div
                  key="finished"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <Leaderboard players={gameState.players} showFinal={true} />
                  <div className="mt-6 flex justify-center gap-4">
                    <Button size="lg" onClick={handleLeaveRoom}>
                      Back to Lobby
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-6">
            <PlayerList players={gameState.players} currentUserId={user.id} />
            {isActive && !isFinished && (
              <Leaderboard players={gameState.players} />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
