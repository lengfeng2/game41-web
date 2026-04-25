import type { Word, Question, QuestionType } from '@/types'

export function generateQuestion(word: Word, type: QuestionType, allWords?: Word[]): Question | null {
  const id = `${type}_${word.id}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  
  switch (type) {
    case 'spelling':
      return generateSpellingQuestion(word, id)
    case 'dictation':
      return generateDictationQuestion(word, id)
    case 'choice':
      return generateChoiceQuestion(word, id, allWords || [word])
    case 'matching':
      return generateMatchingQuestion(word, id)
    default:
      return null
  }
}

function generateSpellingQuestion(word: Word, id: string): Question {
  return {
    id,
    type: 'spelling',
    word,
    correctAnswer: word.word,
    explanation: `请拼写: ${word.meaning}`
  }
}

function generateDictationQuestion(word: Word, id: string): Question {
  return {
    id,
    type: 'dictation',
    word,
    correctAnswer: word.word,
    explanation: `请听写该单词`
  }
}

function generateChoiceQuestion(word: Word, id: string, allWords: Word[]): Question {
  const options: string[] = [word.meaning]
  
  const otherWords = allWords.filter(w => w.id !== word.id)
  const distractors = shuffleArray(otherWords).slice(0, 3)
  
  distractors.forEach(w => {
    options.push(w.meaning)
  })
  
  return {
    id,
    type: 'choice',
    word,
    options: shuffleArray(options),
    correctAnswer: word.meaning,
    explanation: `请选择 "${word.word}" 的正确释义`
  }
}

function generateMatchingQuestion(word: Word, id: string): Question {
  return {
    id,
    type: 'matching',
    word,
    correctAnswer: word.meaning,
    explanation: `请将单词与释义匹配`
  }
}

function shuffleArray<T>(array: T[]): T[] {
  const result = [...array]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function generateQuestionSet(words: Word[], count: number, types: QuestionType[]): Question[] {
  const questions: Question[] = []
  const selectedWords = shuffleArray(words).slice(0, count)
  
  selectedWords.forEach(word => {
    const type = types[Math.floor(Math.random() * types.length)]
    const question = generateQuestion(word, type, words)
    if (question) {
      questions.push(question)
    }
  })
  
  return questions
}
