<template>
  <div class="app-container">
    <router-view />
    <BottomNav v-if="showBottomNav" />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import BottomNav from '@/components/BottomNav.vue'

const route = useRoute()

const showBottomNav = computed(() => {
  const hiddenRoutes = ['/practice', '/learn', '/review']
  return !hiddenRoutes.includes(route.path)
})
</script>

<style scoped>
.app-container {
  min-height: 100vh;
  background-color: #f5f7fa;
}
</style>
