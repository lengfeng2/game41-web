import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types'
import { calculateLevel, calculateExpToNextLevel } from '@/utils/level'

const defaultUser: User = {
  id: 'user_001',
  name: '学习者',
  avatar: '',
  level: 1,
  exp: 0,
  expToNextLevel: 100,
  streak: 0,
  lastStudyDate: '',
  totalWordsLearned: 0,
  totalWordsMastered: 0,
  dailyGoal: 10
}

export const useUserStore = defineStore('user', () => {
  const user = ref<User>({ ...defaultUser })

  const levelPercentage = computed(() => {
    return (user.value.exp / user.value.expToNextLevel) * 100
  })

  function initFromStorage() {
    const stored = localStorage.getItem('game41_user')
    if (stored) {
      user.value = JSON.parse(stored)
    }
  }

  function saveToStorage() {
    localStorage.setItem('game41_user', JSON.stringify(user.value))
  }

  function addExp(amount: number) {
    user.value.exp += amount
    while (user.value.exp >= user.value.expToNextLevel) {
      user.value.exp -= user.value.expToNextLevel
      user.value.level++
      user.value.expToNextLevel = calculateExpToNextLevel(user.value.level)
    }
    saveToStorage()
  }

  function updateStreak() {
    const today = new Date().toDateString()
    const yesterday = new Date(Date.now() - 86400000).toDateString()
    
    if (user.value.lastStudyDate === today) {
      return
    }
    
    if (user.value.lastStudyDate === yesterday || user.value.lastStudyDate === '') {
      user.value.streak++
    } else {
      user.value.streak = 1
    }
    
    user.value.lastStudyDate = today
    saveToStorage()
  }

  function updateWordCounts(learned: number, mastered: number) {
    user.value.totalWordsLearned += learned
    user.value.totalWordsMastered += mastered
    saveToStorage()
  }

  function updateDailyGoal(goal: number) {
    user.value.dailyGoal = goal
    saveToStorage()
  }

  function updateUserInfo(name: string, avatar: string) {
    if (name) user.value.name = name
    if (avatar) user.value.avatar = avatar
    saveToStorage()
  }

  return {
    user,
    levelPercentage,
    initFromStorage,
    saveToStorage,
    addExp,
    updateStreak,
    updateWordCounts,
    updateDailyGoal,
    updateUserInfo
  }
})
