import { NextRequest, NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Question from '@/lib/models/Question'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const category = searchParams.get('category')
    const difficulty = searchParams.get('difficulty')
    const limit = parseInt(searchParams.get('limit') || '10')

    await connectDB()

    let query: any = {}
    if (category && category !== 'all') {
      query.category = category
    }
    if (difficulty && difficulty !== 'all') {
      query.difficulty = difficulty
    }

    const questions = await Question.aggregate([
      { $match: query },
      { $sample: { size: limit } }
    ])

    return NextResponse.json({ questions })
  } catch (error) {
    console.error('Error fetching questions:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const questionData = await request.json()

    await connectDB()

    const question = new Question(questionData)
    await question.save()

    return NextResponse.json({ question })
  } catch (error) {
    console.error('Error creating question:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


