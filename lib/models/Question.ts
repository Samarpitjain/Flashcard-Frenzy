import mongoose, { Document, Schema } from 'mongoose'

export interface IQuestion extends Document {
  question: string
  options: string[]
  correctAnswer: string
  category: 'math' | 'science' | 'history' | 'general' | 'sports' | 'entertainment'
  difficulty: 'easy' | 'medium' | 'hard'
  createdAt: Date
  updatedAt: Date
}

const QuestionSchema = new Schema<IQuestion>({
  question: {
    type: String,
    required: true,
    minlength: 10,
    maxlength: 500,
  },
  options: {
    type: [String],
    required: true,
    validate: {
      validator: function(options: string[]) {
        return options.length === 4
      },
      message: 'Question must have exactly 4 options',
    },
  },
  correctAnswer: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['math', 'science', 'history', 'general', 'sports', 'entertainment'],
  },
  difficulty: {
    type: String,
    required: true,
    enum: ['easy', 'medium', 'hard'],
  },
}, {
  timestamps: true,
})

export default mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema)

