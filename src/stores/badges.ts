import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Badge } from '@/types'

const defaultBadges: Badge[] = [
  { id: 'first_word', name: '初出茅庐', description: '学习第一个单词', icon: '🎯', unlocked: false, category: 'learning' },
  { id: 'ten_words', name: '入门者', description: '学习10个单词', icon: '📚', unlocked: false, category: 'learning' },
  { id: 'fifty_words', name: '进步者', description: '学习50个单词', icon: '📖', unlocked: false, category: 'learning' },
  { id: 'hundred_words', name: '学习者', description: '学习100个单词', icon: '🎓', unlocked: false, category: 'learning' },
  { id: 'five_hundred_words', name: '单词达人', description: '学习500个单词', icon: '🏆', unlocked: false, category: 'learning' },
  { id: 'streak_3', name: '连续学习3天', description: '连续学习3天', icon: '🔥', unlocked: false, category: 'streak' },
  { id: 'streak_7', name: '一周达人', description: '连续学习7天', icon: '⭐', unlocked: false, category: 'streak' },
  { id: 'streak_14', name: '双周达人', description: '连续学习14天', icon: '🌟', unlocked: false, category: 'streak' },
  { id: 'streak_30', name: '月度达人', description: '连续学习30天', icon: '💫', unlocked: false, category: 'streak' },
  { id: 'streak_100', name: '百日达人', description: '连续学习100天', icon: '👑', unlocked: false, category: 'streak' },
  { id: 'perfect_practice', name: '完美练习', description: '一次练习全部正确', icon: '💯', unlocked: false, category: 'practice' },
  { id: 'speed_demon', name: '速度之王', description: '在10秒内完成一道题', icon: '⚡', unlocked: false, category: 'practice' },
  { id: 'master_speller', name: '拼写大师', description: '完成50道拼写题', icon: '✍️', unlocked: false, category: 'practice' },
  { id: 'choice_expert', name: '选择专家', description: '完成100道选择题', icon: '✅', unlocked: false, category: 'practice' },
  { id: 'first_checkin', name: '首次签到', description: '完成首次签到', icon: '📅', unlocked: false, category: 'special' },
  { id: 'level_5', name: '等级5', description: '达到等级5', icon: '🟢', unlocked: false, category: 'special' },
  { id: 'level_10', name: '等级10', description: '达到等级10', icon: '🔵', unlocked: false, category: 'special' },
  { id: 'level_20', name: '等级20', description: '达到等级20', icon: '🟣', unlocked: false, category: 'special' },
  { id: 'level_50', name: '等级50', description: '达到等级50', icon: '🟡', unlocked: false, category: 'special' },
  { id: 'no_wrong_day', name: '零错误日', description: '一天内学习没有错误', icon: '🥇', unlocked: false, category: 'special' }
]

export const useBadgesStore = defineStore('badges', () => {
  const badges = ref<Badge[]>([...defaultBadges])

  const unlockedCount = computed(() => {
    return badges.value.filter(b => b.unlocked).length
  })

  const lockedCount = computed(() => {
    return badges.value.filter(b => !b.unlocked).length
  })

  const progress = computed(() => {
    if (badges.value.length === 0) return 0
    return (unlockedCount.value / badges.value.length) * 100
  })

  function initFromStorage() {
    const stored = localStorage.getItem('game41_badges')
    if (stored) {
      badges.value = JSON.parse(stored)
    }
  }

  function saveToStorage() {
    localStorage.setItem('game41_badges', JSON.stringify(badges.value))
  }

  function unlockBadge(badgeId: string) {
    const badge = badges.value.find(b => b.id === badgeId)
    if (badge && !badge.unlocked) {
      badge.unlocked = true
      badge.unlockedAt = new Date().toISOString()
      saveToStorage()
      return true
    }
    return false
  }

  function checkAndUnlockBadges(stats: {
    totalWordsLearned: number
    streak: number
    level: number
    perfectPractice: boolean
    fastAnswer: boolean
    spellingCount: number
    choiceCount: number
    checkedIn: boolean
    noWrongDay: boolean
  }) {
    const newUnlocks: string[] = []

    if (stats.totalWordsLearned >= 1 && unlockBadge('first_word')) newUnlocks.push('first_word')
    if (stats.totalWordsLearned >= 10 && unlockBadge('ten_words')) newUnlocks.push('ten_words')
    if (stats.totalWordsLearned >= 50 && unlockBadge('fifty_words')) newUnlocks.push('fifty_words')
    if (stats.totalWordsLearned >= 100 && unlockBadge('hundred_words')) newUnlocks.push('hundred_words')
    if (stats.totalWordsLearned >= 500 && unlockBadge('five_hundred_words')) newUnlocks.push('five_hundred_words')

    if (stats.streak >= 3 && unlockBadge('streak_3')) newUnlocks.push('streak_3')
    if (stats.streak >= 7 && unlockBadge('streak_7')) newUnlocks.push('streak_7')
    if (stats.streak >= 14 && unlockBadge('streak_14')) newUnlocks.push('streak_14')
    if (stats.streak >= 30 && unlockBadge('streak_30')) newUnlocks.push('streak_30')
    if (stats.streak >= 100 && unlockBadge('streak_100')) newUnlocks.push('streak_100')

    if (stats.perfectPractice && unlockBadge('perfect_practice')) newUnlocks.push('perfect_practice')
    if (stats.fastAnswer && unlockBadge('speed_demon')) newUnlocks.push('speed_demon')
    if (stats.spellingCount >= 50 && unlockBadge('master_speller')) newUnlocks.push('master_speller')
    if (stats.choiceCount >= 100 && unlockBadge('choice_expert')) newUnlocks.push('choice_expert')

    if (stats.checkedIn && unlockBadge('first_checkin')) newUnlocks.push('first_checkin')

    if (stats.level >= 5 && unlockBadge('level_5')) newUnlocks.push('level_5')
    if (stats.level >= 10 && unlockBadge('level_10')) newUnlocks.push('level_10')
    if (stats.level >= 20 && unlockBadge('level_20')) newUnlocks.push('level_20')
    if (stats.level >= 50 && unlockBadge('level_50')) newUnlocks.push('level_50')

    if (stats.noWrongDay && unlockBadge('no_wrong_day')) newUnlocks.push('no_wrong_day')

    return newUnlocks
  }

  function getBadgesByCategory(category: Badge['category']) {
    return badges.value.filter(b => b.category === category)
  }

  function resetBadges() {
    badges.value = [...defaultBadges]
    saveToStorage()
  }

  return {
    badges,
    unlockedCount,
    lockedCount,
    progress,
    initFromStorage,
    saveToStorage,
    unlockBadge,
    checkAndUnlockBadges,
    getBadgesByCategory,
    resetBadges
  }
})
