import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { LeaderboardItem } from '@/types'

const mockLeaderboardData: LeaderboardItem[] = [
  { userId: 'user_001', userName: '学习者', avatar: '', level: 1, exp: 0, streak: 0, rank: 1 },
  { userId: 'user_002', userName: '小明', avatar: '', level: 15, exp: 2500, streak: 23, rank: 2 },
  { userId: 'user_003', userName: '小红', avatar: '', level: 12, exp: 1800, streak: 15, rank: 3 },
  { userId: 'user_004', userName: '小李', avatar: '', level: 10, exp: 1500, streak: 10, rank: 4 },
  { userId: 'user_005', userName: '小王', avatar: '', level: 8, exp: 1200, streak: 8, rank: 5 },
  { userId: 'user_006', userName: '小张', avatar: '', level: 7, exp: 900, streak: 5, rank: 6 },
  { userId: 'user_007', userName: '小刘', avatar: '', level: 6, exp: 700, streak: 3, rank: 7 },
  { userId: 'user_008', userName: '小陈', avatar: '', level: 5, exp: 500, streak: 2, rank: 8 },
  { userId: 'user_009', userName: '小周', avatar: '', level: 4, exp: 350, streak: 1, rank: 9 },
  { userId: 'user_010', userName: '小吴', avatar: '', level: 3, exp: 200, streak: 0, rank: 10 }
]

export const useLeaderboardStore = defineStore('leaderboard', () => {
  const leaderboard = ref<LeaderboardItem[]>(mockLeaderboardData)
  const currentUserId = ref('user_001')

  const topTen = computed(() => {
    return [...leaderboard.value].sort((a, b) => b.exp - a.exp).slice(0, 10)
  })

  const currentUserRank = computed(() => {
    const sorted = [...leaderboard.value].sort((a, b) => b.exp - a.exp)
    const index = sorted.findIndex(u => u.userId === currentUserId.value)
    return index >= 0 ? index + 1 : -1
  })

  const currentUserItem = computed(() => {
    return leaderboard.value.find(u => u.userId === currentUserId.value)
  })

  function updateCurrentUserStats(userData: { level: number; exp: number; streak: number; name: string; avatar: string }) {
    const user = leaderboard.value.find(u => u.userId === currentUserId.value)
    if (user) {
      user.level = userData.level
      user.exp = userData.exp
      user.streak = userData.streak
      user.userName = userData.name
      user.avatar = userData.avatar
    }
    
    const sorted = [...leaderboard.value].sort((a, b) => b.exp - a.exp)
    sorted.forEach((item, index) => {
      item.rank = index + 1
    })
    leaderboard.value = sorted
  }

  function getLeaderboardByType(type: 'exp' | 'streak' | 'level') {
    const sorted = [...leaderboard.value]
    switch (type) {
      case 'exp':
        sorted.sort((a, b) => b.exp - a.exp)
        break
      case 'streak':
        sorted.sort((a, b) => b.streak - a.streak)
        break
      case 'level':
        sorted.sort((a, b) => b.level - a.level)
        break
    }
    sorted.forEach((item, index) => {
      item.rank = index + 1
    })
    return sorted
  }

  function getAroundCurrentUser(count: number = 2): LeaderboardItem[] {
    const sorted = [...leaderboard.value].sort((a, b) => b.exp - a.exp)
    sorted.forEach((item, index) => {
      item.rank = index + 1
    })
    
    const currentIndex = sorted.findIndex(u => u.userId === currentUserId.value)
    if (currentIndex === -1) return []

    const startIndex = Math.max(0, currentIndex - count)
    const endIndex = Math.min(sorted.length, currentIndex + count + 1)
    
    return sorted.slice(startIndex, endIndex)
  }

  function addMockUser(user: Omit<LeaderboardItem, 'rank'>) {
    const newUser: LeaderboardItem = {
      ...user,
      rank: leaderboard.value.length + 1
    }
    leaderboard.value.push(newUser)
    
    const sorted = [...leaderboard.value].sort((a, b) => b.exp - a.exp)
    sorted.forEach((item, index) => {
      item.rank = index + 1
    })
    leaderboard.value = sorted
  }

  return {
    leaderboard,
    currentUserId,
    topTen,
    currentUserRank,
    currentUserItem,
    updateCurrentUserStats,
    getLeaderboardByType,
    getAroundCurrentUser,
    addMockUser
  }
})
