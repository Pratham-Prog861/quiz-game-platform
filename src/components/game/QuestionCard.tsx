'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Question } from '@/types'
import { Check, X } from 'lucide-react'

interface QuestionCardProps {
  question: Question
  questionNumber: number
  totalQuestions: number
  onAnswer: (answerIndex: number) => void
  selectedAnswer: number | null
  showResult: boolean
  disabled: boolean
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
  selectedAnswer,
  showResult,
  disabled,
}: QuestionCardProps) {
  return (
    <motion.div
      initial={{ rotateY: -90, opacity: 0 }}
      animate={{ rotateY: 0, opacity: 1 }}
      exit={{ rotateY: 90, opacity: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="w-full max-w-3xl mx-auto bg-white dark:from-slate-900 dark:to-slate-800 border-2 shadow-xl">
        <CardHeader>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
              Question {questionNumber} of {totalQuestions}
            </span>
            <span className="text-xs px-3 py-1 rounded-full bg-purple-500 text-white font-bold">
              {question.category}
            </span>
          </div>
          <CardTitle className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">{question.question}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {question.options.map((option, index) => {
            const isSelected = selectedAnswer === index
            const isCorrect = index === question.correct_answer
            const showCorrect = showResult && isCorrect
            const showWrong = showResult && isSelected && !isCorrect

            return (
              <motion.div
                key={index}
                whileHover={!disabled ? { scale: 1.02 } : {}}
                whileTap={!disabled ? { scale: 0.98 } : {}}
              >
                <Button
                  variant={isSelected ? 'default' : 'outline'}
                  className={`w-full justify-start text-left h-auto py-4 px-6 text-base font-semibold ${
                    showCorrect ? 'bg-green-500 hover:bg-green-600 text-white border-green-600' : ''
                  } ${showWrong ? 'bg-red-500 hover:bg-red-600 text-white border-red-600' : ''} ${
                    !showCorrect && !showWrong ? 'text-gray-900 dark:text-white border-2' : ''
                  }`}
                  onClick={() => !disabled && onAnswer(index)}
                  disabled={disabled}
                >
                  <span className="flex-1">{option}</span>
                  {showCorrect && <Check className="ml-2 h-5 w-5" />}
                  {showWrong && <X className="ml-2 h-5 w-5" />}
                </Button>
              </motion.div>
            )
          })}
        </CardContent>
      </Card>
    </motion.div>
  )
}
