import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/home'
  },
  {
    path: '/home',
    name: 'Home',
    component: () => import('@/views/home/index.vue'),
    meta: { title: '首页' }
  },
  {
    path: '/learn',
    name: 'Learn',
    component: () => import('@/views/learn/index.vue'),
    meta: { title: '学习' }
  },
  {
    path: '/review',
    name: 'Review',
    component: () => import('@/views/review/index.vue'),
    meta: { title: '复习' }
  },
  {
    path: '/practice',
    name: 'Practice',
    component: () => import('@/views/practice/index.vue'),
    meta: { title: '练习' }
  },
  {
    path: '/wrong-book',
    name: 'WrongBook',
    component: () => import('@/views/wrong-book/index.vue'),
    meta: { title: '错词本' }
  },
  {
    path: '/stats',
    name: 'Stats',
    component: () => import('@/views/stats/index.vue'),
    meta: { title: '学习统计' }
  },
  {
    path: '/leaderboard',
    name: 'Leaderboard',
    component: () => import('@/views/leaderboard/index.vue'),
    meta: { title: '排行榜' }
  },
  {
    path: '/badges',
    name: 'Badges',
    component: () => import('@/views/badges/index.vue'),
    meta: { title: '徽章' }
  },
  {
    path: '/check-in',
    name: 'CheckIn',
    component: () => import('@/views/check-in/index.vue'),
    meta: { title: '签到' }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || 'Game41'} - 英语单词学习`
  const userStore = useUserStore()
  userStore.initFromStorage()
  next()
})

export default router
