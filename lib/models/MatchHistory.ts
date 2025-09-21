import mongoose, { Document, Schema } from 'mongoose'

export interface IMatchPlayer {
  playerId: string
  playerName: string
  finalScore: number
  correctAnswers: number
  totalQuestions: number
  averageResponseTime: number
}

export interface IMatchHistory extends Document {
  gameId: string
  lobbyCode: string
  players: IMatchPlayer[]
  questions: {
    questionId: string
    question: string
    correctAnswer: string
    category: string
    difficulty: string
  }[]
  totalQuestions: number
  gameDuration: number
  winner: {
    playerId: string
    playerName: string
    score: number
  }
  createdAt: Date
}

const MatchPlayerSchema = new Schema<IMatchPlayer>({
  playerId: { type: String, required: true },
  playerName: { type: String, required: true },
  finalScore: { type: Number, required: true },
  correctAnswers: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  averageResponseTime: { type: Number, required: true },
}, { _id: false })

const MatchHistorySchema = new Schema<IMatchHistory>({
  gameId: {
    type: String,
    required: true,
  },
  lobbyCode: {
    type: String,
    required: true,
  },
  players: [MatchPlayerSchema],
  questions: [{
    questionId: { type: String, required: true },
    question: { type: String, required: true },
    correctAnswer: { type: String, required: true },
    category: { type: String, required: true },
    difficulty: { type: String, required: true },
  }],
  totalQuestions: {
    type: Number,
    required: true,
  },
  gameDuration: {
    type: Number,
    required: true,
  },
  winner: {
    playerId: { type: String, required: true },
    playerName: { type: String, required: true },
    score: { type: Number, required: true },
  },
}, {
  timestamps: true,
})

export default mongoose.models.MatchHistory || mongoose.model<IMatchHistory>('MatchHistory', MatchHistorySchema)

