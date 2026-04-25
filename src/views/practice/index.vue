<template>
  <div class="practice-page min-h-screen">
    <div class="practice-header p-4 flex-between bg-white shadow-sm">
      <el-button type="text" @click="goBack">
        <span class="text-xl">←</span>
      </el-button>
      <div class="flex-center">
        <span class="font-bold mr-2">{{ currentIndex + 1 }}</span>
        <span class="text-secondary">/ {{ questions.length }}</span>
      </div>
      <div class="timer" v-if="showTimer">
        <span :class="{ danger: timeLeft < 10 }">
          {{ timeLeft }}s
        </span>
      </div>
    </div>

    <div class="practice-progress px-4 py-2">
      <el-progress 
        :percentage="progressPercentage" 
        :show-text="false"
        :stroke-width="8"
      />
    </div>

    <div class="practice-content p-4" v-if="!isFinished && currentQuestion">
      <div class="question-type-badge mb-4">
        <el-tag :type="getQuestionType(currentQuestion.type).type" size="large">
          {{ getQuestionType(currentQuestion.type).name }}
        </el-tag>
      </div>

      <div class="question-card">
        <div class="question-explanation mb-4">
          {{ currentQuestion.explanation }}
        </div>

        <div class="question-word mb-6" v-if="currentQuestion.type !== 'spelling' && currentQuestion.type !== 'dictation'">
          <div class="word">{{ currentQuestion.word.word }}</div>
          <div class="phonetic text-secondary">{{ currentQuestion.word.phonetic }}</div>
        </div>

        <div class="question-word mb-6" v-else>
          <div class="audio-btn-large" @click="playAudio">
            🔊
          </div>
          <div class="hint text-secondary mt-2">点击播放发音</div>
        </div>

        <div class="options-container" v-if="currentQuestion.type === 'choice'">
          <div
            v-for="(option, index) in currentQuestion.options"
            :key="index"
            class="option-item"
            :class="{
              selected: selectedAnswer === option,
              correct: showResult && option === currentQuestion.correctAnswer,
              wrong: showResult && selectedAnswer === option && option !== currentQuestion.correctAnswer
            }"
            @click="selectOption(option)"
          >
            <span class="option-index">{{ String.fromCharCode(65 + index) }}</span>
            <span class="option-text">{{ option }}</span>
          </div>
        </div>

        <div class="input-container" v-else>
          <el-input
            v-model="inputAnswer"
            placeholder="请输入单词"
            size="large"
            class="practice-input"
            @keyup.enter="submitInput"
            :disabled="showResult"
          />
        </div>

        <div class="result-feedback" v-if="showResult">
          <div class="feedback-icon" :class="{ correct: isCorrect, wrong: !isCorrect }">
            {{ isCorrect ? '✓' : '✗' }}
          </div>
          <div class="feedback-text" :class="{ correct: isCorrect, wrong: !isCorrect }">
            {{ isCorrect ? '回答正确！' : '回答错误' }}
          </div>
          <div class="correct-answer text-secondary mt-2" v-if="!isCorrect">
            正确答案: <span class="text-success font-bold">{{ currentQuestion.correctAnswer }}</span>
          </div>
        </div>

        <div class="example-section mt-6" v-if="showResult && currentQuestion.word.example">
          <div class="example-title text-secondary mb-2">例句:</div>
          <div class="example-text">"{{ currentQuestion.word.example }}"</div>
          <div class="example-translation text-secondary mt-1">
            {{ currentQuestion.word.exampleTranslation }}
          </div>
        </div>
      </div>

      <div class="action-buttons mt-6">
        <el-button 
          v-if="!showResult"
          type="primary" 
          size="large"
          class="submit-btn"
          @click="submitAnswer"
        >
          提交
        </el-button>
        <el-button 
          v-else
          type="primary" 
          size="large"
          class="submit-btn"
          @click="nextQuestion"
        >
          {{ currentIndex < questions.length - 1 ? '下一题' : '查看结果' }}
        </el-button>
      </div>
    </div>

    <div class="completion-screen" v-else-if="isFinished">
      <div class="completion-icon">
        <span v-if="accuracy >= 80">🎉</span>
        <span v-else-if="accuracy >= 60">😊</span>
        <span v-else>💪</span>
      </div>
      <h2 class="completion-title">
        {{ accuracy >= 80 ? '太棒了！' : accuracy >= 60 ? '还不错！' : '继续努力！' }}
      </h2>
      
      <div class="score-display mb-6">
        <div class="score-value">{{ score }}/{{ questions.length }}</div>
        <div class="accuracy-text">正确率: {{ accuracy.toFixed(1) }}%</div>
      </div>

      <div class="completion-stats">
        <div class="stat-item">
          <div class="stat-value text-danger">{{ wrongCount }}</div>
          <div class="stat-label">错误</div>
        </div>
        <div class="stat-item">
          <div class="stat-value text-success">{{ correctCount }}</div>
          <div class="stat-label">正确</div>
        </div>
        <div class="stat-item">
          <div class="stat-value text-primary">+{{ totalExp }}</div>
          <div class="stat-label">经验值</div>
        </div>
      </div>

      <div class="wrong-words-section" v-if="wrongWords.length > 0">
        <div class="section-title mb-3">错题回顾</div>
        <div class="wrong-words-list">
          <div v-for="word in wrongWords" :key="word.id" class="wrong-word-item">
            <span class="word">{{ word.word }}</span>
            <span class="meaning text-secondary">{{ word.meaning }}</span>
          </div>
        </div>
      </div>

      <div class="completion-actions mt-6">
        <el-button type="primary" size="large" @click="retryPractice">
          再来一次
        </el-button>
        <el-button size="large" @click="goBack">
          返回首页
        </el-button>
      </div>
    </div>

    <div class="select-mode-screen" v-else>
      <h2 class="mode-title">选择练习模式</h2>
      
      <div class="mode-grid">
        <div class="mode-item game-card" @click="selectMode('choice')">
          <div class="mode-icon">📋</div>
          <div class="mode-title">选择题</div>
          <div class="mode-desc">选择正确的释义</div>
        </div>
        <div class="mode-item game-card" @click="selectMode('spelling')">
          <div class="mode-icon">✍️</div>
          <div class="mode-title">拼写题</div>
          <div class="mode-desc">根据释义拼写单词</div>
        </div>
        <div class="mode-item game-card" @click="selectMode('dictation')">
          <div class="mode-icon">🎧</div>
          <div class="mode-title">听写题</div>
          <div class="mode-desc">听发音拼写单词</div>
        </div>
        <div class="mode-item game-card" @click="selectMode('mixed')">
          <div class="mode-icon">🎲</div>
          <div class="mode-title">混合模式</div>
          <div class="mode-desc">随机各类题型</div>
        </div>
      </div>

      <div class="question-count-selector mt-6">
        <div class="selector-label text-secondary mb-2">题目数量</div>
        <div class="count-options flex-center gap-3">
          <div 
            v-for="count in [5, 10, 15, 20]" 
            :key="count"
            class="count-option"
            :class="{ selected: selectedCount === count }"
            @click="selectedCount = count"
          >
            {{ count }}题
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useWordsStore } from '@/stores/words'
import { useUserStore } from '@/stores/user'
import { useStatsStore } from '@/stores/stats'
import { useWrongBookStore } from '@/stores/wrongBook'
import { generateQuestionSet } from '@/utils/questionGenerator'
import { getExpForAction } from '@/utils/level'
import { speakWord } from '@/utils/speech'
import type { Question, QuestionType, Word } from '@/types'

const router = useRouter()
const wordsStore = useWordsStore()
const userStore = useUserStore()
const statsStore = useStatsStore()
const wrongBookStore = useWrongBookStore()

const showTimer = ref(true)
const timeLeft = ref(30)
let timerInterval: number | null = null

const questions = ref<Question[]>([])
const currentIndex = ref(0)
const selectedAnswer = ref('')
const inputAnswer = ref('')
const showResult = ref(false)
const isCorrect = ref(false)
const isFinished = ref(false)
const selectedMode = ref<'choice' | 'spelling' | 'dictation' | 'mixed' | null>(null)
const selectedCount = ref(10)

const currentQuestion = computed(() => questions.value[currentIndex.value])

const progressPercentage = computed(() => {
  if (questions.value.length === 0) return 0
  return ((currentIndex.value + (showResult.value ? 1 : 0)) / questions.value.length) * 100
})

const score = computed(() => {
  let correct = 0
  questions.value.forEach((q, index) => {
    if (index < currentIndex.value || (index === currentIndex.value && showResult.value)) {
      const answer = selectedAnswer.value || inputAnswer.value
      if (answer.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()) {
        correct++
      }
    }
  })
  return correct
})

const correctCount = computed(() => score.value)
const wrongCount = computed(() => questions.value.length - score.value)

const accuracy = computed(() => {
  if (questions.value.length === 0) return 0
  return (score.value / questions.value.length) * 100
})

const totalExp = computed(() => {
  return score.value * getExpForAction('practice_choice')
})

const wrongWords = computed(() => {
  const wrong: Word[] = []
  questions.value.forEach((q, index) => {
    if (index < currentIndex.value || (index === currentIndex.value && showResult.value)) {
      const answer = selectedAnswer.value || inputAnswer.value
      if (answer.toLowerCase().trim() !== q.correctAnswer.toLowerCase().trim()) {
        wrong.push(q.word)
      }
    }
  })
  return wrong
})

onMounted(() => {
  wordsStore.initFromStorage()
  userStore.initFromStorage()
  statsStore.initFromStorage()
  wrongBookStore.initFromStorage()
})

onBeforeUnmount(() => {
  if (timerInterval) {
    clearInterval(timerInterval)
  }
})

function goBack() {
  router.push('/home')
}

function getQuestionType(type: QuestionType) {
  const types = {
    spelling: { name: '拼写题', type: 'primary' },
    dictation: { name: '听写题', type: 'warning' },
    choice: { name: '选择题', type: 'success' },
    matching: { name: '配对题', type: 'info' }
  }
  return types[type]
}

function playAudio() {
  if (currentQuestion.value) {
    speakWord(currentQuestion.value.word.word)
  }
}

function selectOption(option: string) {
  if (showResult.value) return
  selectedAnswer.value = option
}

function submitInput() {
  if (showResult.value) return
  submitAnswer()
}

function submitAnswer() {
  const answer = selectedAnswer.value || inputAnswer.value
  if (!answer.trim()) {
    ElMessage.warning('请输入答案')
    return
  }

  isCorrect.value = answer.toLowerCase().trim() === currentQuestion.value!.correctAnswer.toLowerCase().trim()
  showResult.value = true

  if (timerInterval) {
    clearInterval(timerInterval)
  }

  const exp = isCorrect.value ? getExpForAction('practice_choice') : 0
  if (exp > 0) {
    userStore.addExp(exp)
  }

  if (!isCorrect.value) {
    wrongBookStore.addWrongWord({
      ...currentQuestion.value!.word,
      wrongCount: 1,
      lastWrongTime: Date.now(),
      correctInRow: 0
    })
  } else {
    wrongBookStore.recordCorrect(currentQuestion.value!.word.id)
  }

  statsStore.recordDailyStudy(0, 0, exp, isCorrect.value)
  wordsStore.updateWordProgress(currentQuestion.value!.word.id, isCorrect.value)
}

function nextQuestion() {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++
    selectedAnswer.value = ''
    inputAnswer.value = ''
    showResult.value = false
    isCorrect.value = false
    timeLeft.value = 30
    startTimer()
  } else {
    finishPractice()
  }
}

function finishPractice() {
  isFinished.value = true
  if (timerInterval) {
    clearInterval(timerInterval)
  }
  
  userStore.updateStreak()
  
  ElMessage.success({
    message: `完成练习！正确率: ${accuracy.value.toFixed(1)}%`,
    duration: 2000
  })
}

function selectMode(mode: 'choice' | 'spelling' | 'dictation' | 'mixed') {
  const availableWords = wordsStore.learningWords.length > 0 
    ? wordsStore.learningWords 
    : wordsStore.allWords

  if (availableWords.length === 0) {
    ElMessage.warning('没有可用的单词，请先学习一些单词')
    return
  }

  let types: QuestionType[]
  switch (mode) {
    case 'choice':
      types = ['choice']
      break
    case 'spelling':
      types = ['spelling']
      break
    case 'dictation':
      types = ['dictation']
      break
    case 'mixed':
    default:
      types = ['choice', 'spelling', 'dictation']
  }

  questions.value = generateQuestionSet(
    availableWords.map(w => ({
      id: w.id,
      word: w.word,
      phonetic: w.phonetic,
      meaning: w.meaning,
      example: w.example,
      exampleTranslation: w.exampleTranslation,
      level: w.level
    })),
    selectedCount.value,
    types
  )

  if (questions.value.length === 0) {
    ElMessage.warning('无法生成题目')
    return
  }

  selectedMode.value = mode
  currentIndex.value = 0
  selectedAnswer.value = ''
  inputAnswer.value = ''
  showResult.value = false
  isCorrect.value = false
  isFinished.value = false
  timeLeft.value = 30
  startTimer()
}

function startTimer() {
  if (timerInterval) {
    clearInterval(timerInterval)
  }
  
  timerInterval = window.setInterval(() => {
    timeLeft.value--
    if (timeLeft.value <= 0) {
      clearInterval(timerInterval!)
      if (!showResult.value) {
        isCorrect.value = false
        showResult.value = true
      }
    }
  }, 1000)
}

function retryPractice() {
  selectedMode.value = null
  isFinished.value = false
  questions.value = []
  if (timerInterval) {
    clearInterval(timerInterval)
  }
}
</script>

<style scoped>
.practice-page {
  background: linear-gradient(180deg, #f5f7fa 0%, #fff5e6 100%);
}

.practice-header {
  position: sticky;
  top: 0;
  z-index: 10;
}

.timer {
  font-size: 18px;
  font-weight: bold;
}

.timer .danger {
  color: var(--danger-color);
  animation: pulse 1s infinite;
}

.practice-content {
  max-width: 500px;
  margin: 0 auto;
}

.question-type-badge {
  text-align: center;
}

.question-card {
  padding: 24px;
}

.question-explanation {
  text-align: center;
  font-size: 16px;
  color: var(--text-secondary);
}

.question-word {
  text-align: center;
}

.question-word .word {
  font-size: 36px;
  font-weight: bold;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.question-word .phonetic {
  font-size: 16px;
}

.audio-btn-large {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409eff, #667eea);
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto;
  cursor: pointer;
  font-size: 32px;
  transition: all 0.3s ease;
}

.audio-btn-large:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.4);
}

.hint {
  font-size: 14px;
}

.option-item {
  display: flex;
  align-items: center;
  padding: 14px 20px;
  border: 2px solid var(--border-color);
  border-radius: 12px;
  margin-bottom: 12px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.option-item:hover {
  border-color: var(--primary-color);
  background: rgba(64, 158, 255, 0.05);
}

.option-item.selected {
  border-color: var(--primary-color);
  background: rgba(64, 158, 255, 0.1);
}

.option-item.correct {
  border-color: var(--success-color);
  background: rgba(103, 194, 58, 0.1);
}

.option-item.wrong {
  border-color: var(--danger-color);
  background: rgba(245, 108, 108, 0.1);
}

.option-index {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #f0f0f0;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 12px;
  font-weight: bold;
  color: var(--text-secondary);
}

.option-text {
  flex: 1;
  font-size: 15px;
  color: var(--text-primary);
}

.input-container {
  margin-top: 24px;
}

.practice-input {
  :deep(.el-input__inner) {
    font-size: 18px;
    padding: 16px 20px;
    height: 56px;
  }
}

.result-feedback {
  text-align: center;
  margin-top: 24px;
  padding: 16px;
  border-radius: 12px;
}

.feedback-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  margin: 0 auto 12px;
  font-size: 24px;
  font-weight: bold;
}

.feedback-icon.correct {
  background: rgba(103, 194, 58, 0.1);
  color: var(--success-color);
}

.feedback-icon.wrong {
  background: rgba(245, 108, 108, 0.1);
  color: var(--danger-color);
}

.feedback-text {
  font-size: 18px;
  font-weight: bold;
}

.feedback-text.correct {
  color: var(--success-color);
}

.feedback-text.wrong {
  color: var(--danger-color);
}

.example-section {
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.example-title {
  font-size: 14px;
}

.example-text {
  font-style: italic;
  color: var(--text-regular);
}

.example-translation {
  font-size: 13px;
}

.action-buttons {
  text-align: center;
}

.submit-btn {
  width: 200px;
  height: 52px;
  border-radius: 26px;
  font-size: 16px;
  font-weight: bold;
}

.select-mode-screen {
  padding: 40px 20px;
  max-width: 500px;
  margin: 0 auto;
}

.mode-title {
  text-align: center;
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 32px;
  color: var(--text-primary);
}

.mode-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.mode-item {
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.mode-item:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.mode-icon {
  font-size: 40px;
  margin-bottom: 12px;
}

.mode-title {
  font-size: 16px;
  font-weight: bold;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.mode-desc {
  font-size: 12px;
  color: var(--text-secondary);
}

.question-count-selector {
  text-align: center;
}

.selector-label {
  font-size: 14px;
}

.count-options {
  justify-content: center;
}

.count-option {
  padding: 12px 24px;
  border: 2px solid var(--border-color);
  border-radius: 25px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: bold;
}

.count-option:hover {
  border-color: var(--primary-color);
}

.count-option.selected {
  background: var(--primary-color);
  border-color: var(--primary-color);
  color: white;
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
  margin-bottom: 12px;
}

.score-display {
  text-align: center;
  margin-bottom: 24px;
}

.score-value {
  font-size: 48px;
  font-weight: bold;
  color: var(--text-primary);
}

.accuracy-text {
  font-size: 16px;
  color: var(--text-secondary);
}

.completion-stats {
  display: flex;
  gap: 24px;
  margin-bottom: 32px;
}

.stat-item {
  text-align: center;
  padding: 16px 24px;
  background: var(--white);
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 12px;
  color: var(--text-secondary);
}

.wrong-words-section {
  width: 100%;
  max-width: 400px;
}

.section-title {
  font-size: 16px;
  font-weight: bold;
  color: var(--text-primary);
}

.wrong-words-list {
  background: var(--white);
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.wrong-word-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.wrong-word-item:last-child {
  border-bottom: none;
}

.wrong-word-item .word {
  font-weight: bold;
  color: var(--danger-color);
}

.completion-actions {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 300px;
}
</style>
