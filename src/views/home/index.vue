<template>
  <div class="home-page main-content">
    <Header />
    
    <div class="home-content p-4">
      <div class="daily-goal-card game-card mb-4">
        <div class="flex-between mb-3">
          <h3 class="font-xl font-bold">今日学习目标</h3>
          <el-button type="primary" link @click="showGoalDialog = true">
            设置目标
          </el-button>
        </div>
        <div class="goal-progress">
          <div class="progress-item mb-3">
            <div class="flex-between mb-1">
              <span class="text-secondary">新单词</span>
              <span class="text-primary font-bold">
                {{ newWordsLearned }} / {{ userStore.user.dailyGoal }}
              </span>
            </div>
            <el-progress :percentage="newWordsPercentage" :show-text="false" />
          </div>
          <div class="progress-item">
            <div class="flex-between mb-1">
              <span class="text-secondary">复习单词</span>
              <span class="text-success font-bold">
                {{ reviewWordsReviewed }} / {{ wordsStore.wordsToReview.length }}
              </span>
            </div>
            <el-progress :percentage="reviewWordsPercentage" :show-text="false" status="success" />
          </div>
        </div>
      </div>

      <div class="quick-actions mb-4">
        <div class="action-grid">
          <div class="action-item game-card" @click="startLearning">
            <div class="action-icon">📖</div>
            <div class="action-title">学习新单词</div>
            <div class="action-desc">开始今日的学习</div>
          </div>
          <div class="action-item game-card" @click="startReview">
            <div class="action-icon">🔄</div>
            <div class="action-title">复习单词</div>
            <div class="action-desc">巩固已学知识</div>
          </div>
          <div class="action-item game-card" @click="startPractice">
            <div class="action-icon">✍️</div>
            <div class="action-title">练习模式</div>
            <div class="action-desc">多种题型练习</div>
          </div>
          <div class="action-item game-card" @click="goToCheckIn">
            <div class="action-icon">📅</div>
            <div class="action-title">签到</div>
            <div class="action-desc">
              {{ checkInStore.todayCheckedIn ? '已签到' : '领取奖励' }}
            </div>
          </div>
        </div>
      </div>

      <div class="stats-cards mb-4">
        <div class="stats-row">
          <div class="stats-card flex-1">
            <div class="value">{{ wordsStore.learningWords.length }}</div>
            <div class="label">已学单词</div>
          </div>
          <div class="stats-card flex-1">
            <div class="value">{{ wordsStore.masteredWordsCount }}</div>
            <div class="label">已掌握</div>
          </div>
          <div class="stats-card flex-1">
            <div class="value">{{ userStore.user.streak }}</div>
            <div class="label">连续天数</div>
          </div>
        </div>
      </div>

      <div class="wrong-book-card game-card" v-if="wrongBookStore.totalWrongWords > 0">
        <div class="flex-between mb-3">
          <h3 class="font-lg font-bold">错词本</h3>
          <el-button type="primary" link @click="goToWrongBook">
            查看全部
          </el-button>
        </div>
        <div class="wrong-stats">
          <span class="text-danger font-bold">{{ wrongBookStore.wordsNeedReview.length }}</span>
          <span class="text-secondary ml-1">个单词需要复习</span>
          <el-progress 
            :percentage="wrongBookStore.reviewProgress" 
            :show-text="false" 
            status="warning"
            class="mt-2"
          />
        </div>
      </div>

      <div class="recent-badges game-card">
        <div class="flex-between mb-3">
          <h3 class="font-lg font-bold">徽章收集</h3>
          <el-button type="primary" link @click="goToBadges">
            查看全部
          </el-button>
        </div>
        <div class="badges-preview">
          <div 
            v-for="badge in recentBadges" 
            :key="badge.id"
            class="badge-preview-item"
            :class="{ unlocked: badge.unlocked }"
          >
            <span class="badge-icon">{{ badge.icon }}</span>
            <span class="badge-name">{{ badge.name }}</span>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="showGoalDialog" title="设置每日学习目标" width="300px">
      <el-form label-position="top">
        <el-form-item label="每日学习新单词数量">
          <el-input-number 
            v-model="newGoal" 
            :min="5" 
            :max="50"
            :step="5"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showGoalDialog = false">取消</el-button>
        <el-button type="primary" @click="saveGoal">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import Header from '@/components/Header.vue'
import { useUserStore } from '@/stores/user'
import { useWordsStore } from '@/stores/words'
import { useWrongBookStore } from '@/stores/wrongBook'
import { useBadgesStore } from '@/stores/badges'
import { useCheckInStore } from '@/stores/checkIn'
import { useStatsStore } from '@/stores/stats'

const router = useRouter()
const userStore = useUserStore()
const wordsStore = useWordsStore()
const wrongBookStore = useWrongBookStore()
const badgesStore = useBadgesStore()
const checkInStore = useCheckInStore()
const statsStore = useStatsStore()

const showGoalDialog = ref(false)
const newGoal = ref(userStore.user.dailyGoal)

const newWordsLearned = computed(() => {
  return statsStore.todayStats.wordsLearned
})

const reviewWordsReviewed = computed(() => {
  return statsStore.todayStats.wordsReviewed
})

const newWordsPercentage = computed(() => {
  if (userStore.user.dailyGoal === 0) return 0
  return Math.min(100, (newWordsLearned.value / userStore.user.dailyGoal) * 100)
})

const reviewWordsPercentage = computed(() => {
  if (wordsStore.wordsToReview.length === 0) return 100
  return Math.min(100, (reviewWordsReviewed.value / wordsStore.wordsToReview.length) * 100)
})

const recentBadges = computed(() => {
  return badgesStore.badges.slice(0, 6)
})

onMounted(() => {
  userStore.initFromStorage()
  wordsStore.initFromStorage()
  wrongBookStore.initFromStorage()
  badgesStore.initFromStorage()
  checkInStore.initFromStorage()
  statsStore.initFromStorage()
})

function startLearning() {
  router.push('/learn')
}

function startReview() {
  router.push('/review')
}

function startPractice() {
  router.push('/practice')
}

function goToCheckIn() {
  router.push('/check-in')
}

function goToWrongBook() {
  router.push('/wrong-book')
}

function goToBadges() {
  router.push('/badges')
}

function saveGoal() {
  userStore.updateDailyGoal(newGoal.value)
  showGoalDialog.value = false
  ElMessage.success('目标已更新')
}
</script>

<style scoped>
.home-content {
  max-width: 800px;
  margin: 0 auto;
}

.action-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.action-item {
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.action-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.action-icon {
  font-size: 36px;
  margin-bottom: 12px;
}

.action-title {
  font-size: 16px;
  font-weight: bold;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.action-desc {
  font-size: 12px;
  color: var(--text-secondary);
}

.stats-row {
  display: flex;
  gap: 16px;
}

.stats-card {
  text-align: center;
}

.badges-preview {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.badge-preview-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  border-radius: 8px;
  background: #f5f7fa;
  opacity: 0.5;
  transition: all 0.3s ease;
}

.badge-preview-item.unlocked {
  opacity: 1;
  background: linear-gradient(135deg, rgba(255, 236, 210, 0.3), rgba(252, 182, 159, 0.3));
}

.badge-icon {
  font-size: 28px;
  margin-bottom: 4px;
}

.badge-name {
  font-size: 12px;
  color: var(--text-secondary);
}
</style>
