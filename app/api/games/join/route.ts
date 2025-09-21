import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerComponent } from '@/lib/supabase'
import connectDB from '@/lib/mongodb'
import Game from '@/lib/models/Game'
import User from '@/lib/models/User'

export async function POST(request: NextRequest) {
  try {
    const supabase = createSupabaseServerComponent()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { lobbyCode } = await request.json()

    if (!lobbyCode || lobbyCode.length !== 6) {
      return NextResponse.json({ error: 'Invalid lobby code' }, { status: 400 })
    }

    await connectDB()
    
    const dbUser = await User.findOne({ supabaseId: user.id })
    if (!dbUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const game = await Game.findOne({ lobbyCode })
    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 })
    }

    if (game.gameStatus !== 'waiting') {
      return NextResponse.json({ error: 'Game has already started' }, { status: 400 })
    }

    // Check if player is already in the game
    const existingPlayer = game.players.find(p => p.playerId === user.id)
    if (existingPlayer) {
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
    }

    // Add player to game
    game.players.push({
      playerId: user.id,
      playerName: dbUser.username,
      isReady: false,
      totalPoints: 0,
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
    console.error('Error joining game:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


