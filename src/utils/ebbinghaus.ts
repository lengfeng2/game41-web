export const EBBINGHAUS_INTERVALS = [
  { minutes: 5, label: '5分钟' },
  { minutes: 30, label: '30分钟' },
  { minutes: 720, label: '12小时' },
  { minutes: 1440, label: '1天' },
  { minutes: 2880, label: '2天' },
  { minutes: 8640, label: '6天' },
  { minutes: 25920, label: '18天' },
  { minutes: 51840, label: '36天' }
]

export function getNextReviewTime(level: number): number {
  const now = Date.now()
  const interval = EBBINGHAUS_INTERVALS[Math.min(level, EBBINGHAUS_INTERVALS.length - 1)]
  return now + interval.minutes * 60 * 1000
}

export function shouldReviewWord(lastReviewTime: number, ebbinghausLevel: number): boolean {
  const nextReviewTime = getNextReviewTime(ebbinghausLevel)
  return Date.now() >= nextReviewTime
}

export function getEbbinghausLevelByAccuracy(correctCount: number, reviewCount: number): number {
  if (reviewCount === 0) return 0
  
  const accuracy = correctCount / reviewCount
  
  if (accuracy >= 0.95) return 7
  if (accuracy >= 0.9) return 6
  if (accuracy >= 0.8) return 5
  if (accuracy >= 0.7) return 4
  if (accuracy >= 0.6) return 3
  if (accuracy >= 0.5) return 2
  if (accuracy >= 0.3) return 1
  return 0
}

export function getReviewProgress(reviewCount: number): { current: number; total: number } {
  const totalReviewsNeeded = EBBINGHAUS_INTERVALS.length
  return {
    current: Math.min(reviewCount, totalReviewsNeeded),
    total: totalReviewsNeeded
  }
}
