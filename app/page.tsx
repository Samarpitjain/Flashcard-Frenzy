'use client'

import React, { useState } from 'react'
import { useAuth } from './contexts/AuthContext'
import { motion } from 'framer-motion'
import { Play, Users, Trophy, Zap, ArrowRight, Star } from 'lucide-react'
import Navbar from './components/Navbar'

export default function HomePage() {
  const { user } = useAuth()
  const [lobbyCode, setLobbyCode] = useState('')

  const handleJoinGame = () => {
    if (lobbyCode.length === 6) {
      window.location.href = `/game/${lobbyCode}`
    }
  }

  const handleCreateGame = () => {
    window.location.href = '/create'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
      <Navbar />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Flashcard Frenzy
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-secondary-600">
              Multiplayer
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Challenge your friends in real-time quiz battles! Answer questions faster than your opponents 
            and climb the leaderboard in this exciting multiplayer quiz game.
          </p>
          
          {user ? (
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={handleCreateGame}
                className="btn-primary text-lg px-8 py-3 flex items-center space-x-2"
              >
                <Play className="w-5 h-5" />
                <span>Create Game</span>
              </button>
              
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={lobbyCode}
                  onChange={(e) => setLobbyCode(e.target.value.toUpperCase())}
                  placeholder="Enter lobby code"
                  className="input-field w-48 text-center font-mono"
                  maxLength={6}
                />
                <button
                  onClick={handleJoinGame}
                  disabled={lobbyCode.length !== 6}
                  className="btn-secondary flex items-center space-x-1"
                >
                  <ArrowRight className="w-4 h-4" />
                  <span>Join</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <a
                href="/auth"
                className="btn-primary text-lg px-8 py-3 inline-flex items-center space-x-2"
              >
                <Play className="w-5 h-5" />
                <span>Get Started</span>
              </a>
              <p className="text-sm text-gray-500">
                Sign up to create and join games
              </p>
            </div>
          )}
        </motion.div>

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="grid md:grid-cols-3 gap-8 mb-16"
        >
          <div className="card text-center">
            <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6 text-primary-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Real-time Multiplayer</h3>
            <p className="text-gray-600">
              Play with friends in real-time. See answers appear instantly as players respond to questions.
            </p>
          </div>

          <div className="card text-center">
            <div className="w-12 h-12 bg-secondary-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Zap className="w-6 h-6 text-secondary-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Fast-paced Gameplay</h3>
            <p className="text-gray-600">
              15-second timer per question. First correct answer wins the point. Speed and accuracy matter!
            </p>
          </div>

          <div className="card text-center">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-4">
              <Trophy className="w-6 h-6 text-yellow-600" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Competitive Leaderboard</h3>
            <p className="text-gray-600">
              Track your progress, compete with friends, and climb the global leaderboard.
            </p>
          </div>
        </motion.div>

        {/* Categories Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mb-16"
        >
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
            Multiple Categories
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: 'Math', color: 'bg-blue-100 text-blue-600' },
              { name: 'Science', color: 'bg-green-100 text-green-600' },
              { name: 'History', color: 'bg-purple-100 text-purple-600' },
              { name: 'General', color: 'bg-gray-100 text-gray-600' },
              { name: 'Sports', color: 'bg-orange-100 text-orange-600' },
              { name: 'Entertainment', color: 'bg-pink-100 text-pink-600' },
            ].map((category, index) => (
              <motion.div
                key={category.name}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.1 * index }}
                className={`card text-center ${category.color} hover:shadow-lg transition-shadow duration-200`}
              >
                <span className="font-semibold">{category.name}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Stats Section */}
        {user && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="card text-center"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Stats</h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <div className="text-3xl font-bold text-primary-600 mb-2">
                  {user.totalMatchesPlayed}
                </div>
                <div className="text-gray-600">Matches Played</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-secondary-600 mb-2">
                  {user.totalPoints}
                </div>
                <div className="text-gray-600">Total Points</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-yellow-600 mb-2">
                  {user.totalMatchesPlayed > 0 ? Math.round(user.totalPoints / user.totalMatchesPlayed) : 0}
                </div>
                <div className="text-gray-600">Avg Points/Match</div>
              </div>
            </div>
          </motion.div>
        )}
      </main>
    </div>
  )
}




