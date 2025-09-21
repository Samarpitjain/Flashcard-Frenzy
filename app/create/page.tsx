'use client'

import React, { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useRouter } from 'next/navigation'
import Navbar from '../components/Navbar'
import { motion } from 'framer-motion'
import { Settings, Users, Play, Copy, Check } from 'lucide-react'

export default function CreateGamePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [gameSettings, setGameSettings] = useState({
    questionCount: 10,
    categories: ['all'],
    difficulties: ['all']
  })
  const [isCreating, setIsCreating] = useState(false)
  const [createdGame, setCreatedGame] = useState<any>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/auth')
    }
  }, [user, loading, router])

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
    return null
  }

  const categories = [
    { id: 'all', name: 'All Categories' },
    { id: 'math', name: 'Math' },
    { id: 'science', name: 'Science' },
    { id: 'history', name: 'History' },
    { id: 'general', name: 'General Knowledge' },
    { id: 'sports', name: 'Sports' },
    { id: 'entertainment', name: 'Entertainment' },
  ]

  const difficulties = [
    { id: 'all', name: 'All Difficulties' },
    { id: 'easy', name: 'Easy' },
    { id: 'medium', name: 'Medium' },
    { id: 'hard', name: 'Hard' },
  ]

  const handleCreateGame = async () => {
    setIsCreating(true)
    try {
      const response = await fetch('/api/games/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        setCreatedGame(data.game)
      } else {
        const error = await response.json()
        alert(error.error)
      }
    } catch (error) {
      console.error('Error creating game:', error)
      alert('Failed to create game')
    } finally {
      setIsCreating(false)
    }
  }

  const handleStartGame = async () => {
    if (!createdGame) return

    try {
      const response = await fetch(`/api/games/${createdGame.lobbyCode}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(gameSettings),
      })

      if (response.ok) {
        router.push(`/game/${createdGame.lobbyCode}`)
      } else {
        const error = await response.json()
        alert(error.error)
      }
    } catch (error) {
      console.error('Error starting game:', error)
      alert('Failed to start game')
    }
  }

  const copyLobbyCode = () => {
    navigator.clipboard.writeText(createdGame.lobbyCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (createdGame) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
        <Navbar />
        
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="card text-center"
          >
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check className="w-8 h-8 text-green-600" />
            </div>
            
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Game Created!</h1>
            <p className="text-gray-600 mb-8">
              Share the lobby code with your friends to let them join the game.
            </p>

            <div className="bg-gray-100 rounded-lg p-6 mb-8">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">Lobby Code</h2>
              <div className="flex items-center justify-center space-x-4">
                <span className="text-4xl font-mono font-bold text-primary-600">
                  {createdGame.lobbyCode}
                </span>
                <button
                  onClick={copyLobbyCode}
                  className="btn-outline flex items-center space-x-2"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <button
                onClick={handleStartGame}
                className="btn-primary text-lg px-8 py-3 flex items-center space-x-2 mx-auto"
              >
                <Play className="w-5 h-5" />
                <span>Start Game</span>
              </button>
              
              <p className="text-sm text-gray-500">
                Waiting for players to join... ({createdGame.players.length} player{createdGame.players.length !== 1 ? 's' : ''})
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-50">
      <Navbar />
      
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="card"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Settings className="w-8 h-8 text-primary-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Game</h1>
            <p className="text-gray-600">Configure your game settings and invite friends to play</p>
          </div>

          <div className="space-y-6">
            {/* Question Count */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Questions
              </label>
              <select
                value={gameSettings.questionCount}
                onChange={(e) => setGameSettings({
                  ...gameSettings,
                  questionCount: parseInt(e.target.value)
                })}
                className="input-field"
              >
                <option value={5}>5 Questions</option>
                <option value={10}>10 Questions</option>
                <option value={15}>15 Questions</option>
                <option value={20}>20 Questions</option>
              </select>
            </div>

            {/* Categories */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Categories
              </label>
              <div className="grid grid-cols-2 gap-2">
                {categories.map((category) => (
                  <label key={category.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={gameSettings.categories.includes(category.id)}
                      onChange={(e) => {
                        if (category.id === 'all') {
                          setGameSettings({
                            ...gameSettings,
                            categories: e.target.checked ? ['all'] : []
                          })
                        } else {
                          const newCategories = e.target.checked
                            ? [...gameSettings.categories.filter(c => c !== 'all'), category.id]
                            : gameSettings.categories.filter(c => c !== category.id)
                          setGameSettings({
                            ...gameSettings,
                            categories: newCategories.length === 0 ? ['all'] : newCategories
                          })
                        }
                      }}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">{category.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Difficulties */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Difficulties
              </label>
              <div className="grid grid-cols-2 gap-2">
                {difficulties.map((difficulty) => (
                  <label key={difficulty.id} className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      checked={gameSettings.difficulties.includes(difficulty.id)}
                      onChange={(e) => {
                        if (difficulty.id === 'all') {
                          setGameSettings({
                            ...gameSettings,
                            difficulties: e.target.checked ? ['all'] : []
                          })
                        } else {
                          const newDifficulties = e.target.checked
                            ? [...gameSettings.difficulties.filter(d => d !== 'all'), difficulty.id]
                            : gameSettings.difficulties.filter(d => d !== difficulty.id)
                          setGameSettings({
                            ...gameSettings,
                            difficulties: newDifficulties.length === 0 ? ['all'] : newDifficulties
                          })
                        }
                      }}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">{difficulty.name}</span>
                  </label>
                ))}
              </div>
            </div>

            <button
              onClick={handleCreateGame}
              disabled={isCreating}
              className="btn-primary w-full text-lg py-3 flex items-center justify-center space-x-2"
            >
              {isCreating ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>Creating...</span>
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  <span>Create Game</span>
                </>
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
}




