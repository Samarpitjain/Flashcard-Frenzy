import { NextRequest, NextResponse } from 'next/server'
import { createSupabaseServerComponent } from '@/lib/supabase'
import connectDB from '@/lib/mongodb'
import User from '@/lib/models/User'

export async function GET(request: NextRequest) {
  try {
    const supabase = createSupabaseServerComponent()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    await connectDB()
    
    let dbUser = await User.findOne({ supabaseId: user.id })
    
    if (!dbUser) {
      // Create new user if doesn't exist
      dbUser = new User({
        supabaseId: user.id,
        email: user.email!,
        username: user.user_metadata?.username || user.email!.split('@')[0],
        totalMatchesPlayed: 0,
        totalPoints: 0,
      })
      await dbUser.save()
    }

    return NextResponse.json({
      user: {
        id: dbUser._id,
        supabaseId: dbUser.supabaseId,
        email: dbUser.email,
        username: dbUser.username,
        totalMatchesPlayed: dbUser.totalMatchesPlayed,
        totalPoints: dbUser.totalPoints,
      }
    })
  } catch (error) {
    console.error('Error fetching user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = createSupabaseServerComponent()
    const { data: { user }, error } = await supabase.auth.getUser()

    if (error || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { username } = await request.json()

    if (!username || username.length < 3 || username.length > 20) {
      return NextResponse.json({ error: 'Username must be 3-20 characters' }, { status: 400 })
    }

    await connectDB()
    
    const existingUser = await User.findOne({ username })
    if (existingUser && existingUser.supabaseId !== user.id) {
      return NextResponse.json({ error: 'Username already taken' }, { status: 400 })
    }

    const dbUser = await User.findOneAndUpdate(
      { supabaseId: user.id },
      { username },
      { new: true, upsert: true }
    )

    return NextResponse.json({
      user: {
        id: dbUser._id,
        supabaseId: dbUser.supabaseId,
        email: dbUser.email,
        username: dbUser.username,
        totalMatchesPlayed: dbUser.totalMatchesPlayed,
        totalPoints: dbUser.totalPoints,
      }
    })
  } catch (error) {
    console.error('Error updating user:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


