'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { useRouter } from 'next/navigation'
import Navbar from '../../components/Navbar'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Users, Clock, Trophy, CheckCircle, XCircle, ArrowRight } from 'lucide-react'
import { createRealtimeClient } from '@/lib/supabase'

interface Player {
  playerId: string
  playerName: string
  isReady: boolean
  totalPoints: number
}

interface Question {
  questionId: string
  question: string
  options: string[]
  correctAnswer: string
  category: string
  difficulty: string
  timeLimit: number
  answers: any[]
}

interface Game {
  id: string
  lobbyCode: string
  hostId: string
  players: Player[]
  questions: Question[]
  currentQuestionIndex: number
  gameStatus: 'waiting' | 'playing' | 'finished'
  createdAt: string
  updatedAt: string
  finishedAt?: string
}

export default function GamePage({ params }: { params: { lobbyCode: string } }) {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [game, setGame] = useState<Game | null>(null)
  const [gameLoading, setGameLoading] = useState(true)
  const [error, setError] = useState('')
  const [timeLeft, setTimeLeft] = useState(15)
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [hasAnswered, setHasAnswered] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [realtimeClient] = useState(() => createRealtimeClient())

  const lobbyCode = params.lobbyCode

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth')
    }
  }, [user, loading, router])

  const fetchGame = useCallback(async () => {
    try {
      const response = await fetch(`/api/games/${lobbyCode}`)
      if (response.ok) {
        const data = await response.json()
        setGame(data.game)
        setError('')
      } else {
        const errorData = await response.json()
        setError(errorData.error)
      }
    } catch (err) {
      setError('Failed to fetch game')
    } finally {
      setGameLoading(false)
    }
  }, [lobbyCode])

  useEffect(() => {
    fetchGame()
  }, [fetchGame])

  // Set up real-time subscription
  useEffect(() => {
    if (!game) return

    const channel = realtimeClient
      .channel(`game-${lobbyCode}`)
      .on('broadcast', { event: 'game-update' }, (payload) => {
        setGame(payload.payload.game)
      })
      .subscribe()

    return () => {
      channel.unsubscribe()
    }
  }, [game, lobbyCode, realtimeClient])

  // Timer effect
  useEffect(() => {
    if (game?.gameStatus === 'playing' && game.currentQuestionIndex >= 0 && !hasAnswered) {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setHasAnswered(true)
            setShowResults(true)
            return 0
          }
          return prev - 1
        })
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [game?.gameStatus, game?.currentQuestionIndex, hasAnswered])

  // Reset timer when question changes
  useEffect(() => {
    if (game?.gameStatus === 'playing' && game.currentQuestionIndex >= 0) {
      setTimeLeft(15)
      setSelectedAnswer('')
      setHasAnswered(false)
      setShowResults(false)
    }
  }, [game?.currentQuestionIndex])

  const handleAnswerSelect = (answer: string) => {
    if (hasAnswered) return
    setSelectedAnswer(answer)
  }

  const handleSubmitAnswer = async () => {
    if (!selectedAnswer || hasAnswered || !game) return

    setHasAnswered(true)
    setShowResults(true)

    try {
      const timeToAnswer = 15 - timeLeft
      const response = await fetch(`/api/games/${lobbyCode}/answer`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          answer: selectedAnswer,
          timeToAnswer,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        // Broadcast update to other players
        realtimeClient.channel(`game-${lobbyCode}`).send({
          type: 'broadcast',
          event: 'game-update',
          payload: { game: data.game }
        })
      }
    } catch (error) {
      console.error('Error submitting answer:', error)
    }
  }

  const handleNextQuestion = async () => {
    if (!game || game.hostId !== user?.supabaseId) return

    try {
      const response = await fetch(`/api/games/${lobbyCode}/next`, {
        method: 'POST',
      })

      if (response.ok) {
        const data = await response.json()
        // Broadcast update to all players
        realtimeClient.channel(`game-${lobbyCode}`).send({
          type: 'broadcast',
          event: 'game-update',
          payload: { game: data.game }
        })
      }
    } catch (error) {
      console.error('Error advancing game:', error)
    }
  }

  const handleToggleReady = async () => {
    if (!game) return

    const player = game.players.find(p => p.playerId === user?.supabaseId)
    if (!player) return

    try {
      const response = await fetch(`/api/games/${lobbyCode}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'toggleReady',
          isReady: !player.isReady,
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setGame(data.game)
        // Broadcast update to all players
        realtimeClient.channel(`game-${lobbyCode}`).send({
          type: 'broadcast',
          event: 'game-update',
          payload: { game: data.game }
        })
      }
    } catch (error) {
      console.error('Error toggling ready status:', error)
    }
  }

  const handleStartGame = async () => {
    if (!game || game.hostId !== user?.supabaseId) return

    try {
      const response = await fetch(`/api/games/${lobbyCode}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'startGame',
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setGame(data.game)
        // Broadcast update to all players
        realtimeClient.channel(`game-${lobbyCode}`).send({
          type: 'broadcast',
          event: 'game-update',
          payload: { game: data.game }
        })
      }
    } catch (error) {
      console.error('Error starting game:', error)
    }
  }

  if (loading || gameLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading game...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
        <Navbar />
        <div className="flex items-center justify-center py-12">
          <div className="card text-center">
            <XCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Error</h1>
            <p className="text-gray-600 mb-4">{error}</p>
            <button
              onClick={() => router.push('/')}
              className="btn-primary"
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!game) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
        <Navbar />
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading game...</p>
          </div>
        </div>
      </div>
    )
  }

  const currentPlayer = game.players.find(p => p.playerId === user.supabaseId)
  const isHost = game.hostId === user.supabaseId
  const currentQuestion = game.questions[game.currentQuestionIndex]

  // Waiting room
  if (game.gameStatus === 'waiting') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
        <Navbar />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="card"
          >
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Game Lobby</h1>
              <p className="text-gray-600">Lobby Code: <span className="font-mono font-bold text-primary-600">{game.lobbyCode}</span></p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Players List */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Players ({game.players.length})
                </h2>
                <div className="space-y-2">
                  {game.players.map((player, index) => (
                    <motion.div
                      key={player.playerId}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.1 }}
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        player.isReady ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          player.isReady ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
                        }`}>
                          {player.isReady ? <CheckCircle className="w-4 h-4" /> : index + 1}
                        </div>
                        <span className="font-medium">{player.playerName}</span>
                        {player.playerId === game.hostId && (
                          <span className="text-xs bg-primary-100 text-primary-600 px-2 py-1 rounded">Host</span>
                        )}
                      </div>
                      {player.isReady && <CheckCircle className="w-5 h-5 text-green-500" />}
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Game Controls */}
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4">Game Controls</h2>
                
                {currentPlayer && (
                  <div className="mb-6">
                    <button
                      onClick={handleToggleReady}
                      className={`w-full py-3 px-4 rounded-lg font-medium transition-colors duration-200 ${
                        currentPlayer.isReady
                          ? 'bg-red-500 hover:bg-red-600 text-white'
                          : 'bg-green-500 hover:bg-green-600 text-white'
                      }`}
                    >
                      {currentPlayer.isReady ? 'Not Ready' : 'Ready'}
                    </button>
                  </div>
                )}

                {isHost && (
                  <div className="space-y-4">
                    <div className="text-sm text-gray-600">
                      All players must be ready to start the game
                    </div>
                    <button
                      onClick={handleStartGame}
                      disabled={!game.players.every(p => p.isReady) || game.players.length < 2}
                      className="btn-primary w-full py-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Start Game
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    )
  }

  // Game finished
  if (game.gameStatus === 'finished') {
    const sortedPlayers = [...game.players].sort((a, b) => b.totalPoints - a.totalPoints)
    const winner = sortedPlayers[0]

    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
        <Navbar />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="card text-center"
          >
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-8 h-8 text-yellow-600" />
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Game Finished!</h1>
            <p className="text-gray-600 mb-8">Congratulations to the winner!</p>

            <div className="bg-gray-100 rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Final Results</h2>
              <div className="space-y-3">
                {sortedPlayers.map((player, index) => (
                  <motion.div
                    key={player.playerId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className={`flex items-center justify-between p-4 rounded-lg ${
                      index === 0 ? 'bg-yellow-100 border-2 border-yellow-300' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                        index === 0 ? 'bg-yellow-500 text-white' : 'bg-gray-300 text-gray-600'
                      }`}>
                        {index + 1}
                      </div>
                      <span className="font-medium">{player.playerName}</span>
                      {index === 0 && <Trophy className="w-5 h-5 text-yellow-600" />}
                    </div>
                    <span className="text-xl font-bold">{player.totalPoints} pts</span>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <button
                onClick={() => router.push('/')}
                className="btn-primary text-lg px-8 py-3"
              >
                Play Again
              </button>
              <button
                onClick={() => router.push('/history')}
                className="btn-outline text-lg px-8 py-3"
              >
                View History
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    )
  }

  // Game in progress
  if (game.gameStatus === 'playing' && currentQuestion) {
    const playerAnswer = currentQuestion.answers.find(a => a.playerId === user.supabaseId)
    const isCorrect = playerAnswer?.isCorrect
    const correctAnswer = currentQuestion.correctAnswer

    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
        <Navbar />
        
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Game Header */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Question {game.currentQuestionIndex + 1} of {game.questions.length}
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(currentQuestion.category)}`}>
                {currentQuestion.category}
              </div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${getDifficultyColor(currentQuestion.difficulty)}`}>
                {currentQuestion.difficulty}
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Clock className="w-5 h-5 text-gray-600" />
                <span className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-red-600' : 'text-gray-900'}`}>
                  {timeLeft}
                </span>
              </div>
            </div>
          </div>

          {/* Question Card */}
          <motion.div
            key={game.currentQuestionIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="card mb-8"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
              {currentQuestion.question}
            </h2>

            <div className="grid gap-4">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === option
                const isCorrectOption = option === correctAnswer
                const showCorrect = showResults && isCorrectOption
                const showIncorrect = showResults && isSelected && !isCorrectOption

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(option)}
                    disabled={hasAnswered}
                    className={`p-4 rounded-lg text-left transition-all duration-200 ${
                      showCorrect
                        ? 'bg-green-100 border-2 border-green-500 text-green-800'
                        : showIncorrect
                        ? 'bg-red-100 border-2 border-red-500 text-red-800'
                        : isSelected
                        ? 'bg-primary-100 border-2 border-primary-500 text-primary-800'
                        : 'bg-white border-2 border-gray-200 hover:border-primary-300 text-gray-700'
                    } ${hasAnswered ? 'cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{option}</span>
                      {showCorrect && <CheckCircle className="w-5 h-5 text-green-600" />}
                      {showIncorrect && <XCircle className="w-5 h-5 text-red-600" />}
                    </div>
                  </button>
                )
              })}
            </div>

            {!hasAnswered && selectedAnswer && (
              <div className="mt-6 text-center">
                <button
                  onClick={handleSubmitAnswer}
                  className="btn-primary text-lg px-8 py-3"
                >
                  Submit Answer
                </button>
              </div>
            )}

            {showResults && (
              <div className="mt-6 text-center">
                <div className={`text-xl font-bold mb-4 ${
                  isCorrect ? 'text-green-600' : 'text-red-600'
                }`}>
                  {isCorrect ? 'Correct!' : 'Incorrect!'}
                </div>
                <div className="text-gray-600 mb-4">
                  Correct answer: {correctAnswer}
                </div>
                {isHost && (
                  <button
                    onClick={handleNextQuestion}
                    className="btn-primary text-lg px-8 py-3 flex items-center space-x-2 mx-auto"
                  >
                    <ArrowRight className="w-5 h-5" />
                    <span>Next Question</span>
                  </button>
                )}
              </div>
            )}
          </motion.div>

          {/* Scoreboard */}
          <div className="card">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Live Scoreboard</h3>
            <div className="space-y-2">
              {game.players
                .sort((a, b) => b.totalPoints - a.totalPoints)
                .map((player, index) => (
                  <div
                    key={player.playerId}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      player.playerId === user.supabaseId ? 'bg-primary-50 border border-primary-200' : 'bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                        index === 0 ? 'bg-yellow-500 text-white' : 'bg-gray-300 text-gray-600'
                      }`}>
                        {index + 1}
                      </div>
                      <span className="font-medium">{player.playerName}</span>
                      {index === 0 && <Trophy className="w-4 h-4 text-yellow-600" />}
                    </div>
                    <span className="text-lg font-bold">{player.totalPoints} pts</span>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return null
}

function getCategoryColor(category: string): string {
  const colors = {
    math: 'text-blue-600 bg-blue-100',
    science: 'text-green-600 bg-green-100',
    history: 'text-purple-600 bg-purple-100',
    general: 'text-gray-600 bg-gray-100',
    sports: 'text-orange-600 bg-orange-100',
    entertainment: 'text-pink-600 bg-pink-100',
  }
  return colors[category as keyof typeof colors] || colors.general
}

function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'easy':
      return 'text-green-600 bg-green-100'
    case 'medium':
      return 'text-yellow-600 bg-yellow-100'
    case 'hard':
      return 'text-red-600 bg-red-100'
    default:
      return 'text-gray-600 bg-gray-100'
  }
}




