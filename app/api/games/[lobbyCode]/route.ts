import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerComponent } from '@/lib/supabase'
import connectDB from '@/lib/mongodb'
import Game from '@/lib/models/Game'

export async function GET(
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

    // Check if user is in the game
    const player = game.players.find(p => p.playerId === user.id)
    if (!player) {
      return NextResponse.json({ error: 'Not authorized to view this game' }, { status: 403 })
    }

    return NextResponse.json({
      game: {
        id: game._id,
        lobbyCode: game.lobbyCode,
        hostId: game.hostId,
        players: game.players,
        questions: game.questions,
        currentQuestionIndex: game.currentQuestionIndex,
        gameStatus: game.gameStatus,
        createdAt: game.createdAt,
        updatedAt: game.updatedAt,
      }
    })
  } catch (error) {
    console.error('Error fetching game:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(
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
    const { action, isReady } = await request.json()

    await connectDB()
    
    const game = await Game.findOne({ lobbyCode })
    if (!game) {
      return NextResponse.json({ error: 'Game not found' }, { status: 404 })
    }

    const player = game.players.find(p => p.playerId === user.id)
    if (!player) {
      return NextResponse.json({ error: 'Not authorized to modify this game' }, { status: 403 })
    }

    if (action === 'toggleReady') {
      player.isReady = isReady
    } else if (action === 'startGame' && game.hostId === user.id) {
      if (game.players.length < 2) {
        return NextResponse.json({ error: 'Need at least 2 players to start' }, { status: 400 })
      }
      
      const allReady = game.players.every(p => p.isReady)
      if (!allReady) {
        return NextResponse.json({ error: 'All players must be ready' }, { status: 400 })
      }
      
      game.gameStatus = 'playing'
      game.currentQuestionIndex = 0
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
      }
    })
  } catch (error) {
    console.error('Error updating game:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


