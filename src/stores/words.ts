import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Word, LearningWord } from '@/types'
import { getNextReviewTime, EBBINGHAUS_INTERVALS } from '@/utils/ebbinghaus'
import { sampleWords } from '@/data/words'

export const useWordsStore = defineStore('words', () => {
  const allWords = ref<Word[]>(sampleWords)
  const learningWords = ref<LearningWord[]>([])
  const currentWordIndex = ref(0)

  const newWordsCount = computed(() => {
    return learningWords.value.filter(w => w.status === 'new').length
  })

  const learningWordsCount = computed(() => {
    return learningWords.value.filter(w => w.status === 'learning').length
  })

  const reviewWordsCount = computed(() => {
    return learningWords.value.filter(w => w.status === 'review').length
  })

  const masteredWordsCount = computed(() => {
    return learningWords.value.filter(w => w.status === 'mastered').length
  })

  const currentWord = computed(() => {
    return learningWords.value[currentWordIndex.value]
  })

  const wordsToReview = computed(() => {
    const now = Date.now()
    return learningWords.value.filter(w => {
      return (w.status === 'learning' || w.status === 'review') &&
        w.nextReviewTime && w.nextReviewTime <= now
    })
  })

  function initFromStorage() {
    const stored = localStorage.getItem('game41_learningWords')
    if (stored) {
      learningWords.value = JSON.parse(stored)
    }
  }

  function saveToStorage() {
    localStorage.setItem('game41_learningWords', JSON.stringify(learningWords.value))
  }

  function getDailyNewWords(count: number): Word[] {
    const learnedIds = new Set(learningWords.value.map(w => w.id))
    const available = allWords.value.filter(w => !learnedIds.has(w.id))
    return available.slice(0, count)
  }

  function addToLearning(words: Word[]) {
    const newLearningWords: LearningWord[] = words.map(word => ({
      ...word,
      status: 'new',
      reviewCount: 0,
      correctCount: 0,
      ebbinghausLevel: 0
    }))
    learningWords.value = [...learningWords.value, ...newLearningWords]
    saveToStorage()
  }

  function updateWordProgress(wordId: number, correct: boolean) {
    const word = learningWords.value.find(w => w.id === wordId)
    if (!word) return

    if (correct) {
      word.correctCount++
      word.reviewCount++
      word.ebbinghausLevel = Math.min(word.ebbinghausLevel + 1, EBBINGHAUS_INTERVALS.length - 1)
      
      if (word.status === 'new') {
        word.status = 'learning'
      } else if (word.ebbinghausLevel >= EBBINGHAUS_INTERVALS.length - 1) {
        word.status = 'mastered'
      }
    } else {
      word.reviewCount++
      word.ebbinghausLevel = Math.max(0, word.ebbinghausLevel - 1)
      word.status = 'learning'
    }

    word.lastReviewTime = Date.now()
    word.nextReviewTime = getNextReviewTime(word.ebbinghausLevel)
    saveToStorage()
  }

  function setCurrentIndex(index: number) {
    currentWordIndex.value = index
  }

  function nextWord() {
    if (currentWordIndex.value < learningWords.value.length - 1) {
      currentWordIndex.value++
    }
  }

  function prevWord() {
    if (currentWordIndex.value > 0) {
      currentWordIndex.value--
    }
  }

  function resetLearningProgress() {
    learningWords.value = []
    currentWordIndex.value = 0
    saveToStorage()
  }

  return {
    allWords,
    learningWords,
    currentWordIndex,
    newWordsCount,
    learningWordsCount,
    reviewWordsCount,
    masteredWordsCount,
    currentWord,
    wordsToReview,
    initFromStorage,
    saveToStorage,
    getDailyNewWords,
    addToLearning,
    updateWordProgress,
    setCurrentIndex,
    nextWord,
    prevWord,
    resetLearningProgress
  }
})
