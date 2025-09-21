'use client'

import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import Navbar from '../components/Navbar'
import { motion } from 'framer-motion'
import { Trophy, Medal, Award, Crown, Calendar, Users } from 'lucide-react'

interface LeaderboardEntry {
  _id: string
  username: string
  totalPoints: number
  totalMatchesPlayed: number
}

export default function LeaderboardPage() {
  const { user, loading } = useAuth()
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([])
  const [timeframe, setTimeframe] = useState('all')
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    fetchLeaderboard()
  }, [timeframe])

  const fetchLeaderboard = async () => {
    setLoadingData(true)
    try {
      const response = await fetch(`/api/leaderboard?timeframe=${timeframe}&limit=50`)
      if (response.ok) {
        const data = await response.json()
        setLeaderboard(data.leaderboard)
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error)
    } finally {
      setLoadingData(false)
    }
  }

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0:
        return <Crown className="w-6 h-6 text-yellow-500" />
      case 1:
        return <Medal className="w-6 h-6 text-gray-400" />
      case 2:
        return <Award className="w-6 h-6 text-amber-600" />
      default:
        return <span className="text-lg font-bold text-gray-600">{index + 1}</span>
    }
  }

  const getRankColor = (index: number) => {
    switch (index) {
      case 0:
        return 'bg-gradient-to-r from-yellow-100 to-yellow-200 border-yellow-300'
      case 1:
        return 'bg-gradient-to-r from-gray-100 to-gray-200 border-gray-300'
      case 2:
        return 'bg-gradient-to-r from-amber-100 to-amber-200 border-amber-300'
      default:
        return 'bg-white border-gray-200'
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
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-8 h-8 text-yellow-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Leaderboard</h1>
          <p className="text-xl text-gray-600 mb-8">
            See who's dominating the quiz world!
          </p>

          {/* Timeframe Selector */}
          <div className="flex justify-center space-x-2 mb-8">
            {[
              { value: 'all', label: 'All Time', icon: Calendar },
              { value: 'week', label: 'This Week', icon: Calendar },
              { value: 'month', label: 'This Month', icon: Calendar },
            ].map(({ value, label, icon: Icon }) => (
              <button
                key={value}
                onClick={() => setTimeframe(value)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
                  timeframe === value
                    ? 'bg-primary-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="card"
        >
          {loadingData ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading leaderboard...</p>
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No players found for this timeframe</p>
            </div>
          ) : (
            <div className="space-y-4">
              {leaderboard.map((player, index) => (
                <motion.div
                  key={player._id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  className={`flex items-center justify-between p-6 rounded-xl border-2 ${getRankColor(index)} ${
                    player._id === user?.id ? 'ring-2 ring-primary-500' : ''
                  }`}
                >
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-12 h-12">
                      {getRankIcon(index)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="text-xl font-bold text-gray-900">{player.username}</h3>
                        {player._id === user?.id && (
                          <span className="text-xs bg-primary-100 text-primary-600 px-2 py-1 rounded">
                            You
                          </span>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <span>{player.totalMatchesPlayed} matches</span>
                        <span>•</span>
                        <span>{Math.round(player.totalPoints / Math.max(player.totalMatchesPlayed, 1))} avg points</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="text-2xl font-bold text-gray-900">
                      {player.totalPoints.toLocaleString()}
                    </div>
                    <div className="text-sm text-gray-600">points</div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

        {/* Stats Summary */}
        {leaderboard.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mt-8 grid md:grid-cols-3 gap-6"
          >
            <div className="card text-center">
              <div className="text-3xl font-bold text-primary-600 mb-2">
                {leaderboard.length}
              </div>
              <div className="text-gray-600">Total Players</div>
            </div>
            
            <div className="card text-center">
              <div className="text-3xl font-bold text-secondary-600 mb-2">
                {leaderboard.reduce((sum, player) => sum + player.totalMatchesPlayed, 0)}
              </div>
              <div className="text-gray-600">Total Matches</div>
            </div>
            
            <div className="card text-center">
              <div className="text-3xl font-bold text-yellow-600 mb-2">
                {leaderboard.reduce((sum, player) => sum + player.totalPoints, 0).toLocaleString()}
              </div>
              <div className="text-gray-600">Total Points</div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}




