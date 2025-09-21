import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerComponent } from '@/lib/supabase'
import connectDB from '@/lib/mongodb'
import MatchHistory from '@/lib/models/MatchHistory'

export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServerComponent()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const page = parseInt(searchParams.get('page') || '1')

    await connectDB()

    const skip = (page - 1) * limit

    const matchHistories = await MatchHistory.find({
      'players.playerId': user.id
    })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)

    const totalMatches = await MatchHistory.countDocuments({
      'players.playerId': user.id
    })

    return NextResponse.json({
      matches: matchHistories,
      pagination: {
        page,
        limit,
        total: totalMatches,
        pages: Math.ceil(totalMatches / limit)
      }
    })
  } catch (error) {
    console.error('Error fetching match history:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}




