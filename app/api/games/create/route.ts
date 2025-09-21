import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerComponent } from '@/lib/supabase'
import connectDB from '@/lib/mongodb'
import Game from '@/lib/models/Game'
import User from '@/lib/models/User'
import { generateLobbyCode } from '@/lib/utils'

export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServerComponent()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    
    const dbUser = await User.findOne({ supabaseId: user.id })
    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Generate unique lobby code
    let lobbyCode: string
    let isUnique = false
    let attempts = 0
    
    while (!isUnique && attempts < 10) {
      lobbyCode = generateLobbyCode()
      const existingGame = await Game.findOne({ lobbyCode })
      if (!existingGame) {
        isUnique = true
      }
      attempts++
    }

    if (!isUnique) {
      return NextResponse.json({ error: 'Failed to generate unique lobby code' }, { status: 500 })
    }

    const game = new Game({
      lobbyCode: lobbyCode!,
      hostId: user.id,
      players: [{
        playerId: user.id,
        playerName: dbUser.username,
        isReady: false,
        totalPoints: 0,
      }],
      questions: [],
      currentQuestionIndex: -1,
      gameStatus: 'waiting',
    })

    await game.save()

    return NextResponse.json({
      game: {
        id: game._id,
        lobbyCode: game.lobbyCode,
        hostId: game.hostId,
        players: game.players,
        gameStatus: game.gameStatus,
        currentQuestionIndex: game.currentQuestionIndex,
      }
    })
  } catch (error) {
    console.error('Error creating game:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


