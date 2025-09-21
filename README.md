# Flashcard Frenzy Multiplayer

A real-time multiplayer quiz game built with Next.js, Supabase, and MongoDB. Challenge your friends in fast-paced quiz battles with live scoring and instant updates!

## Features

- 🔐 **Authentication**: Email/password and Google OAuth via Supabase
- 🎮 **Real-time Multiplayer**: Live game updates using Supabase Realtime
- ⚡ **Fast-paced Gameplay**: 15-second timer per question
- 🏆 **Competitive Scoring**: First correct answer wins the point
- 📊 **Live Leaderboard**: Track performance and compete globally
- 📱 **Responsive Design**: Works perfectly on desktop and mobile
- 🎨 **Modern UI**: Beautiful interface with TailwindCSS and Framer Motion
- 📈 **Match History**: Detailed performance tracking
- 🏷️ **Categories**: Math, Science, History, General Knowledge, Sports, Entertainment
- ⚙️ **Customizable Games**: Choose question count, categories, and difficulty

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, TailwindCSS, Framer Motion
- **Authentication**: Supabase Auth
- **Database**: MongoDB with Mongoose
- **Real-time**: Supabase Realtime
- **Deployment**: Vercel (Frontend), MongoDB Atlas (Database), Supabase (Auth & Realtime)

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB Atlas account
- Supabase account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd flashcard-frenzy-multiplayer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Copy `env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp env.example .env.local
   ```

   Fill in the following variables:
   ```env
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

   # MongoDB Configuration
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/flashcard-frenzy

   # Next.js Configuration
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your_nextauth_secret
   ```

4. **Set up Supabase**
   - Create a new project in [Supabase](https://supabase.com)
   - Enable Google OAuth in Authentication > Providers
   - Copy your project URL and anon key to `.env.local`

5. **Set up MongoDB**
   - Create a cluster in [MongoDB Atlas](https://cloud.mongodb.com)
   - Create a database user and get the connection string
   - Add the connection string to `.env.local`

6. **Seed the database**
   ```bash
   # Start the development server
   npm run dev
   
   # In another terminal, seed the questions database
   curl -X POST http://localhost:3000/api/questions/seed
   ```

7. **Run the development server**
   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
flashcard-frenzy-multiplayer/
├── app/
│   ├── api/                    # API routes
│   │   ├── auth/              # Authentication endpoints
│   │   ├── games/             # Game management endpoints
│   │   ├── questions/         # Question management endpoints
│   │   ├── match-history/     # Match history endpoints
│   │   └── leaderboard/       # Leaderboard endpoints
│   ├── components/            # Reusable UI components
│   ├── contexts/              # React contexts
│   ├── game/[lobbyCode]/      # Game page
│   ├── auth/                  # Authentication pages
│   ├── create/                # Game creation page
│   ├── leaderboard/           # Leaderboard page
│   ├── history/               # Match history page
│   └── globals.css            # Global styles
├── lib/
│   ├── models/                # MongoDB models
│   ├── supabase.ts           # Supabase configuration
│   ├── mongodb.ts            # MongoDB connection
│   └── utils.ts              # Utility functions
└── public/                   # Static assets
```

## API Endpoints

### Authentication
- `GET /api/auth/user` - Get current user profile
- `PUT /api/auth/user` - Update user profile

### Games
- `POST /api/games/create` - Create a new game lobby
- `POST /api/games/join` - Join a game with lobby code
- `GET /api/games/[lobbyCode]` - Get game details
- `PUT /api/games/[lobbyCode]` - Update game (toggle ready, start game)
- `POST /api/games/[lobbyCode]/start` - Start the game with questions
- `POST /api/games/[lobbyCode]/answer` - Submit an answer
- `POST /api/games/[lobbyCode]/next` - Advance to next question

### Questions
- `GET /api/questions` - Get random questions
- `POST /api/questions` - Create a new question
- `POST /api/questions/seed` - Seed the database with sample questions

### Match History
- `GET /api/match-history` - Get user's match history

### Leaderboard
- `GET /api/leaderboard` - Get global leaderboard

## Game Flow

1. **Authentication**: Users sign up/sign in via Supabase
2. **Lobby Creation**: Host creates a game with custom settings
3. **Joining**: Players join using the 6-character lobby code
4. **Ready State**: All players must mark themselves as ready
5. **Game Start**: Host starts the game, questions are fetched from MongoDB
6. **Real-time Play**: Questions appear with 15-second timer, answers are submitted in real-time
7. **Scoring**: First correct answer gets the point, live scoreboard updates
8. **Game End**: Final results are saved to match history, user stats are updated

## Database Schema

### User
```typescript
{
  supabaseId: string
  email: string
  username: string
  totalMatchesPlayed: number
  totalPoints: number
  createdAt: Date
  updatedAt: Date
}
```

### Question
```typescript
{
  question: string
  options: string[]
  correctAnswer: string
  category: 'math' | 'science' | 'history' | 'general' | 'sports' | 'entertainment'
  difficulty: 'easy' | 'medium' | 'hard'
  createdAt: Date
  updatedAt: Date
}
```

### Game
```typescript
{
  lobbyCode: string
  hostId: string
  players: Player[]
  questions: GameQuestion[]
  currentQuestionIndex: number
  gameStatus: 'waiting' | 'playing' | 'finished'
  createdAt: Date
  updatedAt: Date
  finishedAt?: Date
}
```

## Deployment

### Vercel (Frontend)
1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### MongoDB Atlas (Database)
1. Create a cluster in MongoDB Atlas
2. Whitelist Vercel's IP addresses
3. Create a database user with read/write permissions

### Supabase (Auth & Realtime)
1. Create a new project in Supabase
2. Configure authentication providers
3. Set up RLS policies if needed

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Next.js](https://nextjs.org/) for the amazing React framework
- [Supabase](https://supabase.com/) for authentication and real-time features
- [MongoDB](https://www.mongodb.com/) for the database
- [TailwindCSS](https://tailwindcss.com/) for styling
- [Framer Motion](https://www.framer.com/motion/) for animations




