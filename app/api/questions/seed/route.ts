import { NextResponse } from 'next/server'
import connectDB from '@/lib/mongodb'
import Question from '@/lib/models/Question'

const sampleQuestions = [
  // Math Questions
  {
    question: "What is the value of π (pi) to two decimal places?",
    options: ["3.14", "3.15", "3.16", "3.13"],
    correctAnswer: "3.14",
    category: "math",
    difficulty: "easy"
  },
  {
    question: "What is the derivative of x²?",
    options: ["x", "2x", "x²", "2x²"],
    correctAnswer: "2x",
    category: "math",
    difficulty: "medium"
  },
  {
    question: "What is the integral of 1/x?",
    options: ["ln(x) + C", "x + C", "1/x² + C", "x² + C"],
    correctAnswer: "ln(x) + C",
    category: "math",
    difficulty: "hard"
  },
  {
    question: "What is 15% of 200?",
    options: ["25", "30", "35", "40"],
    correctAnswer: "30",
    category: "math",
    difficulty: "easy"
  },
  {
    question: "What is the square root of 144?",
    options: ["11", "12", "13", "14"],
    correctAnswer: "12",
    category: "math",
    difficulty: "easy"
  },

  // Science Questions
  {
    question: "What is the chemical symbol for gold?",
    options: ["Go", "Gd", "Au", "Ag"],
    correctAnswer: "Au",
    category: "science",
    difficulty: "easy"
  },
  {
    question: "What is the speed of light in vacuum?",
    options: ["299,792,458 m/s", "300,000,000 m/s", "299,000,000 m/s", "301,000,000 m/s"],
    correctAnswer: "299,792,458 m/s",
    category: "science",
    difficulty: "medium"
  },
  {
    question: "What is the process by which plants make their food?",
    options: ["Respiration", "Photosynthesis", "Digestion", "Fermentation"],
    correctAnswer: "Photosynthesis",
    category: "science",
    difficulty: "easy"
  },
  {
    question: "What is the atomic number of carbon?",
    options: ["5", "6", "7", "8"],
    correctAnswer: "6",
    category: "science",
    difficulty: "medium"
  },
  {
    question: "What is the hardest natural substance on Earth?",
    options: ["Gold", "Iron", "Diamond", "Quartz"],
    correctAnswer: "Diamond",
    category: "science",
    difficulty: "easy"
  },

  // History Questions
  {
    question: "In which year did World War II end?",
    options: ["1944", "1945", "1946", "1947"],
    correctAnswer: "1945",
    category: "history",
    difficulty: "easy"
  },
  {
    question: "Who was the first President of the United States?",
    options: ["John Adams", "George Washington", "Thomas Jefferson", "Benjamin Franklin"],
    correctAnswer: "George Washington",
    category: "history",
    difficulty: "easy"
  },
  {
    question: "In which year did the Berlin Wall fall?",
    options: ["1987", "1988", "1989", "1990"],
    correctAnswer: "1989",
    category: "history",
    difficulty: "medium"
  },
  {
    question: "Which ancient wonder was located in Alexandria?",
    options: ["Hanging Gardens", "Lighthouse", "Colossus", "Mausoleum"],
    correctAnswer: "Lighthouse",
    category: "history",
    difficulty: "hard"
  },
  {
    question: "Who painted the Mona Lisa?",
    options: ["Michelangelo", "Leonardo da Vinci", "Raphael", "Donatello"],
    correctAnswer: "Leonardo da Vinci",
    category: "history",
    difficulty: "easy"
  },

  // General Knowledge Questions
  {
    question: "What is the capital of Australia?",
    options: ["Sydney", "Melbourne", "Canberra", "Perth"],
    correctAnswer: "Canberra",
    category: "general",
    difficulty: "medium"
  },
  {
    question: "How many continents are there?",
    options: ["5", "6", "7", "8"],
    correctAnswer: "7",
    category: "general",
    difficulty: "easy"
  },
  {
    question: "What is the largest ocean on Earth?",
    options: ["Atlantic", "Indian", "Arctic", "Pacific"],
    correctAnswer: "Pacific",
    category: "general",
    difficulty: "easy"
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    correctAnswer: "Mars",
    category: "general",
    difficulty: "easy"
  },
  {
    question: "What is the currency of Japan?",
    options: ["Won", "Yuan", "Yen", "Dong"],
    correctAnswer: "Yen",
    category: "general",
    difficulty: "easy"
  },

  // Sports Questions
  {
    question: "How many players are on a basketball team on the court?",
    options: ["4", "5", "6", "7"],
    correctAnswer: "5",
    category: "sports",
    difficulty: "easy"
  },
  {
    question: "In which sport would you perform a slam dunk?",
    options: ["Tennis", "Basketball", "Volleyball", "Badminton"],
    correctAnswer: "Basketball",
    category: "sports",
    difficulty: "easy"
  },
  {
    question: "How many holes are in a standard golf course?",
    options: ["16", "17", "18", "19"],
    correctAnswer: "18",
    category: "sports",
    difficulty: "easy"
  },
  {
    question: "Which country won the FIFA World Cup in 2018?",
    options: ["Germany", "Brazil", "France", "Argentina"],
    correctAnswer: "France",
    category: "sports",
    difficulty: "medium"
  },
  {
    question: "In tennis, what score comes after 40-40?",
    options: ["Game", "Deuce", "Advantage", "Match Point"],
    correctAnswer: "Deuce",
    category: "sports",
    difficulty: "medium"
  },

  // Entertainment Questions
  {
    question: "Which movie won the Academy Award for Best Picture in 2020?",
    options: ["Joker", "1917", "Parasite", "Once Upon a Time in Hollywood"],
    correctAnswer: "Parasite",
    category: "entertainment",
    difficulty: "medium"
  },
  {
    question: "Who directed the movie 'Inception'?",
    options: ["Steven Spielberg", "Christopher Nolan", "Martin Scorsese", "Quentin Tarantino"],
    correctAnswer: "Christopher Nolan",
    category: "entertainment",
    difficulty: "easy"
  },
  {
    question: "Which streaming service created the series 'Stranger Things'?",
    options: ["Hulu", "Amazon Prime", "Netflix", "Disney+"],
    correctAnswer: "Netflix",
    category: "entertainment",
    difficulty: "easy"
  },
  {
    question: "Who wrote the Harry Potter book series?",
    options: ["J.K. Rowling", "Stephen King", "George R.R. Martin", "Suzanne Collins"],
    correctAnswer: "J.K. Rowling",
    category: "entertainment",
    difficulty: "easy"
  },
  {
    question: "Which band released the album 'Abbey Road'?",
    options: ["The Rolling Stones", "The Beatles", "Led Zeppelin", "Pink Floyd"],
    correctAnswer: "The Beatles",
    category: "entertainment",
    difficulty: "medium"
  }
]

export async function POST() {
  try {
    await connectDB()

    // Clear existing questions
    await Question.deleteMany({})

    // Insert sample questions
    const questions = await Question.insertMany(sampleQuestions)

    return NextResponse.json({ 
      message: `Successfully seeded ${questions.length} questions`,
      count: questions.length 
    })
  } catch (error) {
    console.error('Error seeding questions:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}


