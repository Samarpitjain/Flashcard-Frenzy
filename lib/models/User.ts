import mongoose, { Document, Schema } from 'mongoose'

export interface IUser extends Document {
  supabaseId: string
  email: string
  username: string
  totalMatchesPlayed: number
  totalPoints: number
  createdAt: Date
  updatedAt: Date
}

const UserSchema = new Schema<IUser>({
  supabaseId: {
    type: String,
    required: true,
    unique: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  username: {
    type: String,
    required: true,
    unique: true,
    minlength: 3,
    maxlength: 20,
  },
  totalMatchesPlayed: {
    type: Number,
    default: 0,
  },
  totalPoints: {
    type: Number,
    default: 0,
  },
}, {
  timestamps: true,
})

export default mongoose.models.User || mongoose.model<IUser>('User', UserSchema)

