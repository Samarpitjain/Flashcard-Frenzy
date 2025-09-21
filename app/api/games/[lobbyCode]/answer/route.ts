import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerComponent } from '@/lib/supabase'
import connectDB from '@/lib/mongodb'
import Game from '@/lib/models/Game'
import User from '@/lib/models/User'
import { calculateScore } from '@/lib/utils'

export async function POST(
  request: NextRequest,
  { params }: { params: { lobbyCode: string } }
) {
  try {
    const supabase = createSupabaseServerComponent()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { lobbyCode } = params
    const { answer, timeToAnswer } = await request.json()

    await connectDB()
    
    const game = await Game.findOne({ lobbyCode })
    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 })
    }

    if (game.gameStatus !== 'playing') {
      return NextResponse.json({ error: 'Game is not in progress' }, { status: 400 })
    }

    const player = game.players.find(p => p.playerId === user.id)
    if (!player) {
      return NextResponse.json({ error: 'Player not found in game' }, { status: 404 })
    }

    const currentQuestion = game.questions[game.currentQuestionIndex]
    if (!currentQuestion) {
      return NextResponse.json({ error: 'No current question' }, { status: 400 })
    }

    // Check if player already answered this question
    const existingAnswer = currentQuestion.answers.find(a => a.playerId === user.id)
    if (existingAnswer) {
      return NextResponse.json({ error: 'Already answered this question' }, { status: 400 })
    }

    const isCorrect = answer === currentQuestion.correctAnswer
    const points = isCorrect ? calculateScore(timeToAnswer, currentQuestion.timeLimit) : 0

    // Add answer to question
    const playerAnswer = {
      playerId: user.id,
      playerName: player.playerName,
      answer,
      isCorrect,
      timeToAnswer,
      points
    }

    currentQuestion.answers.push(playerAnswer)

    // Update player's total points
    player.totalPoints += points

    await game.save()

    return NextResponse.json({
      success: true,
      isCorrect,
      points,
      playerAnswer
    })
  } catch (error) {
    console.error('Error submitting answer:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


