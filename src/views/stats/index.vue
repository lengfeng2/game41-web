<template>
  <div class="stats-page main-content">
    <header class="header">
      <div class="header-left">
        <h2 class="title">学习统计</h2>
      </div>
    </header>

    <div class="stats-content p-4">
      <div class="stats-overview mb-4">
        <div class="overview-grid">
          <div class="overview-item game-card">
            <div class="overview-icon">📚</div>
            <div class="overview-info">
              <div class="overview-value">{{ learningStats.totalWords }}</div>
              <div class="overview-label">总学习单词</div>
            </div>
          </div>
          <div class="overview-item game-card">
            <div class="overview-icon">✅</div>
            <div class="overview-info">
              <div class="overview-value text-success">{{ learningStats.masteredWords }}</div>
              <div class="overview-label">已掌握</div>
            </div>
          </div>
          <div class="overview-item game-card">
            <div class="overview-icon">🔥</div>
            <div class="overview-info">
              <div class="overview-value text-danger">{{ learningStats.streakDays }}</div>
              <div class="overview-label">连续天数</div>
            </div>
          </div>
          <div class="overview-item game-card">
            <div class="overview-icon">📅</div>
            <div class="overview-info">
              <div class="overview-value">{{ learningStats.studyDays }}</div>
              <div class="overview-label">学习天数</div>
            </div>
          </div>
        </div>
      </div>

      <div class="progress-section game-card mb-4">
        <h3 class="section-title mb-4">学习进度</h3>
        <div class="progress-items">
          <div class="progress-item mb-4">
            <div class="flex-between mb-2">
              <span class="text-secondary">已掌握</span>
              <span class="text-success font-bold">{{ learningStats.masteredWords }} 个</span>
            </div>
            <el-progress 
              :percentage="masteredPercentage" 
              :show-text="false"
              status="success"
              :stroke-width="10"
            />
          </div>
          <div class="progress-item mb-4">
            <div class="flex-between mb-2">
              <span class="text-secondary">学习中</span>
              <span class="text-warning font-bold">{{ learningStats.learningWords }} 个</span>
            </div>
            <el-progress 
              :percentage="learningPercentage" 
              :show-text="false"
              status="warning"
              :stroke-width="10"
            />
          </div>
          <div class="progress-item">
            <div class="flex-between mb-2">
              <span class="text-secondary">待复习</span>
              <span class="text-danger font-bold">{{ learningStats.reviewWords }} 个</span>
            </div>
            <el-progress 
              :percentage="reviewPercentage" 
              :show-text="false"
              status="danger"
              :stroke-width="10"
            />
          </div>
        </div>
      </div>

      <div class="chart-section game-card mb-4">
        <h3 class="section-title mb-4">本周学习趋势</h3>
        <div ref="weekChartRef" class="chart-container"></div>
      </div>

      <div class="chart-section game-card mb-4">
        <h3 class="section-title mb-4">本月学习统计</h3>
        <div ref="monthChartRef" class="chart-container"></div>
      </div>

      <div class="accuracy-section game-card mb-4">
        <h3 class="section-title mb-4">练习正确率</h3>
        <div class="accuracy-display text-center mb-4">
          <div class="accuracy-circle" :style="accuracyCircleStyle">
            <div class="accuracy-value">{{ learningStats.accuracyRate }}%</div>
            <div class="accuracy-label">总正确率</div>
          </div>
        </div>
        <div class="accuracy-breakdown">
          <div class="breakdown-item flex-between mb-2" v-for="(stat, type) in practiceTypeStats" :key="type">
            <span class="type-name">{{ getTypeName(type) }}</span>
            <div class="type-stats flex-center">
              <span class="text-success mr-2">{{ stat.correct }}/{{ stat.total }}</span>
              <el-progress 
                :percentage="stat.total > 0 ? (stat.correct / stat.total) * 100 : 0" 
                :show-text="false"
                :stroke-width="6"
                style="width: 100px;"
              />
            </div>
          </div>
        </div>
      </div>

      <div class="daily-stats-section game-card">
        <h3 class="section-title mb-4">今日数据</h3>
        <div class="daily-grid">
          <div class="daily-item">
            <div class="daily-value text-primary">{{ todayStats.wordsLearned }}</div>
            <div class="daily-label">新学单词</div>
          </div>
          <div class="daily-item">
            <div class="daily-value text-success">{{ todayStats.wordsReviewed }}</div>
            <div class="daily-label">复习单词</div>
          </div>
          <div class="daily-item">
            <div class="daily-value text-warning">{{ todayStats.expGained }}</div>
            <div class="daily-label">获得经验</div>
          </div>
          <div class="daily-item">
            <div class="daily-value text-info">
              {{ todayStats.totalCount > 0 ? Math.round((todayStats.correctCount / todayStats.totalCount) * 100) : 0 }}%
            </div>
            <div class="daily-label">今日正确率</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { useWordsStore } from '@/stores/words'
import { useUserStore } from '@/stores/user'
import { useStatsStore } from '@/stores/stats'
import type { LearningStats } from '@/types'

const wordsStore = useWordsStore()
const userStore = useUserStore()
const statsStore = useStatsStore()

const weekChartRef = ref<HTMLElement | null>(null)
const monthChartRef = ref<HTMLElement | null>(null)
let weekChart: echarts.ECharts | null = null
let monthChart: echarts.ECharts | null = null

const learningStats = computed<LearningStats>(() => {
  return statsStore.getLearningStats(
    {
      total: wordsStore.learningWords.length,
      mastered: wordsStore.masteredWordsCount,
      learning: wordsStore.learningWordsCount,
      review: wordsStore.reviewWordsCount,
      new: wordsStore.newWordsCount
    },
    {
      totalWordsLearned: userStore.user.totalWordsLearned,
      streak: userStore.user.streak
    }
  )
})

const todayStats = computed(() => statsStore.todayStats)
const practiceTypeStats = computed(() => statsStore.getStatsByPracticeType())

const masteredPercentage = computed(() => {
  if (learningStats.value.totalWords === 0) return 0
  return Math.round((learningStats.value.masteredWords / learningStats.value.totalWords) * 100)
})

const learningPercentage = computed(() => {
  if (learningStats.value.totalWords === 0) return 0
  return Math.round((learningStats.value.learningWords / learningStats.value.totalWords) * 100)
})

const reviewPercentage = computed(() => {
  if (learningStats.value.totalWords === 0) return 0
  return Math.round((learningStats.value.reviewWords / learningStats.value.totalWords) * 100)
})

const accuracyCircleStyle = computed(() => {
  const gradient = learningStats.value.accuracyRate >= 80 
    ? 'linear-gradient(135deg, #67c23a, #8bc34a)'
    : learningStats.value.accuracyRate >= 60
    ? 'linear-gradient(135deg, #e6a23c, #ff9800)'
    : 'linear-gradient(135deg, #f56c6c, #ff6b6b)'
  
  return {
    background: gradient
  }
})

onMounted(() => {
  wordsStore.initFromStorage()
  userStore.initFromStorage()
  statsStore.initFromStorage()
  
  setTimeout(() => {
    initCharts()
  }, 100)
})

onUnmounted(() => {
  weekChart?.dispose()
  monthChart?.dispose()
})

function initCharts() {
  if (weekChartRef.value) {
    weekChart = echarts.init(weekChartRef.value)
    const weekData = statsStore.thisWeekStats.value.map(day => day.wordsLearned + day.wordsReviewed)
    const weekDates = statsStore.thisWeekStats.value.map(day => {
      const date = new Date(day.date)
      return `${date.getMonth() + 1}/${date.getDate()}`
    })
    
    weekChart.setOption({
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: weekDates,
        axisLabel: {
          fontSize: 12
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          fontSize: 12
        }
      },
      series: [
        {
          name: '学习单词',
          type: 'bar',
          data: weekData,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#409eff' },
              { offset: 1, color: '#667eea' }
            ]),
            borderRadius: [4, 4, 0, 0]
          }
        }
      ]
    })
  }

  if (monthChartRef.value) {
    monthChart = echarts.init(monthChartRef.value)
    const monthData = statsStore.thisMonthStats.value.map(day => day.wordsLearned + day.wordsReviewed)
    const monthDates = statsStore.thisMonthStats.value.map((_, index) => {
      if (index % 5 === 0) {
        const date = new Date(statsStore.thisMonthStats.value[index].date)
        return `${date.getMonth() + 1}/${date.getDate()}`
      }
      return ''
    })
    
    monthChart.setOption({
      tooltip: {
        trigger: 'axis'
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: monthDates,
        axisLabel: {
          fontSize: 10
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          fontSize: 12
        }
      },
      series: [
        {
          name: '学习单词',
          type: 'line',
          smooth: true,
          data: monthData,
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(64, 158, 255, 0.3)' },
              { offset: 1, color: 'rgba(64, 158, 255, 0.05)' }
            ])
          },
          lineStyle: {
            color: '#409eff',
            width: 2
          },
          itemStyle: {
            color: '#409eff'
          }
        }
      ]
    })
  }
}

function getTypeName(type: string): string {
  const names: Record<string, string> = {
    spelling: '拼写题',
    dictation: '听写题',
    choice: '选择题',
    matching: '配对题'
  }
  return names[type] || type
}
</script>

<style scoped>
.stats-content {
  max-width: 800px;
  margin: 0 auto;
}

.overview-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.overview-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.overview-icon {
  font-size: 32px;
}

.overview-value {
  font-size: 24px;
  font-weight: bold;
  color: var(--text-primary);
}

.overview-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: var(--text-primary);
}

.chart-container {
  height: 250px;
}

.accuracy-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  color: white;
  margin: 0 auto;
}

.accuracy-value {
  font-size: 28px;
  font-weight: bold;
}

.accuracy-label {
  font-size: 12px;
}

.type-name {
  font-size: 14px;
  color: var(--text-regular);
}

.daily-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.daily-item {
  text-align: center;
}

.daily-value {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 4px;
}

.daily-label {
  font-size: 12px;
  color: var(--text-secondary);
}
</style>
