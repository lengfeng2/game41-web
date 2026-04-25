<template>
  <div class="learn-page min-h-screen">
    <div class="learn-header p-4 flex-between bg-white shadow-sm">
      <el-button type="text" @click="goBack">
        <span class="text-xl">←</span>
      </el-button>
      <div class="flex-center">
        <span class="font-bold mr-2">{{ currentIndex + 1 }}</span>
        <span class="text-secondary">/ {{ learningWords.length }}</span>
      </div>
      <div class="exp-display">
        <span class="text-primary">+{{ currentExp }}</span>
      </div>
    </div>

    <div class="learn-progress px-4 py-2">
      <el-progress 
        :percentage="progressPercentage" 
        :show-text="false"
        :stroke-width="8"
      />
    </div>

    <div class="learn-content p-4" v-if="currentWord">
      <div class="word-card-container">
        <div class="word-card" @click="showMeaning = !showMeaning">
          <div class="word-section">
            <div class="word">{{ currentWord.word }}</div>
            <div class="phonetic">{{ currentWord.phonetic }}</div>
            <div class="audio-btn" @click.stop="playAudio">
              🔊
            </div>
          </div>
          
          <div class="meaning-section" :class="{ visible: showMeaning }">
            <div class="meaning">{{ currentWord.meaning }}</div>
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

      <div class="action-buttons mt-6">
        <el-button 
          type="danger" 
          size="large"
          class="action-btn"
          @click="handleAnswer(false)"
        >
          不认识
        </el-button>
        <el-button 
          type="success" 
          size="large"
          class="action-btn"
          @click="handleAnswer(true)"
        >
          认识
        </el-button>
      </div>
    </div>

    <div class="completion-screen" v-else-if="isCompleted">
      <div class="completion-icon">🎉</div>
      <h2 class="completion-title">学习完成！</h2>
      <div class="completion-stats">
        <div class="stat-item">
          <div class="stat-value">{{ stats.learned }}</div>
          <div class="stat-label">学习单词</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.correct }}</div>
          <div class="stat-label">认识</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ stats.wrong }}</div>
          <div class="stat-label">不认识</div>
        </div>
        <div class="stat-item">
          <div class="stat-value text-primary">+{{ stats.exp }}</div>
          <div class="stat-label">经验值</div>
        </div>
      </div>
      <div class="completion-actions">
        <el-button type="primary" size="large" @click="continueLearning">
          继续学习
        </el-button>
        <el-button size="large" @click="goBack">
          返回首页
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useWordsStore } from '@/stores/words'
import { useUserStore } from '@/stores/user'
import { useStatsStore } from '@/stores/stats'
import { useWrongBookStore } from '@/stores/wrongBook'
import { getExpForAction } from '@/utils/level'
import { speakWord } from '@/utils/speech'
import type { Word } from '@/types'

const router = useRouter()
const wordsStore = useWordsStore()
const userStore = useUserStore()
const statsStore = useStatsStore()
const wrongBookStore = useWrongBookStore()

const currentIndex = ref(0)
const showMeaning = ref(false)
const currentExp = ref(0)
const isCompleted = ref(false)
const learningWords = ref<Word[]>([])

const stats = ref({
  learned: 0,
  correct: 0,
  wrong: 0,
  exp: 0
})

const currentWord = computed(() => learningWords.value[currentIndex.value])

const progressPercentage = computed(() => {
  if (learningWords.value.length === 0) return 0
  return (currentIndex.value / learningWords.value.length) * 100
})

onMounted(() => {
  wordsStore.initFromStorage()
  userStore.initFromStorage()
  statsStore.initFromStorage()
  wrongBookStore.initFromStorage()
  
  const newWords = wordsStore.getDailyNewWords(userStore.user.dailyGoal)
  if (newWords.length === 0) {
    ElMessage.info('今天没有新单词可以学习了')
    router.push('/home')
    return
  }
  learningWords.value = newWords
})

function goBack() {
  router.push('/home')
}

function playAudio() {
  if (currentWord.value) {
    speakWord(currentWord.value.word)
  }
}

function handleAnswer(correct: boolean) {
  if (!currentWord.value) return
  
  wordsStore.updateWordProgress(currentWord.value.id, correct)
  
  const exp = getExpForAction('learn_new')
  currentExp.value = exp
  userStore.addExp(exp)
  
  stats.value.learned++
  stats.value.exp += exp
  
  if (correct) {
    stats.value.correct++
    ElMessage.success({
      message: '太棒了！',
      duration: 1000
    })
  } else {
    stats.value.wrong++
    wrongBookStore.addWrongWord({
      ...currentWord.value,
      wrongCount: 1,
      lastWrongTime: Date.now(),
      correctInRow: 0
    })
    ElMessage.warning({
      message: '已加入错词本',
      duration: 1000
    })
  }
  
  statsStore.recordDailyStudy(1, 0, exp, correct)
  userStore.updateStreak()
  
  nextWord()
}

function nextWord() {
  showMeaning.value = false
  currentExp.value = 0
  
  if (currentIndex.value < learningWords.value.length - 1) {
    currentIndex.value++
  } else {
    isCompleted.value = true
    ElMessage.success('恭喜完成今日学习！')
  }
}

function continueLearning() {
  const remaining = userStore.user.dailyGoal - stats.value.learned
  if (remaining > 0) {
    const newWords = wordsStore.getDailyNewWords(remaining)
    if (newWords.length > 0) {
      learningWords.value = [...learningWords.value, ...newWords]
      isCompleted.value = false
      nextWord()
      return
    }
  }
  ElMessage.info('今天没有更多新单词了')
}
</script>

<style scoped>
.learn-page {
  background: linear-gradient(180deg, #f5f7fa 0%, #e8f4fd 100%);
}

.learn-header {
  position: sticky;
  top: 0;
  z-index: 10;
}

.exp-display {
  font-weight: bold;
}

.learn-content {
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
}

.word-section {
  text-align: center;
  margin-bottom: 40px;
}

.word {
  font-size: 42px;
  font-weight: bold;
  color: var(--text-primary);
  margin-bottom: 16px;
}

.phonetic {
  font-size: 18px;
  color: var(--text-secondary);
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

.meaning {
  font-size: 22px;
  color: var(--text-primary);
  line-height: 1.6;
}

.example {
  margin-top: 24px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.example-text {
  font-style: italic;
  color: var(--text-regular);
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
  color: var(--text-secondary);
  font-size: 14px;
}

.action-buttons {
  display: flex;
  gap: 16px;
  justify-content: center;
}

.action-btn {
  width: 140px;
  height: 56px;
  border-radius: 28px;
  font-size: 18px;
  font-weight: bold;
}

.completion-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80vh;
  padding: 40px 20px;
}

.completion-icon {
  font-size: 80px;
  margin-bottom: 24px;
}

.completion-title {
  font-size: 28px;
  font-weight: bold;
  color: var(--text-primary);
  margin-bottom: 32px;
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
  background: var(--white);
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary);
}

.completion-actions {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 300px;
}
</style>
