<template>
  <div class="review-page min-h-screen">
    <div class="review-header p-4 flex-between bg-white shadow-sm">
      <el-button type="text" @click="goBack">
        <span class="text-xl">←</span>
      </el-button>
      <div class="flex-center">
        <span class="font-bold mr-2">{{ currentIndex + 1 }}</span>
        <span class="text-secondary">/ {{ wordsToReview.length }}</span>
      </div>
      <div class="exp-display">
        <span class="text-primary">+{{ currentExp }}</span>
      </div>
    </div>

    <div class="review-progress px-4 py-2">
      <el-progress 
        :percentage="progressPercentage" 
        :show-text="false"
        :stroke-width="8"
      />
    </div>

    <template v-if="isCompleted">
      <div class="completion-screen">
        <div class="completion-icon">🎉</div>
        <h2 class="completion-title">复习完成！</h2>
        <div class="completion-stats">
          <div class="stat-item">
            <div class="stat-value">{{ stats.reviewed }}</div>
            <div class="stat-label">复习单词</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ stats.mastered }}</div>
            <div class="stat-label">已掌握</div>
          </div>
          <div class="stat-item">
            <div class="stat-value">{{ stats.forgot }}</div>
            <div class="stat-label">忘记</div>
          </div>
          <div class="stat-item">
            <div class="stat-value text-primary">+{{ stats.exp }}</div>
            <div class="stat-label">经验值</div>
          </div>
        </div>
        <div class="completion-actions">
          <el-button type="primary" size="large" @click="continueReview">
            继续复习
          </el-button>
          <el-button size="large" @click="goBack">
            返回首页
          </el-button>
        </div>
      </div>
    </template>

    <template v-else-if="currentWord">
      <div class="review-content p-4">
        <div class="word-card-container">
          <div class="word-card" @click="showMeaning = !showMeaning">
            <div class="word-section">
              <div class="word" v-if="!showMeaning">{{ currentWord.word }}</div>
              <div class="meaning" v-else>{{ currentWord.meaning }}</div>
              <div class="phonetic" v-if="!showMeaning">{{ currentWord.phonetic }}</div>
              <div class="audio-btn" v-if="!showMeaning" @click.stop="playAudio">
                🔊
              </div>
            </div>
            
            <div class="meaning-section" :class="{ visible: showMeaning }">
              <div class="meaning" v-if="!showMeaning">{{ currentWord.meaning }}</div>
              <div class="word" v-else>{{ currentWord.word }}</div>
              <div class="phonetic" v-else>{{ currentWord.phonetic }}</div>
              <div class="example mt-4" v-if="currentWord.example">
                <div class="example-text">"{{ currentWord.example }}"</div>
                <div class="example-translation text-secondary mt-2">
                  {{ currentWord.exampleTranslation }}
                </div>
              </div>
            </div>
            
            <div class="hint" v-if="!showMeaning">
              点击卡片查看释义
            </div>
          </div>
        </div>

        <div class="ebbinghaus-info mt-4 text-center">
          <span class="text-secondary">艾宾浩斯等级: </span>
          <span class="text-primary font-bold">{{ currentWord.ebbinghausLevel + 1 }}</span>
          <span class="text-secondary"> / {{ EBBINGHAUS_INTERVALS.length }}</span>
        </div>

        <div class="action-buttons mt-6">
          <el-button 
            type="danger" 
            size="large"
            class="action-btn"
            @click="handleAnswer(false)"
          >
            忘记了
          </el-button>
          <el-button 
            type="warning" 
            size="large"
            class="action-btn"
            @click="handleAnswer(true, false)"
          >
            有点印象
          </el-button>
          <el-button 
            type="success" 
            size="large"
            class="action-btn"
            @click="handleAnswer(true, true)"
          >
            完全掌握
          </el-button>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="completion-screen">
        <div class="completion-icon">📚</div>
        <h2 class="completion-title">今日没有需要复习的单词</h2>
        <p class="completion-desc text-secondary mb-6">
          继续学习新单词或练习已学单词吧！
        </p>
        <div class="completion-actions">
          <el-button type="primary" size="large" @click="goToLearn">
            学习新单词
          </el-button>
          <el-button size="large" @click="goToPractice">
            练习模式
          </el-button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useWordsStore } from '@/stores/words'
import { useUserStore } from '@/stores/user'
import { useStatsStore } from '@/stores/stats'
import { useWrongBookStore } from '@/stores/wrongBook'
import { getExpForAction } from '@/utils/level'
import { EBBINGHAUS_INTERVALS } from '@/utils/ebbinghaus'
import { speakWord } from '@/utils/speech'

const router = useRouter()
const wordsStore = useWordsStore()
const userStore = useUserStore()
const statsStore = useStatsStore()
const wrongBookStore = useWrongBookStore()

const currentIndex = ref(0)
const showMeaning = ref(false)
const currentExp = ref(0)
const isCompleted = ref(false)

const stats = ref({
  reviewed: 0,
  mastered: 0,
  forgot: 0,
  exp: 0
})

const wordsToReview = computed(() => wordsStore.wordsToReview)
const currentWord = computed(() => wordsToReview.value[currentIndex.value])

const progressPercentage = computed(() => {
  if (wordsToReview.value.length === 0) return 0
  return (currentIndex.value / wordsToReview.value.length) * 100
})

onMounted(() => {
  wordsStore.initFromStorage()
  userStore.initFromStorage()
  statsStore.initFromStorage()
  wrongBookStore.initFromStorage()
})

function goBack() {
  router.push('/home')
}

function playAudio() {
  if (currentWord.value) {
    speakWord(currentWord.value.word)
  }
}

function goToLearn() {
  router.push('/learn')
}

function goToPractice() {
  router.push('/practice')
}

function handleAnswer(correct: boolean, fullyMastered: boolean = false) {
  if (!currentWord.value) return
  
  const isCorrect = fullyMastered ? true : correct
  wordsStore.updateWordProgress(currentWord.value.id, isCorrect)
  
  const exp = getExpForAction('review_correct') * (fullyMastered ? 2 : (correct ? 1 : 0))
  currentExp.value = exp
  if (exp > 0) {
    userStore.addExp(exp)
  }
  
  stats.value.reviewed++
  stats.value.exp += exp
  
  if (fullyMastered) {
    stats.value.mastered++
    ElMessage.success({
      message: '太棒了！完全掌握！',
      duration: 1000
    })
    wrongBookStore.recordCorrect(currentWord.value.id)
  } else if (correct) {
    ElMessage.success({
      message: '不错！继续保持',
      duration: 1000
    })
    wrongBookStore.recordCorrect(currentWord.value.id)
  } else {
    stats.value.forgot++
    wrongBookStore.addWrongWord({
      ...currentWord.value,
      wrongCount: 1,
      lastWrongTime: Date.now(),
      correctInRow: 0
    })
    ElMessage.warning({
      message: '已加入错词本复习',
      duration: 1000
    })
  }
  
  statsStore.recordDailyStudy(0, 1, exp, isCorrect)
  userStore.updateStreak()
  
  nextWord()
}

function nextWord() {
  showMeaning.value = false
  currentExp.value = 0
  
  if (currentIndex.value < wordsToReview.value.length - 1) {
    currentIndex.value++
  } else {
    isCompleted.value = true
    ElMessage.success('复习完成！')
  }
}

function continueReview() {
  if (wordsToReview.value.length > 0) {
    isCompleted.value = false
    currentIndex.value = 0
    showMeaning.value = false
  } else {
    ElMessage.info('没有需要复习的单词了')
  }
}
</script>

<style scoped>
.review-page {
  background: linear-gradient(180deg, #f5f7fa 0%, #e8f8e8 100%);
}

.review-header {
  position: sticky;
  top: 0;
  z-index: 10;
}

.exp-display {
  font-weight: bold;
}

.review-content {
  max-width: 500px;
  margin: 0 auto;
}

.word-card-container {
  perspective: 1000px;
}

.word-card {
  position: relative;
  min-height: 320px;
  cursor: pointer;
  background: white;
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.word-section {
  text-align: center;
  margin-bottom: 40px;
}

.word {
  font-size: 42px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 16px;
}

.meaning {
  font-size: 26px;
  color: #303133;
  line-height: 1.6;
  margin-bottom: 16px;
}

.phonetic {
  font-size: 18px;
  color: #909399;
  margin-bottom: 20px;
}

.audio-btn {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409eff, #667eea);
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto;
  cursor: pointer;
  font-size: 20px;
  transition: all 0.3s ease;
}

.audio-btn:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 15px rgba(64, 158, 255, 0.4);
}

.meaning-section {
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.3s ease;
  text-align: center;
}

.meaning-section.visible {
  opacity: 1;
  transform: translateY(0);
}

.example {
  margin-top: 24px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.example-text {
  font-style: italic;
  color: #606266;
  font-size: 14px;
}

.example-translation {
  font-size: 13px;
}

.hint {
  position: absolute;
  bottom: 24px;
  left: 0;
  right: 0;
  text-align: center;
  color: #909399;
  font-size: 14px;
}

.ebbinghaus-info {
  padding: 12px;
  background: rgba(64, 158, 255, 0.1);
  border-radius: 8px;
}

.action-buttons {
  display: flex;
  gap: 12px;
  justify-content: center;
}

.action-btn {
  width: 100px;
  height: 56px;
  border-radius: 28px;
  font-size: 14px;
  font-weight: bold;
}

.completion-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 70vh;
  padding: 40px 20px;
}

.completion-icon {
  font-size: 80px;
  margin-bottom: 24px;
}

.completion-title {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 12px;
}

.completion-desc {
  font-size: 16px;
}

.completion-stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 40px;
  max-width: 300px;
}

.stat-item {
  text-align: center;
  padding: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #303133;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: #909399;
}

.completion-actions {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 300px;
}
</style>
