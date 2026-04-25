import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LearningStats, PracticeRecord } from '@/types'
import dayjs from 'dayjs'

export const useStatsStore = defineStore('stats', () => {
  const practiceRecords = ref<PracticeRecord[]>([])
  const dailyStudyRecords = ref<Map<string, { wordsLearned: number; wordsReviewed: number; expGained: number; correctCount: number; totalCount: number }>>(new Map())

  const todayStats = computed(() => {
    const today = dayjs().format('YYYY-MM-DD')
    return dailyStudyRecords.value.get(today) || {
      wordsLearned: 0,
      wordsReviewed: 0,
      expGained: 0,
      correctCount: 0,
      totalCount: 0
    }
  })

  const totalPracticeCount = computed(() => practiceRecords.value.length)

  const totalCorrectCount = computed(() => {
    return practiceRecords.value.filter(r => r.correct).length
  })

  const overallAccuracy = computed(() => {
    if (totalPracticeCount.value === 0) return 0
    return (totalCorrectCount.value / totalPracticeCount.value) * 100
  })

  const thisWeekStats = computed(() => {
    const weekData: { date: string; wordsLearned: number; wordsReviewed: number; expGained: number; correctCount: number; totalCount: number }[] = []
    for (let i = 6; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
      const record = dailyStudyRecords.value.get(date)
      weekData.push({
        date,
        wordsLearned: record?.wordsLearned || 0,
        wordsReviewed: record?.wordsReviewed || 0,
        expGained: record?.expGained || 0,
        correctCount: record?.correctCount || 0,
        totalCount: record?.totalCount || 0
      })
    }
    return weekData
  })

  const thisWeekTotal = computed(() => {
    return thisWeekStats.value.reduce((sum, day) => sum + day.wordsLearned + day.wordsReviewed, 0)
  })

  const thisMonthStats = computed(() => {
    const monthData: { date: string; wordsLearned: number; wordsReviewed: number; expGained: number; correctCount: number; totalCount: number }[] = []
    for (let i = 29; i >= 0; i--) {
      const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
      const record = dailyStudyRecords.value.get(date)
      monthData.push({
        date,
        wordsLearned: record?.wordsLearned || 0,
        wordsReviewed: record?.wordsReviewed || 0,
        expGained: record?.expGained || 0,
        correctCount: record?.correctCount || 0,
        totalCount: record?.totalCount || 0
      })
    }
    return monthData
  })

  const thisMonthTotal = computed(() => {
    return thisMonthStats.value.reduce((sum, day) => sum + day.wordsLearned + day.wordsReviewed, 0)
  })

  const studyDaysCount = computed(() => {
    let count = 0
    dailyStudyRecords.value.forEach(record => {
      if (record.wordsLearned > 0 || record.wordsReviewed > 0) {
        count++
      }
    })
    return count
  })

  const dailyAverage = computed(() => {
    if (studyDaysCount.value === 0) return 0
    const total = Array.from(dailyStudyRecords.value.values()).reduce(
      (sum, r) => sum + r.wordsLearned + r.wordsReviewed,
      0
    )
    return total / studyDaysCount.value
  })

  function initFromStorage() {
    const storedRecords = localStorage.getItem('game41_practiceRecords')
    if (storedRecords) {
      practiceRecords.value = JSON.parse(storedRecords)
    }
    
    const storedDaily = localStorage.getItem('game41_dailyRecords')
    if (storedDaily) {
      const parsed = JSON.parse(storedDaily)
      dailyStudyRecords.value = new Map(Object.entries(parsed))
    }
  }

  function saveToStorage() {
    localStorage.setItem('game41_practiceRecords', JSON.stringify(practiceRecords.value))
    const dailyObj: Record<string, any> = {}
    dailyStudyRecords.value.forEach((value, key) => {
      dailyObj[key] = value
    })
    localStorage.setItem('game41_dailyRecords', JSON.stringify(dailyObj))
  }

  function addPracticeRecord(record: PracticeRecord) {
    practiceRecords.value.push(record)
    saveToStorage()
  }

  function recordDailyStudy(
    wordsLearned: number = 0,
    wordsReviewed: number = 0,
    expGained: number = 0,
    correct: boolean = true
  ) {
    const today = dayjs().format('YYYY-MM-DD')
    const current = dailyStudyRecords.value.get(today) || {
      wordsLearned: 0,
      wordsReviewed: 0,
      expGained: 0,
      correctCount: 0,
      totalCount: 0
    }

    current.wordsLearned += wordsLearned
    current.wordsReviewed += wordsReviewed
    current.expGained += expGained
    current.totalCount += 1
    if (correct) current.correctCount += 1

    dailyStudyRecords.value.set(today, current)
    saveToStorage()
  }

  function getLearningStats(wordsData: {
    total: number
    mastered: number
    learning: number
    review: number
    new: number
  }, userData: {
    totalWordsLearned: number
    streak: number
  }): LearningStats {
    return {
      totalWords: wordsData.total,
      masteredWords: wordsData.mastered,
      learningWords: wordsData.learning,
      reviewWords: wordsData.review,
      newWords: wordsData.new,
      dailyAverage: Math.round(dailyAverage.value),
      thisWeekTotal: thisWeekTotal.value,
      thisMonthTotal: thisMonthTotal.value,
      accuracyRate: Math.round(overallAccuracy.value * 100) / 100,
      studyDays: studyDaysCount.value,
      streakDays: userData.streak
    }
  }

  function getStatsByPracticeType() {
    const stats: Record<string, { total: number; correct: number; avgDuration: number }> = {}
    practiceRecords.value.forEach(record => {
      if (!stats[record.type]) {
        stats[record.type] = { total: 0, correct: 0, avgDuration: 0 }
      }
      stats[record.type].total++
      if (record.correct) stats[record.type].correct++
      stats[record.type].avgDuration += record.duration
    })

    Object.keys(stats).forEach(type => {
      if (stats[type].total > 0) {
        stats[type].avgDuration = stats[type].avgDuration / stats[type].total
      }
    })

    return stats
  }

  function resetStats() {
    practiceRecords.value = []
    dailyStudyRecords.value.clear()
    saveToStorage()
  }

  return {
    practiceRecords,
    dailyStudyRecords,
    todayStats,
    totalPracticeCount,
    totalCorrectCount,
    overallAccuracy,
    thisWeekStats,
    thisWeekTotal,
    thisMonthStats,
    thisMonthTotal,
    studyDaysCount,
    dailyAverage,
    initFromStorage,
    saveToStorage,
    addPracticeRecord,
    recordDailyStudy,
    getLearningStats,
    getStatsByPracticeType,
    resetStats
  }
})
