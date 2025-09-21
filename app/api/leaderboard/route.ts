import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '10')
    const timeframe = searchParams.get('timeframe') || 'all' // all, week, month

    await connectDB()

    let dateFilter = {}
    if (timeframe === 'week') {
      const oneWeekAgo = new Date()
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7)
      dateFilter = { updatedAt: { $gte: oneWeekAgo } }
    } else if (timeframe === 'month') {
      const oneMonthAgo = new Date()
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1)
      dateFilter = { updatedAt: { $gte: oneMonthAgo } }
    }

    const leaderboard = await User.find(dateFilter)
      .sort({ totalPoints: -1 })
      .limit(limit)
      .select('username totalPoints totalMatchesPlayed')

    return NextResponse.json({ leaderboard })
  } catch (error) {
    console.error('Error fetching leaderboard:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}




