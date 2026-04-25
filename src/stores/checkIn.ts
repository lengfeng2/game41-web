import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CheckInRecord } from '@/types'
import dayjs from 'dayjs'

const BONUS_BY_DAY = [10, 15, 20, 25, 30, 40, 50]

export const useCheckInStore = defineStore('checkIn', () => {
  const checkInRecords = ref<CheckInRecord[]>([])
  const currentStreak = ref(0)
  const totalCheckIns = ref(0)

  const todayDate = computed(() => {
    return dayjs().format('YYYY-MM-DD')
  })

  const todayCheckedIn = computed(() => {
    return checkInRecords.value.some(r => r.date === todayDate.value && r.checkedIn)
  })

  const weekRecords = computed(() => {
    const week: CheckInRecord[] = []
    for (let i = 0; i < 7; i++) {
      const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
      const record = checkInRecords.value.find(r => r.date === date)
      week.unshift(record || { date, checkedIn: false, bonus: 0 })
    }
    return week
  })

  const nextBonus = computed(() => {
    const bonusIndex = currentStreak.value % 7
    return BONUS_BY_DAY[bonusIndex]
  })

  const totalBonus = computed(() => {
    return checkInRecords.value.reduce((sum, r) => sum + r.bonus, 0)
  })

  function initFromStorage() {
    const stored = localStorage.getItem('game41_checkIn')
    if (stored) {
      const data = JSON.parse(stored)
      checkInRecords.value = data.records || []
      currentStreak.value = data.currentStreak || 0
      totalCheckIns.value = data.totalCheckIns || 0
    }
  }

  function saveToStorage() {
    localStorage.setItem('game41_checkIn', JSON.stringify({
      records: checkInRecords.value,
      currentStreak: currentStreak.value,
      totalCheckIns: totalCheckIns.value
    }))
  }

  function checkIn(): { success: boolean; bonus: number; streak: number } {
    if (todayCheckedIn.value) {
      return { success: false, bonus: 0, streak: currentStreak.value }
    }

    const bonusIndex = currentStreak.value % 7
    const bonus = BONUS_BY_DAY[bonusIndex]

    const record: CheckInRecord = {
      date: todayDate.value,
      checkedIn: true,
      bonus
    }

    checkInRecords.value.push(record)
    currentStreak.value++
    totalCheckIns.value++

    saveToStorage()

    return { success: true, bonus, streak: currentStreak.value }
  }

  function getCheckInHistory(count: number = 30): CheckInRecord[] {
    const history: CheckInRecord[] = []
    for (let i = 0; i < count; i++) {
      const date = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
      const record = checkInRecords.value.find(r => r.date === date)
      history.push(record || { date, checkedIn: false, bonus: 0 })
    }
    return history
  }

  function getMonthStats(month?: number, year?: number) {
    const targetYear = year || dayjs().year()
    const targetMonth = month !== undefined ? month : dayjs().month()
    
    const daysInMonth = dayjs(`${targetYear}-${targetMonth + 1}-01`).daysInMonth()
    let checkInDays = 0
    let totalBonusThisMonth = 0

    for (let i = 0; i < daysInMonth; i++) {
      const date = dayjs(`${targetYear}-${targetMonth + 1}-01`).add(i, 'day').format('YYYY-MM-DD')
      const record = checkInRecords.value.find(r => r.date === date)
      if (record?.checkedIn) {
        checkInDays++
        totalBonusThisMonth += record.bonus
      }
    }

    return {
      daysInMonth,
      checkInDays,
      totalBonus: totalBonusThisMonth,
      percentage: daysInMonth > 0 ? (checkInDays / daysInMonth) * 100 : 0
    }
  }

  function resetCheckIn() {
    checkInRecords.value = []
    currentStreak.value = 0
    totalCheckIns.value = 0
    saveToStorage()
  }

  return {
    checkInRecords,
    currentStreak,
    totalCheckIns,
    todayDate,
    todayCheckedIn,
    weekRecords,
    nextBonus,
    totalBonus,
    initFromStorage,
    saveToStorage,
    checkIn,
    getCheckInHistory,
    getMonthStats,
    resetCheckIn
  }
})
