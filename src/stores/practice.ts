import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Question, QuestionType, PracticeRecord } from '@/types'
import { generateQuestion } from '@/utils/questionGenerator'

export const usePracticeStore = defineStore('practice', () => {
  const currentQuestions = ref<Question[]>([])
  const currentQuestionIndex = ref(0)
  const answers = ref<Map<string, { answer: string; correct: boolean; duration: number }>>(new Map())
  const practiceStartTime = ref<number>(0)
  const questionStartTime = ref<number>(0)
  const practiceHistory = ref<PracticeRecord[]>([])

  const currentQuestion = computed(() => {
    return currentQuestions.value[currentQuestionIndex.value]
  })

  const progress = computed(() => {
    if (currentQuestions.value.length === 0) return 0
    return ((currentQuestionIndex.value + 1) / currentQuestions.value.length) * 100
  })

  const score = computed(() => {
    let correctCount = 0
    answers.value.forEach(answer => {
      if (answer.correct) correctCount++
    })
    return correctCount
  })

  const accuracy = computed(() => {
    const total = answers.value.size
    if (total === 0) return 0
    return (score.value / total) * 100
  })

  const isFinished = computed(() => {
    return currentQuestionIndex.value >= currentQuestions.value.length - 1
  })

  function initFromStorage() {
    const stored = localStorage.getItem('game41_practiceHistory')
    if (stored) {
      practiceHistory.value = JSON.parse(stored)
    }
  }

  function saveToStorage() {
    localStorage.setItem('game41_practiceHistory', JSON.stringify(practiceHistory.value))
  }

  function startPractice(words: any[], types: QuestionType[], count: number) {
    currentQuestions.value = []
    currentQuestionIndex.value = 0
    answers.value.clear()
    practiceStartTime.value = Date.now()
    questionStartTime.value = Date.now()

    const selectedWords = words.slice(0, count)
    selectedWords.forEach(word => {
      const type = types[Math.floor(Math.random() * types.length)]
      const question = generateQuestion(word, type)
      if (question) {
        currentQuestions.value.push(question)
      }
    })

    shuffleArray(currentQuestions.value)
  }

  function submitAnswer(answer: string) {
    if (!currentQuestion.value) return

    const duration = Date.now() - questionStartTime.value
    const correct = answer.toLowerCase().trim() === currentQuestion.value.correctAnswer.toLowerCase().trim()

    answers.value.set(currentQuestion.value.id, {
      answer,
      correct,
      duration
    })

    const record: PracticeRecord = {
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      wordId: currentQuestion.value.word.id,
      type: currentQuestion.value.type,
      correct,
      timestamp: Date.now(),
      duration
    }
    practiceHistory.value.push(record)
    saveToStorage()

    questionStartTime.value = Date.now()
  }

  function nextQuestion() {
    if (currentQuestionIndex.value < currentQuestions.value.length - 1) {
      currentQuestionIndex.value++
      questionStartTime.value = Date.now()
    }
  }

  function prevQuestion() {
    if (currentQuestionIndex.value > 0) {
      currentQuestionIndex.value--
    }
  }

  function getAnswer(questionId: string) {
    return answers.value.get(questionId)
  }

  function getStatsByType() {
    const stats: Record<QuestionType, { total: number; correct: number; avgDuration: number }> = {
      spelling: { total: 0, correct: 0, avgDuration: 0 },
      dictation: { total: 0, correct: 0, avgDuration: 0 },
      choice: { total: 0, correct: 0, avgDuration: 0 },
      matching: { total: 0, correct: 0, avgDuration: 0 }
    }

    answers.value.forEach((answer, questionId) => {
      const question = currentQuestions.value.find(q => q.id === questionId)
      if (question) {
        stats[question.type].total++
        if (answer.correct) {
          stats[question.type].correct++
        }
        stats[question.type].avgDuration += answer.duration
      }
    })

    Object.keys(stats).forEach(type => {
      const t = type as QuestionType
      if (stats[t].total > 0) {
        stats[t].avgDuration = stats[t].avgDuration / stats[t].total
      }
    })

    return stats
  }

  function resetPractice() {
    currentQuestions.value = []
    currentQuestionIndex.value = 0
    answers.value.clear()
    practiceStartTime.value = 0
    questionStartTime.value = 0
  }

  function shuffleArray<T>(array: T[]) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[array[i], array[j]] = [array[j], array[i]]
    }
  }

  return {
    currentQuestions,
    currentQuestionIndex,
    answers,
    practiceStartTime,
    questionStartTime,
    practiceHistory,
    currentQuestion,
    progress,
    score,
    accuracy,
    isFinished,
    initFromStorage,
    saveToStorage,
    startPractice,
    submitAnswer,
    nextQuestion,
    prevQuestion,
    getAnswer,
    getStatsByType,
    resetPractice
  }
})
