export function calculateLevel(exp: number): number {
  let level = 1
  let totalExp = 0
  
  while (totalExp + calculateExpToNextLevel(level) <= exp) {
    totalExp += calculateExpToNextLevel(level)
    level++
  }
  
  return level
}

export function calculateExpToNextLevel(level: number): number {
  if (level <= 10) {
    return level * 100
  } else if (level <= 25) {
    return 1000 + (level - 10) * 200
  } else if (level <= 50) {
    return 4000 + (level - 25) * 300
  } else {
    return 11500 + (level - 50) * 500
  }
}

export function getLevelName(level: number): string {
  if (level <= 5) return '初学者'
  if (level <= 10) return '入门者'
  if (level <= 20) return '进阶者'
  if (level <= 35) return '熟练者'
  if (level <= 50) return '高手'
  return '大师'
}

export function getExpForAction(actionType: string): number {
  const expMap: Record<string, number> = {
    'learn_new': 10,
    'review_correct': 5,
    'practice_spelling': 8,
    'practice_dictation': 10,
    'practice_choice': 3,
    'practice_matching': 4,
    'check_in': 20,
    'complete_lesson': 50,
    'streak_bonus': 30
  }
  return expMap[actionType] || 5
}
