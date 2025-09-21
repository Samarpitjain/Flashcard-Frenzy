import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function generateLobbyCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let result = ''
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

export function calculateScore(timeToAnswer: number, timeLimit: number): number {
  // First correct answer gets 1 point
  // Additional scoring based on speed could be added here
  return 1
}

export function getDifficultyColor(difficulty: string): string {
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

export function getCategoryColor(category: string): string {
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


