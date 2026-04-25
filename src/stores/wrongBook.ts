import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { WrongWord } from '@/types'

export const useWrongBookStore = defineStore('wrongBook', () => {
  const wrongWords = ref<WrongWord[]>([])

  const totalWrongWords = computed(() => wrongWords.value.length)

  const wordsNeedReview = computed(() => {
    return wrongWords.value.filter(w => w.correctInRow < 3)
  })

  const reviewProgress = computed(() => {
    const total = wrongWords.value.length
    if (total === 0) return 0
    const mastered = wrongWords.value.filter(w => w.correctInRow >= 3).length
    return (mastered / total) * 100
  })

  function initFromStorage() {
    const stored = localStorage.getItem('game41_wrongWords')
    if (stored) {
      wrongWords.value = JSON.parse(stored)
    }
  }

  function saveToStorage() {
    localStorage.setItem('game41_wrongWords', JSON.stringify(wrongWords.value))
  }

  function addWrongWord(word: WrongWord) {
    const existing = wrongWords.value.find(w => w.id === word.id)
    if (existing) {
      existing.wrongCount++
      existing.lastWrongTime = Date.now()
      existing.correctInRow = 0
    } else {
      wrongWords.value.push({
        ...word,
        wrongCount: 1,
        lastWrongTime: Date.now(),
        correctInRow: 0
      })
    }
    saveToStorage()
  }

  function recordCorrect(wordId: number) {
    const word = wrongWords.value.find(w => w.id === wordId)
    if (word) {
      word.correctInRow++
      if (word.correctInRow >= 3) {
        word.correctInRow = 3
      }
      saveToStorage()
    }
  }

  function removeFromWrongBook(wordId: number) {
    wrongWords.value = wrongWords.value.filter(w => w.id !== wordId)
    saveToStorage()
  }

  function getRandomWords(count: number): WrongWord[] {
    const available = [...wordsNeedReview.value]
    const result: WrongWord[] = []
    
    for (let i = 0; i < Math.min(count, available.length); i++) {
      const randomIndex = Math.floor(Math.random() * available.length)
      result.push(available.splice(randomIndex, 1)[0])
    }
    
    return result
  }

  function clearMastered() {
    wrongWords.value = wrongWords.value.filter(w => w.correctInRow < 3)
    saveToStorage()
  }

  function resetAll() {
    wrongWords.value = []
    saveToStorage()
  }

  return {
    wrongWords,
    totalWrongWords,
    wordsNeedReview,
    reviewProgress,
    initFromStorage,
    saveToStorage,
    addWrongWord,
    recordCorrect,
    removeFromWrongBook,
    getRandomWords,
    clearMastered,
    resetAll
  }
})
