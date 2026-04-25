<template>
  <div class="bottom-nav">
    <div
      v-for="item in navItems"
      :key="item.path"
      class="nav-item"
      :class="{ active: isActive(item.path) }"
      @click="navigateTo(item.path)"
    >
      <span class="icon">{{ item.icon }}</span>
      <span class="label">{{ item.label }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const navItems = [
  { path: '/home', label: '首页', icon: '🏠' },
  { path: '/learn', label: '学习', icon: '📚' },
  { path: '/review', label: '复习', icon: '🔄' },
  { path: '/stats', label: '统计', icon: '📊' },
  { path: '/leaderboard', label: '排行', icon: '🏆' }
]

function isActive(path: string): boolean {
  return route.path === path
}

function navigateTo(path: string) {
  if (route.path !== path) {
    router.push(path)
  }
}
</script>
