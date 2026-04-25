export interface Word {
  id: number
  word: string
  phonetic: string
  meaning: string
  example: string
  exampleTranslation: string
  audioUrl?: string
  level: number
}

export interface LearningWord extends Word {
  status: 'new' | 'learning' | 'review' | 'mastered'
  reviewCount: number
  correctCount: number
  nextReviewTime?: number
  lastReviewTime?: number
  ebbinghausLevel: number
}

export interface WrongWord extends Word {
  wrongCount: number
  lastWrongTime: number
  correctInRow: number
}

export interface User {
  id: string
  name: string
  avatar: string
  level: number
  exp: number
  expToNextLevel: number
  streak: number
  lastStudyDate: string
  totalWordsLearned: number
  totalWordsMastered: number
  dailyGoal: number
}

export interface DailyPlan {
  date: string
  newWordsToLearn: number
  newWordsLearned: number
  reviewWordsToReview: number
  reviewWordsReviewed: number
  isCompleted: boolean
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  unlocked: boolean
  unlockedAt?: string
  category: 'learning' | 'streak' | 'practice' | 'special'
}

export interface CheckInRecord {
  date: string
  checkedIn: boolean
  bonus: number
}

export interface LeaderboardItem {
  userId: string
  userName: string
  avatar: string
  level: number
  exp: number
  streak: number
  rank: number
}

export interface PracticeRecord {
  id: string
  wordId: number
  type: 'spelling' | 'dictation' | 'choice' | 'matching'
  correct: boolean
  timestamp: number
  duration: number
}

export interface LearningStats {
  totalWords: number
  masteredWords: number
  learningWords: number
  reviewWords: number
  newWords: number
  dailyAverage: number
  thisWeekTotal: number
  thisMonthTotal: number
  accuracyRate: number
  studyDays: number
  streakDays: number
}

export type QuestionType = 'spelling' | 'dictation' | 'choice' | 'matching'

export interface Question {
  id: string
  type: QuestionType
  word: Word
  options?: string[]
  correctAnswer: string
  explanation?: string
}
