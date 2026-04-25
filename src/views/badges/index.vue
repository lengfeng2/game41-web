<template>
  <div class="badges-page main-content">
    <header class="header">
      <div class="header-left">
        <h2 class="title">徽章收藏</h2>
      </div>
      <div class="header-right">
        <span class="progress-text text-secondary">
        已解锁 <span class="text-primary font-bold">{{ badgesStore.unlockedCount }}</span> / {{ badgesStore.badges.length }}
        个徽章
      </span>
      </div>
    </header>

    <div class="badges-content p-4">
      <div class="progress-section game-card mb-4">
        <div class="flex-between mb-2">
          <span class="text-secondary">收集进度</span>
          <span class="text-primary font-bold">{{ badgesStore.progress.toFixed(1) }}%</span>
        </div>
        <el-progress 
          :percentage="badgesStore.progress" 
          :show-text="false"
          :stroke-width="12"
        />
      </div>

      <el-tabs v-model="activeTab" class="mb-4">
        <el-tab-pane label="全部" name="all">
          <div class="badges-grid">
            <div 
              v-for="badge in badgesStore.badges" 
              :key="badge.id"
              class="badge-item game-card"
              :class="{ unlocked: badge.unlocked }"
              @click="showBadgeDetail(badge)"
            >
              <div class="badge-icon-wrapper">
                <div class="badge-icon" :class="{ locked: !badge.unlocked }">
                  {{ badge.icon }}
                </div>
              </div>
              <div class="badge-info">
                <div class="badge-name">
                  {{ badge.name }}
                </div>
                <div class="badge-desc text-secondary text-sm mt-1">
                  {{ badge.description }}
                </div>
                <div class="badge-status mt-2" v-if="badge.unlocked">
                  <el-tag type="success" size="small">已解锁</el-tag>
                </div>
                <div class="badge-status mt-2" v-else>
                  <el-tag type="info" size="small">未解锁</el-tag>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="已解锁" name="unlocked">
          <div class="badges-grid" v-if="unlockedBadges.length > 0">
            <div 
              v-for="badge in unlockedBadges" 
              :key="badge.id"
              class="badge-item game-card"
              @click="showBadgeDetail(badge)"
            >
              <div class="badge-icon-wrapper">
                <div class="badge-icon">
                  {{ badge.icon }}
                </div>
              </div>
              <div class="badge-info">
                <div class="badge-name font-bold">
                  {{ badge.name }}
                </div>
                <div class="badge-desc text-secondary text-sm mt-1">
                  {{ badge.description }}
                </div>
                <div class="unlock-time text-xs mt-2" v-if="badge.unlockedAt">
                  解锁时间: {{ formatTime(badge.unlockedAt) }}
                </div>
              </div>
            </div>
          </div>
          <div class="empty-state" v-else>
            <div class="empty-icon">🏅</div>
            <div class="empty-text">还没有解锁任何徽章</div>
            <div class="empty-desc text-secondary">继续学习，解锁更多徽章！</div>
          </div>
        </el-tab-pane>
        
        <el-tab-pane label="按分类" name="category">
          <div class="category-section mb-4">
            <div class="category-list">
              <div class="category-item" v-for="category in categories" :key="category.value">
                <div class="category-header flex-between mb-2">
                <span class="font-bold">{{ category.label }}</span>
                <span class="text-secondary text-sm">
                  {{ getBadgesByCategory(category.value).filter(b => b.unlocked).length }} / {{ getBadgesByCategory(category.value).length }}
                </span>
              </div>
              <div class="category-badges flex-wrap" style="gap: 12px;">
                <div 
                  v-for="badge in getBadgesByCategory(category.value)" 
                  :key="badge.id"
                  class="mini-badge"
                  :class="{ unlocked: badge.unlocked }"
                  @click="showBadgeDetail(badge)"
                >
                  <div class="mini-badge-icon">{{ badge.icon }}</div>
                  <div class="mini-badge-name text-xs text-center">{{ badge.name }}</div>
                </div>
              </div>
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>

    <el-dialog v-model="showDetailDialog" title="徽章详情" width="350px">
      <div class="badge-detail text-center" v-if="selectedBadge">
        <div class="detail-icon mb-4">
          <div class="detail-badge-icon" :class="{ locked: !selectedBadge.unlocked }">
            {{ selectedBadge.icon }}
          </div>
        </div>
        <div class="detail-name font-bold text-xl mb-2">
          {{ selectedBadge.name }}
        </div>
        <div class="detail-desc text-secondary mb-4">
          {{ selectedBadge.description }}
        </div>
        <div class="detail-status mb-4">
          <el-tag :type="selectedBadge.unlocked ? 'success' : 'info'" size="large">
            {{ selectedBadge.unlocked ? '已解锁' : '未解锁' }}
          </el-tag>
        </div>
        <div class="detail-time text-secondary" v-if="selectedBadge.unlockedAt">
          解锁时间: {{ formatTime(selectedBadge.unlockedAt) }}
        </div>
        <div class="detail-hint text-secondary text-sm mt-2" v-if="!selectedBadge.unlocked">
          完成条件: {{ selectedBadge.description }}
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useBadgesStore } from '@/stores/badges'
import type { Badge } from '@/types'
import dayjs from 'dayjs'

const badgesStore = useBadgesStore()

const activeTab = ref('all')
const showDetailDialog = ref(false)
const selectedBadge = ref<Badge | null>(null)

const unlockedBadges = computed(() => {
  return badgesStore.badges.filter(b => b.unlocked)
})

const categories = [
  { value: 'learning', label: '学习徽章' },
  { value: 'streak', label: '连胜徽章' },
  { value: 'practice', label: '练习徽章' },
  { value: 'special', label: '特殊徽章' }
]

function getBadgesByCategory(category: Badge['category']) {
  return badgesStore.getBadgesByCategory(category)
}

function formatTime(time: string): string {
  return dayjs(time).format('YYYY-MM-DD HH:mm')
}

function showBadgeDetail(badge: Badge) {
  selectedBadge.value = badge
  showDetailDialog.value = true
}

onMounted(() => {
  badgesStore.initFromStorage()
})
</script>

<style scoped>
.badges-content {
  max-width: 800px;
  margin: 0 auto;
}

.progress-text {
  font-size: 14px;
}

.badges-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.badge-item {
  display: flex;
  align-items: center;
  gap: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
  opacity: 0.7;
}

.badge-item.unlocked {
  opacity: 1;
}

.badge-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.12);
}

.badge-icon-wrapper {
  flex-shrink: 0;
}

.badge-icon {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 28px;
  background: linear-gradient(135deg, #ffecd2, #fcb69f);
  border: 3px solid var(--border-color);
  transition: all 0.3s ease;
}

.badge-icon.locked {
  background: #e9ecef;
  opacity: 0.5;
  filter: grayscale(100%);
}

.badge-info {
  flex: 1;
  min-width: 0;
}

.badge-name {
  font-size: 15px;
  font-weight: bold;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.badge-desc {
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.unlock-time {
  color: var(--text-secondary);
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

.category-list {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.category-item {
  padding: 16px;
  background: var(--white);
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.mini-badge {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  opacity: 0.5;
}

.mini-badge.unlocked {
  opacity: 1;
  background: rgba(255, 236, 210, 0.3);
}

.mini-badge:hover {
  transform: translateY(-2px);
}

.mini-badge-icon {
  font-size: 32px;
  margin-bottom: 4px;
}

.mini-badge-name {
  max-width: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.badge-detail {
  padding: 20px;
}

.detail-badge-icon {
  width: 100px;
  height: 100px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 48px;
  background: linear-gradient(135deg, #ffecd2, #fcb69f);
  margin: 0 auto;
  border: 4px solid var(--border-color);
}

.detail-badge-icon.locked {
  background: #e9ecef;
  opacity: 0.5;
  filter: grayscale(100%);
}

.detail-name {
  font-size: 20px;
}

.detail-desc {
  font-size: 14px;
}

.detail-time {
  font-size: 12px;
}

.detail-hint {
  font-style: italic;
}
</style>
