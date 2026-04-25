<template>
  <div class="check-in-page main-content">
    <header class="header">
      <div class="header-left">
        <h2 class="title">每日签到</h2>
      </div>
    </header>

    <div class="check-in-content p-4">
      <div class="check-in-card game-card mb-4 text-center">
        <div class="check-in-icon mb-4" :class="{ checked: checkInStore.todayCheckedIn }">
          <div class="icon-inner">
            {{ checkInStore.todayCheckedIn ? '✓' : '📅' }}
          </div>
        </div>
        <div class="check-in-status mb-2">
          <h3 class="font-xl font-bold">
            {{ checkInStore.todayCheckedIn ? '今日已签到' : '今日签到' }}
          </h3>
        </div>
        <div class="check-in-bonus text-secondary mb-4" v-if="!checkInStore.todayCheckedIn">
          签到可获得 <span class="text-primary font-bold">{{ checkInStore.nextBonus }}</span> 经验值
        </div>
        <el-button 
          :type="checkInStore.todayCheckedIn ? 'info' : 'primary'" 
          size="large"
          :disabled="checkInStore.todayCheckedIn"
          @click="handleCheckIn"
          class="check-in-btn"
        >
          {{ checkInStore.todayCheckedIn ? '已签到' : '立即签到' }}
        </el-button>
      </div>

      <div class="streak-card game-card mb-4">
        <div class="flex-between mb-3">
          <h3 class="font-lg font-bold">连续签到</h3>
          <div class="streak-badge">
            <span class="text-danger font-bold text-lg">{{ checkInStore.currentStreak }}</span>
            <span class="text-secondary ml-1">天</span>
          </div>
        </div>
        <div class="week-calendar">
          <div 
            v-for="(record, index) in checkInStore.weekRecords" 
            :key="index"
            class="calendar-item"
            :class="{
              today: index === 6,
              checked: record.checkedIn,
              future: index > getTodayIndex()
            }"
          >
            <div class="day-name text-xs text-secondary mb-1">{{ getDayName(index) }}</div>
            <div class="check-in-dot" :class="getDotClass(record, index)">
              <span v-if="record.checkedIn">✓</span>
              <span v-else-if="index === getTodayIndex()">{{ getTodayDate() }}</span>
              <span v-else></span>
            </div>
            <div class="bonus-text text-xs mt-1" v-if="record.checkedIn">
              +{{ record.bonus }}
            </div>
          </div>
        </div>
      </div>

      <div class="bonus-rules-card game-card mb-4">
        <h3 class="font-lg font-bold mb-3">签到奖励</h3>
        <div class="bonus-list">
          <div 
            v-for="(bonus, index) in BONUS_BY_DAY" 
            :key="index"
            class="bonus-item flex-between p-2 mb-2"
            :class="{ active: (checkInStore.currentStreak % 7) === index && checkInStore.todayCheckedIn }"
            style="background: #f5f7fa; border-radius: 8px;"
          >
            <div class="flex-center">
              <span class="day-number mr-2">{{ index + 1 }}</span>
              <span class="text-secondary">第{{ index + 1 }}天</span>
            </div>
            <span class="text-primary font-bold">+{{ bonus }} 经验</span>
          </div>
        </div>
        <div class="bonus-note text-secondary text-sm mt-3">
          连续签到7天为一周期，第7天可获得额外奖励
        </div>
      </div>

      <div class="stats-card game-card">
        <h3 class="font-lg font-bold mb-3">签到统计</h3>
        <div class="stats-grid">
          <div class="stat-item text-center p-3">
            <div class="stat-value text-primary font-bold text-2xl">{{ checkInStore.totalCheckIns }}</div>
            <div class="stat-label text-secondary text-sm">总签到天数</div>
          </div>
          <div class="stat-item text-center p-3">
            <div class="stat-value text-success font-bold text-2xl">{{ monthStats.checkInDays }}</div>
            <div class="stat-label text-secondary text-sm">本月签到</div>
          </div>
          <div class="stat-item text-center p-3">
            <div class="stat-value text-warning font-bold text-2xl">{{ monthStats.percentage.toFixed(0) }}%</div>
            <div class="stat-label text-secondary text-sm">本月覆盖率</div>
          </div>
          <div class="stat-item text-center p-3">
            <div class="stat-value text-danger font-bold text-2xl">{{ checkInStore.totalBonus }}</div>
            <div class="stat-label text-secondary text-sm">累计经验</div>
          </div>
        </div>
      </div>

      <div class="history-card game-card mt-4">
        <div class="flex-between mb-3">
          <h3 class="font-lg font-bold">签到历史</h3>
          <el-button type="primary" link size="small" @click="showHistory = true">
            查看更多
          </el-button>
        </div>
        <div class="recent-history">
          <div 
            v-for="(record, index) in recentHistory" 
            :key="index"
            class="history-item flex-between p-2 mb-2"
            style="border-bottom: 1px solid #f0f0f0;"
          >
            <div class="flex-center">
              <span class="history-icon mr-2">{{ record.checkedIn ? '✓' : '✗' }}</span>
              <span>{{ record.date }}</span>
            </div>
            <div class="flex-center">
              <span v-if="record.checkedIn" class="text-success mr-2">已签到</span>
              <span v-else class="text-secondary mr-2">未签到</span>
              <span v-if="record.checkedIn" class="text-primary">+{{ record.bonus }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="showHistory" title="签到历史" width="400px">
      <div class="history-dialog">
        <div 
          v-for="(record, index) in checkInHistory" 
          :key="index"
          class="history-item-dialog flex-between p-3 mb-2"
          style="background: #f5f7fa; border-radius: 8px;"
        >
          <div class="flex-center">
            <span class="history-icon mr-2" :class="{ success: record.checkedIn, danger: !record.checkedIn }">
              {{ record.checkedIn ? '✓' : '✗' }}
            </span>
            <span>{{ record.date }}</span>
          </div>
          <div class="flex-center">
            <span v-if="record.checkedIn" class="text-success mr-2">已签到</span>
            <span v-else class="text-secondary mr-2">未签到</span>
            <span v-if="record.checkedIn" class="text-primary font-bold">+{{ record.bonus }}</span>
          </div>
        </div>
      </div>
    </el-dialog>

    <el-dialog v-model="showSuccessDialog" title="签到成功！" width="300px">
      <div class="success-dialog text-center">
        <div class="success-icon mb-4">🎉</div>
        <div class="success-text font-bold text-lg mb-2">
          连续签到 {{ newStreak }} 天
        </div>
        <div class="success-bonus text-primary font-bold text-xl mb-4">
          +{{ newBonus }} 经验值
        </div>
        <el-button type="primary" @click="showSuccessDialog = false">
          太棒了！
        </el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useCheckInStore } from '@/stores/checkIn'
import { useUserStore } from '@/stores/user'
import { getExpForAction } from '@/utils/level'
import { ElMessage } from 'element-plus'
import type { CheckInRecord } from '@/types'
import dayjs from 'dayjs'

const checkInStore = useCheckInStore()
const userStore = useUserStore()

const BONUS_BY_DAY = [10, 15, 20, 25, 30, 40, 50]

const showHistory = ref(false)
const showSuccessDialog = ref(false)
const newStreak = ref(0)
const newBonus = ref(0)

const monthStats = computed(() => checkInStore.getMonthStats())

const checkInHistory = computed(() => checkInStore.getCheckInHistory(30))

const recentHistory = computed(() => checkInStore.getCheckInHistory(7).reverse())

function getTodayIndex(): number {
  return 6
}

function getTodayDate(): number {
  return dayjs().date()
}

function getDayName(index: number): string {
  const days = ['一', '二', '三', '四', '五', '六', '日']
  const todayDay = dayjs().day()
  const offset = (index - 6 + todayDay + 7) % 7
  return days[offset]
}

function getDotClass(record: CheckInRecord, index: number): string {
  if (record.checkedIn) {
    return 'checked'
  }
  if (index === getTodayIndex()) {
    return 'today'
  }
  if (index > getTodayIndex()) {
    return 'future'
  }
  return 'missed'
}

function handleCheckIn() {
  if (checkInStore.todayCheckedIn) {
    return
  }

  const result = checkInStore.checkIn()
  
  if (result.success) {
    const exp = getExpForAction('check_in') + result.bonus
    userStore.addExp(exp)
    userStore.updateStreak()
    
    newStreak.value = result.streak
    newBonus.value = exp
    showSuccessDialog.value = true
    
    ElMessage.success(`签到成功！获得 ${exp} 经验值`)
  }
}

onMounted(() => {
  checkInStore.initFromStorage()
  userStore.initFromStorage()
})
</script>

<style scoped>
.check-in-content {
  max-width: 500px;
  margin: 0 auto;
}

.check-in-icon {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  background: linear-gradient(135deg, #e9ecef, #f0f0f0);
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto;
  transition: all 0.3s ease;
}

.check-in-icon.checked {
  background: linear-gradient(135deg, #67c23a, #8bc34a);
  animation: pulse 2s infinite;
}

.icon-inner {
  font-size: 40px;
  color: var(--text-secondary);
}

.check-in-icon.checked .icon-inner {
  color: white;
  font-weight: bold;
}

.check-in-btn {
  width: 200px;
  height: 48px;
  border-radius: 24px;
  font-size: 16px;
  font-weight: bold;
}

.streak-badge {
  display: inline-flex;
  align-items: center;
  padding: 6px 16px;
  background: linear-gradient(135deg, #ff6b6b, #ff8e53);
  border-radius: 20px;
}

.streak-badge span {
  color: white !important;
}

.week-calendar {
  display: flex;
  justify-content: space-between;
}

.calendar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 8px;
  border-radius: 8px;
  transition: all 0.3s ease;
}

.calendar-item.today {
  background: rgba(64, 158, 255, 0.1);
}

.calendar-item.checked {
  background: rgba(103, 194, 58, 0.1);
}

.check-in-dot {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 14px;
  font-weight: bold;
  background: #e9ecef;
  color: var(--text-secondary);
  transition: all 0.3s ease;
}

.check-in-dot.checked {
  background: linear-gradient(135deg, #67c23a, #8bc34a);
  color: white;
}

.check-in-dot.today {
  background: linear-gradient(135deg, #409eff, #667eea);
  color: white;
  animation: pulse 2s infinite;
}

.check-in-dot.missed {
  background: #f0f0f0;
  color: var(--text-secondary);
  opacity: 0.5;
}

.check-in-dot.future {
  background: #f5f7fa;
  color: var(--text-placeholder);
}

.bonus-text {
  color: var(--success-color);
}

.bonus-item.active {
  background: rgba(64, 158, 255, 0.1) !important;
  border: 1px solid var(--primary-color);
}

.day-number {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--primary-color);
  color: white;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 12px;
  font-weight: bold;
}

.bonus-note {
  font-style: italic;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.stat-item {
  background: #f5f7fa;
  border-radius: 8px;
}

.history-icon {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 12px;
  font-weight: bold;
}

.history-icon.success {
  background: rgba(103, 194, 58, 0.1);
  color: var(--success-color);
}

.history-icon.danger {
  background: rgba(245, 108, 108, 0.1);
  color: var(--danger-color);
}

.success-dialog {
  padding: 20px;
}

.success-icon {
  font-size: 64px;
}

.success-text {
  color: var(--text-primary);
}

.success-bonus {
  color: var(--primary-color);
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(64, 158, 255, 0.4);
  }
  50% {
    box-shadow: 0 0 0 10px rgba(64, 158, 255, 0);
  }
}
</style>
