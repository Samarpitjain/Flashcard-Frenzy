import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerComponent } from '@/lib/supabase'
import connectDB from '@/lib/mongodb'
import Game from '@/lib/models/Game'
import MatchHistory from '@/lib/models/MatchHistory'
import User from '@/lib/models/User'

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

    await connectDB()
    
    const game = await Game.findOne({ lobbyCode })
    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 })
    }

    if (game.hostId !== user.id) {
      return NextResponse.json({ error: 'Only host can advance the game' }, { status: 403 })
    }

    if (game.gameStatus !== 'playing') {
      return NextResponse.json({ error: 'Game is not in progress' }, { status: 400 })
    }

    // Move to next question
    game.currentQuestionIndex += 1

    // Check if game is finished
    if (game.currentQuestionIndex >= game.questions.length) {
      game.gameStatus = 'finished'
      game.finishedAt = new Date()

      // Create match history
      const winner = game.players.reduce((prev, current) => 
        prev.totalPoints > current.totalPoints ? prev : current
      )

      const matchHistory = new MatchHistory({
        gameId: game._id.toString(),
        lobbyCode: game.lobbyCode,
        players: game.players.map(player => ({
          playerId: player.playerId,
          playerName: player.playerName,
          finalScore: player.totalPoints,
          correctAnswers: game.questions.reduce((acc, q) => {
            const answer = q.answers.find(a => a.playerId === player.playerId)
            return acc + (answer?.isCorrect ? 1 : 0)
          }, 0),
          totalQuestions: game.questions.length,
          averageResponseTime: game.questions.reduce((acc, q) => {
            const answer = q.answers.find(a => a.playerId === player.playerId)
            return acc + (answer?.timeToAnswer || 0)
          }, 0) / game.questions.length
        })),
        questions: game.questions.map(q => ({
          questionId: q.questionId,
          question: q.question,
          correctAnswer: q.correctAnswer,
          category: q.category,
          difficulty: q.difficulty
        })),
        totalQuestions: game.questions.length,
        gameDuration: Math.floor((game.finishedAt.getTime() - game.createdAt.getTime()) / 1000),
        winner: {
          playerId: winner.playerId,
          playerName: winner.playerName,
          score: winner.totalPoints
        }
      })

      await matchHistory.save()

      // Update user statistics
      for (const player of game.players) {
        await User.findOneAndUpdate(
          { supabaseId: player.playerId },
          {
            $inc: {
              totalMatchesPlayed: 1,
              totalPoints: player.totalPoints
            }
          }
        )
      }
    }

    await game.save()

    return NextResponse.json({
      game: {
        id: game._id,
        lobbyCode: game.lobbyCode,
        hostId: game.hostId,
        players: game.players,
        questions: game.questions,
        currentQuestionIndex: game.currentQuestionIndex,
        gameStatus: game.gameStatus,
        finishedAt: game.finishedAt
      }
    })
  } catch (error) {
    console.error('Error advancing game:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}




