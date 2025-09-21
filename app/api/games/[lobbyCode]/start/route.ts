import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerComponent } from '@/lib/supabase'
import connectDB from '@/lib/mongodb'
import Game from '@/lib/models/Game'
import Question from '@/lib/models/Question'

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
    const { questionCount = 10, categories = ['all'], difficulties = ['all'] } = await request.json()

    await connectDB()
    
    const game = await Game.findOne({ lobbyCode })
    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 })
    }

    if (game.hostId !== user.id) {
      return NextResponse.json({ error: 'Only host can start the game' }, { status: 403 })
    }

    if (game.gameStatus !== 'waiting') {
      return NextResponse.json({ error: 'Game has already started' }, { status: 400 })
    }

    if (game.players.length < 2) {
      return NextResponse.json({ error: 'Need at least 2 players to start' }, { status: 400 })
    }

    // Build query for questions
    let query: any = {}
    if (categories.length > 0 && !categories.includes('all')) {
      query.category = { $in: categories }
    }
    if (difficulties.length > 0 && !difficulties.includes('all')) {
      query.difficulty = { $in: difficulties }
    }

    // Get random questions
    const questions = await Question.aggregate([
      { $match: query },
      { $sample: { size: questionCount } }
    ])

    if (questions.length === 0) {
      return NextResponse.json({ error: 'No questions found with the specified criteria' }, { status: 400 })
    }

    // Format questions for the game
    const gameQuestions = questions.map(q => ({
      questionId: q._id.toString(),
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      category: q.category,
      difficulty: q.difficulty,
      timeLimit: 15, // 15 seconds per question
      answers: []
    }))

    // Update game with questions
    game.questions = gameQuestions
    game.currentQuestionIndex = 0
    game.gameStatus = 'playing'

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
      }
    })
  } catch (error) {
    console.error('Error starting game:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


