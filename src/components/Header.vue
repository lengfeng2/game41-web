<template>
  <header class="header">
    <div class="header-left">
      <div class="avatar-placeholder" v-if="!user.avatar">
        {{ user.name.charAt(0) }}
      </div>
      <img v-else :src="user.avatar" class="avatar" alt="avatar" />
      <div class="user-info">
        <div class="user-name">{{ user.name }}</div>
        <div class="user-level">
          <span class="level-badge">Lv.{{ user.level }}</span>
          <span class="streak-badge ml-2">🔥 {{ user.streak }}天</span>
        </div>
      </div>
    </div>
    <div class="header-right">
      <div class="exp-info">
        <span class="exp-text">{{ user.exp }} / {{ user.expToNextLevel }} EXP</span>
        <div class="exp-bar">
          <div class="fill" :style="{ width: levelPercentage + '%' }"></div>
        </div>
      </div>
      <el-badge :value="unlockedBadges" class="item" type="warning">
        <el-button type="text" @click="showBadges">
          <span class="icon">🏅</span>
        </el-button>
      </el-badge>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useBadgesStore } from '@/stores/badges'

const router = useRouter()
const userStore = useUserStore()
const badgesStore = useBadgesStore()

const user = computed(() => userStore.user)
const levelPercentage = computed(() => userStore.levelPercentage)
const unlockedBadges = computed(() => badgesStore.unlockedCount)

function showBadges() {
  router.push('/badges')
}
</script>

<style scoped>
.header {
  padding: 12px 20px;
}

.header-left {
  display: flex;
  align-items: center;
}

.avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.user-info {
  margin-left: 12px;
}

.user-name {
  font-size: 16px;
  font-weight: bold;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.user-level {
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.exp-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.exp-text {
  font-size: 12px;
  color: var(--text-secondary);
  margin-bottom: 4px;
}

.exp-bar {
  width: 120px;
  height: 6px;
  background: #e9ecef;
  border-radius: 3px;
  overflow: hidden;
}

.exp-bar .fill {
  height: 100%;
  background: linear-gradient(90deg, #ff9a56, #ff6b6b);
  border-radius: 3px;
  transition: width 0.3s ease;
}

.icon {
  font-size: 24px;
}
</style>
