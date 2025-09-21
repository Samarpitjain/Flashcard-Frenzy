'use client'

import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../components/Navbar'
import { motion } from 'framer-motion'
import { History, Trophy, Clock, Target, TrendingUp, Calendar } from 'lucide-react'

interface MatchPlayer {
  playerId: string
  playerName: string
  finalScore: number
  correctAnswers: number
  totalQuestions: number
  averageResponseTime: number
}

interface MatchHistory {
  _id: string
  gameId: string
  lobbyCode: string
  players: MatchPlayer[]
  questions: any[]
  totalQuestions: number
  gameDuration: number
  winner: {
    playerId: string
    playerName: string
    score: number
  }
  createdAt: string
}

export default function HistoryPage() {
  const { user, loading } = useAuth()
  const [matches, setMatches] = useState<MatchHistory[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    if (user) {
      fetchMatchHistory()
    }
  }, [user, page])

  const fetchMatchHistory = async () => {
    setLoadingData(true)
    try {
      const response = await fetch(`/api/match-history?page=${page}&limit=10`)
      if (response.ok) {
        const data = await response.json()
        setMatches(data.matches)
        setTotalPages(data.pagination.pages)
      }
    } catch (error) {
      console.error('Error fetching match history:', error)
    } finally {
      setLoadingData(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getPlayerStats = (match: MatchHistory) => {
    const player = match.players.find(p => p.playerId === user?.supabaseId)
    if (!player) return null

    const rank = match.players
      .sort((a, b) => b.finalScore - a.finalScore)
      .findIndex(p => p.playerId === user?.supabaseId) + 1

    return {
      ...player,
      rank,
      isWinner: player.playerId === match.winner.playerId
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
        <Navbar />
        <div className="flex items-center justify-center py-12">
          <div className="card text-center">
            <History className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Sign In Required</h1>
            <p className="text-gray-600 mb-4">Please sign in to view your match history</p>
            <a href="/auth" className="btn-primary">
              Sign In
            </a>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
      <Navbar />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <History className="w-8 h-8 text-primary-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Match History</h1>
          <p className="text-xl text-gray-600">
            Track your performance and see how you've improved over time
          </p>
        </motion.div>

        {loadingData ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading match history...</p>
          </div>
        ) : matches.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="card text-center py-12"
          >
            <History className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Matches Yet</h2>
            <p className="text-gray-600 mb-6">Start playing to see your match history here</p>
            <a href="/" className="btn-primary">
              Play Now
            </a>
          </motion.div>
        ) : (
          <>
            {/* Match List */}
            <div className="space-y-6 mb-8">
              {matches.map((match, index) => {
                const playerStats = getPlayerStats(match)
                if (!playerStats) return null

                return (
                  <motion.div
                    key={match._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: index * 0.1 }}
                    className={`card hover:shadow-lg transition-shadow duration-200 ${
                      playerStats.isWinner ? 'ring-2 ring-yellow-300' : ''
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${
                            playerStats.rank === 1 ? 'bg-yellow-500 text-white' :
                            playerStats.rank === 2 ? 'bg-gray-400 text-white' :
                            playerStats.rank === 3 ? 'bg-amber-600 text-white' :
                            'bg-gray-300 text-gray-600'
                          }`}>
                            {playerStats.rank}
                          </div>
                          <div>
                            <h3 className="text-xl font-bold text-gray-900">
                              Lobby {match.lobbyCode}
                              {playerStats.isWinner && (
                                <Trophy className="w-5 h-5 text-yellow-500 inline ml-2" />
                              )}
                            </h3>
                            <p className="text-gray-600 flex items-center space-x-1">
                              <Calendar className="w-4 h-4" />
                              <span>{formatDate(match.createdAt)}</span>
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-primary-600">
                              {playerStats.finalScore}
                            </div>
                            <div className="text-sm text-gray-600">Final Score</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-secondary-600">
                              {playerStats.correctAnswers}/{playerStats.totalQuestions}
                            </div>
                            <div className="text-sm text-gray-600">Correct Answers</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-green-600">
                              {Math.round((playerStats.correctAnswers / playerStats.totalQuestions) * 100)}%
                            </div>
                            <div className="text-sm text-gray-600">Accuracy</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold text-purple-600">
                              {formatDuration(match.gameDuration)}
                            </div>
                            <div className="text-sm text-gray-600">Duration</div>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 md:mt-0 md:ml-6">
                        <div className="text-right">
                          <div className="text-sm text-gray-600 mb-2">Performance</div>
                          <div className="flex items-center space-x-2">
                            <TrendingUp className="w-4 h-4 text-green-500" />
                            <span className="font-medium">
                              {playerStats.averageResponseTime.toFixed(1)}s avg
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="flex justify-center space-x-2"
              >
                <button
                  onClick={() => setPage(Math.max(1, page - 1))}
                  disabled={page === 1}
                  className="btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                
                <div className="flex items-center space-x-2">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    const pageNum = i + 1
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        className={`px-3 py-2 rounded-lg font-medium transition-colors duration-200 ${
                          page === pageNum
                            ? 'bg-primary-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    )
                  })}
                </div>
                
                <button
                  onClick={() => setPage(Math.min(totalPages, page + 1))}
                  disabled={page === totalPages}
                  className="btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  )
}




