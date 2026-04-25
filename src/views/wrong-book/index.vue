<template>
  <div class="wrong-book-page main-content">
    <header class="header">
      <div class="header-left">
        <h2 class="title">错词本</h2>
      </div>
      <div class="header-right">
        <el-button type="primary" size="small" @click="startReview" v-if="wrongBookStore.wordsNeedReview.length > 0">
          开始复习
        </el-button>
        <el-button type="danger" size="small" link @click="clearAll">
          清空
        </el-button>
      </div>
    </header>

    <div class="wrong-book-content p-4">
      <div class="stats-cards mb-4">
        <div class="stats-row">
          <div class="stats-card flex-1">
            <div class="value text-danger">{{ wrongBookStore.totalWrongWords }}</div>
            <div class="label">总错词数</div>
          </div>
          <div class="stats-card flex-1">
            <div class="value text-warning">{{ wrongBookStore.wordsNeedReview.length }}</div>
            <div class="label">待复习</div>
          </div>
          <div class="stats-card flex-1">
            <div class="value text-success">{{ wrongBookStore.reviewProgress.toFixed(1) }}%</div>
            <div class="label">复习进度</div>
          </div>
        </div>
      </div>

      <el-tabs v-model="activeTab" class="mb-4">
        <el-tab-pane label="待复习" name="needReview">
          <div class="word-list" v-if="wrongBookStore.wordsNeedReview.length > 0">
            <div 
              v-for="word in wrongBookStore.wordsNeedReview" 
              :key="word.id"
              class="word-item game-card mb-3"
              @click="toggleWord(word.id)"
            >
              <div class="word-header flex-between">
                <div class="word-info">
                  <span class="word">{{ word.word }}</span>
                  <span class="phonetic text-secondary ml-2">{{ word.phonetic }}</span>
                </div>
                <div class="word-status">
                  <el-tag :type="word.correctInRow >= 2 ? 'success' : word.correctInRow >= 1 ? 'warning' : 'danger'" size="small">
                    连续正确 {{ word.correctInRow }}/3
                  </el-tag>
                </div>
              </div>
              <div class="word-detail mt-3" :class="{ visible: expandedWords.includes(word.id) }">
                <div class="meaning mb-2">
                  <span class="text-secondary">释义: </span>
                  <span>{{ word.meaning }}</span>
                </div>
                <div class="example mb-2" v-if="word.example">
                  <span class="text-secondary">例句: </span>
                  <span>"{{ word.example }}"</span>
                </div>
                <div class="stats flex-between mt-3 pt-2" style="border-top: 1px solid #f0f0f0;">
                  <span class="text-secondary">错误次数: <span class="text-danger">{{ word.wrongCount }}</span></span>
                  <span class="text-secondary">最后错误: <span>{{ formatTime(word.lastWrongTime) }}</span></span>
                </div>
                <div class="action-buttons mt-3 text-right">
                  <el-button size="small" type="danger" @click.stop="removeWord(word.id)">
                    移除
                  </el-button>
                </div>
              </div>
            </div>
          </div>
          <div class="empty-state" v-else>
            <div class="empty-icon">🎉</div>
            <div class="empty-text">没有需要复习的单词</div>
            <div class="empty-desc text-secondary">继续学习，保持好成绩！</div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="已掌握" name="mastered">
          <div class="word-list" v-if="masteredWords.length > 0">
            <div 
              v-for="word in masteredWords" 
              :key="word.id"
              class="word-item game-card mb-3"
              @click="toggleWord(word.id)"
            >
              <div class="word-header flex-between">
                <div class="word-info">
                  <span class="word">{{ word.word }}</span>
                  <span class="phonetic text-secondary ml-2">{{ word.phonetic }}</span>
                </div>
                <div class="word-status">
                  <el-tag type="success" size="small">
                    已掌握 ✓
                  </el-tag>
                </div>
              </div>
              <div class="word-detail mt-3" :class="{ visible: expandedWords.includes(word.id) }">
                <div class="meaning mb-2">
                  <span class="text-secondary">释义: </span>
                  <span>{{ word.meaning }}</span>
                </div>
                <div class="action-buttons mt-3 text-right">
                  <el-button size="small" type="danger" @click.stop="removeWord(word.id)">
                    移除
                  </el-button>
                </div>
              </div>
            </div>
          </div>
          <div class="empty-state" v-else>
            <div class="empty-icon">📖</div>
            <div class="empty-text">还没有掌握的单词</div>
            <div class="empty-desc text-secondary">复习错词本，掌握更多单词</div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useWrongBookStore } from '@/stores/wrongBook'
import dayjs from 'dayjs'
import type { WrongWord } from '@/types'

const router = useRouter()
const wrongBookStore = useWrongBookStore()

const activeTab = ref('needReview')
const expandedWords = ref<number[]>([])

const masteredWords = computed(() => {
  return wrongBookStore.wrongWords.filter(w => w.correctInRow >= 3)
})

onMounted(() => {
  wrongBookStore.initFromStorage()
})

function toggleWord(id: number) {
  const index = expandedWords.value.indexOf(id)
  if (index > -1) {
    expandedWords.value.splice(index, 1)
  } else {
    expandedWords.value.push(id)
  }
}

function removeWord(id: number) {
  ElMessageBox.confirm('确定要移除此单词吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    wrongBookStore.removeFromWrongBook(id)
    ElMessage.success('已移除')
  }).catch(() => {})
}

function clearAll() {
  ElMessageBox.confirm('确定要清空所有错词吗？此操作不可恢复。', '警告', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    wrongBookStore.resetAll()
    ElMessage.success('已清空')
  }).catch(() => {})
}

function startReview() {
  router.push('/practice')
}

function formatTime(timestamp: number): string {
  return dayjs(timestamp).format('MM-DD HH:mm')
}
</script>

<style scoped>
.wrong-book-content {
  max-width: 800px;
  margin: 0 auto;
}

.stats-row {
  display: flex;
  gap: 16px;
}

.stats-card {
  text-align: center;
}

.word-item {
  cursor: pointer;
  transition: all 0.3s ease;
}

.word-item:hover {
  transform: translateX(4px);
}

.word-header {
  align-items: center;
}

.word-info {
  display: flex;
  align-items: center;
}

.word {
  font-size: 18px;
  font-weight: bold;
  color: var(--text-primary);
}

.phonetic {
  font-size: 14px;
}

.word-detail {
  max-height: 0;
  overflow: hidden;
  opacity: 0;
  transition: all 0.3s ease;
}

.word-detail.visible {
  max-height: 500px;
  opacity: 1;
}

.meaning {
  font-size: 15px;
  color: var(--text-regular);
}

.example {
  font-size: 14px;
  color: var(--text-regular);
  font-style: italic;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 18px;
  font-weight: bold;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.empty-desc {
  font-size: 14px;
}
</style>
