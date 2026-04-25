<template>
  <div class="leaderboard-page main-content">
    <header class="header">
      <div class="header-left">
        <h2 class="title">排行榜</h2>
      </div>
      <div class="header-right">
        <el-radio-group v-model="sortBy" size="small">
          <el-radio-button value="exp">经验</el-radio-button>
          <el-radio-button value="streak">连胜</el-radio-button>
          <el-radio-button value="level">等级</el-radio-button>
        </el-radio-group>
      </div>
    </header>

    <div class="leaderboard-content p-4">
      <div class="top-three-section mb-4">
        <div class="top-three flex-center">
          <div class="top-item second" @click="showUserDetail(secondPlace)">
            <div class="user-avatar">
              <div class="avatar-placeholder" v-if="!secondPlace?.avatar">
                {{ secondPlace?.userName?.charAt(0) || '?' }}
              </div>
              <img v-else :src="secondPlace.avatar" class="avatar" alt="avatar" />
            </div>
            <div class="user-info">
              <div class="user-name">{{ secondPlace?.userName }}</div>
              <div class="user-stats">
                <span class="level-badge">Lv.{{ secondPlace?.level }}</span>
              </div>
            </div>
            <div class="rank-badge">2</div>
          </div>
          
          <div class="top-item first" @click="showUserDetail(firstPlace)">
            <div class="crown-icon">👑</div>
            <div class="user-avatar">
              <div class="avatar-placeholder" v-if="!firstPlace?.avatar">
                {{ firstPlace?.userName?.charAt(0) || '?' }}
              </div>
              <img v-else :src="firstPlace.avatar" class="avatar" alt="avatar" />
            </div>
            <div class="user-info">
              <div class="user-name">{{ firstPlace?.userName }}</div>
              <div class="user-stats">
                <span class="level-badge">Lv.{{ firstPlace?.level }}</span>
              </div>
            </div>
            <div class="rank-badge">1</div>
          </div>
          
          <div class="top-item third" @click="showUserDetail(thirdPlace)">
            <div class="user-avatar">
              <div class="avatar-placeholder" v-if="!thirdPlace?.avatar">
                {{ thirdPlace?.userName?.charAt(0) || '?' }}
              </div>
              <img v-else :src="thirdPlace.avatar" class="avatar" alt="avatar" />
            </div>
            <div class="user-info">
              <div class="user-name">{{ thirdPlace?.userName }}</div>
              <div class="user-stats">
                <span class="level-badge">Lv.{{ thirdPlace?.level }}</span>
              </div>
            </div>
            <div class="rank-badge">3</div>
          </div>
        </div>
      </div>

      <div class="current-user-section game-card mb-4" v-if="currentUserItem">
        <div class="current-user-header flex-between mb-3">
          <span class="text-secondary">我的排名</span>
          <span class="text-primary font-bold">#{{ currentUserRank }}</span>
        </div>
        <div class="current-user-info flex-between">
          <div class="flex-center">
            <div class="user-avatar mr-3">
              <div class="avatar-placeholder" v-if="!currentUserItem?.avatar">
                {{ currentUserItem?.userName?.charAt(0) || '?' }}
              </div>
              <img v-else :src="currentUserItem.avatar" class="avatar" alt="avatar" />
            </div>
            <div>
              <div class="user-name font-bold">{{ currentUserItem?.userName }}</div>
              <div class="text-secondary text-sm mt-1">
                等级 {{ currentUserItem?.level }} | 经验 {{ currentUserItem?.exp }} | 连胜 {{ currentUserItem?.streak }}天
              </div>
            </div>
          </div>
          <div class="exp-bar-container">
            <div class="exp-text text-sm text-secondary mb-1">
              {{ currentUserItem?.exp }} EXP
            </div>
            <div class="exp-bar">
              <div class="fill" :style="{ width: currentUserExpPercentage + '%' }"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="leaderboard-list game-card">
        <div class="list-header flex-between p-3" style="border-bottom: 1px solid #f0f0f0;">
          <span class="text-secondary text-sm">排名</span>
          <span class="text-secondary text-sm">用户</span>
          <span class="text-secondary text-sm">{{ sortByLabel }}</span>
        </div>
        
        <div 
          v-for="item in leaderboardData" 
          :key="item.userId"
          class="list-item flex-between p-3"
          :class="{ 'current-user': item.userId === currentUserId }"
          @click="showUserDetail(item)"
        >
          <div class="rank-info flex-center">
            <div 
              class="rank-badge-small"
              :class="{
                gold: item.rank === 1,
                silver: item.rank === 2,
                bronze: item.rank === 3
              }"
              v-if="item.rank <= 3"
            >
              {{ item.rank }}
            </div>
            <span class="text-secondary" v-else>{{ item.rank }}</span>
          </div>
          
          <div class="user-info-small flex-center">
            <div class="avatar-placeholder-small mr-2" v-if="!item.avatar">
              {{ item.userName?.charAt(0) || '?' }}
            </div>
            <img v-else :src="item.avatar" class="avatar-small mr-2" alt="avatar" />
            <div>
              <div class="user-name-small">{{ item.userName }}</div>
              <div class="text-secondary text-xs">Lv.{{ item.level }}</div>
            </div>
          </div>
          
          <div class="value-info text-right">
            <div class="value font-bold" :class="sortByValueClass">
              {{ getSortValue(item) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <el-dialog v-model="showDetailDialog" :title="selectedUser?.userName" width="300px">
      <div class="user-detail text-center" v-if="selectedUser">
        <div class="detail-avatar mb-4">
          <div class="avatar-placeholder-large" v-if="!selectedUser.avatar">
            {{ selectedUser.userName?.charAt(0) || '?' }}
          </div>
          <img v-else :src="selectedUser.avatar" class="avatar-large" alt="avatar" />
        </div>
        <div class="detail-stats">
          <div class="stat-row flex-between mb-2 p-2" style="background: #f5f7fa; border-radius: 4px;">
            <span class="text-secondary">排名</span>
            <span class="font-bold">#{{ selectedUser.rank }}</span>
          </div>
          <div class="stat-row flex-between mb-2 p-2" style="background: #f5f7fa; border-radius: 4px;">
            <span class="text-secondary">等级</span>
            <span class="font-bold text-primary">Lv.{{ selectedUser.level }}</span>
          </div>
          <div class="stat-row flex-between mb-2 p-2" style="background: #f5f7fa; border-radius: 4px;">
            <span class="text-secondary">经验值</span>
            <span class="font-bold">{{ selectedUser.exp }}</span>
          </div>
          <div class="stat-row flex-between p-2" style="background: #f5f7fa; border-radius: 4px;">
            <span class="text-secondary">连胜天数</span>
            <span class="font-bold text-danger">{{ selectedUser.streak }} 天</span>
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useLeaderboardStore } from '@/stores/leaderboard'
import { useUserStore } from '@/stores/user'
import { calculateExpToNextLevel } from '@/utils/level'
import type { LeaderboardItem } from '@/types'

const leaderboardStore = useLeaderboardStore()
const userStore = useUserStore()

const sortBy = ref<'exp' | 'streak' | 'level'>('exp')
const showDetailDialog = ref(false)
const selectedUser = ref<LeaderboardItem | null>(null)

const leaderboardData = computed(() => leaderboardStore.getLeaderboardByType(sortBy.value))
const currentUserItem = computed(() => leaderboardStore.currentUserItem)
const currentUserRank = computed(() => leaderboardStore.currentUserRank)
const currentUserId = computed(() => leaderboardStore.currentUserId)

const topThree = computed(() => leaderboardData.value.slice(0, 3))
const firstPlace = computed(() => topThree.value[0])
const secondPlace = computed(() => topThree.value[1])
const thirdPlace = computed(() => topThree.value[2])

const sortByLabel = computed(() => {
  const labels = { exp: '经验', streak: '连胜', level: '等级' }
  return labels[sortBy.value]
})

const sortByValueClass = computed(() => {
  const classes = { exp: 'text-primary', streak: 'text-danger', level: 'text-warning' }
  return classes[sortBy.value]
})

const currentUserExpPercentage = computed(() => {
  if (!currentUserItem.value) return 0
  const expToNext = calculateExpToNextLevel(currentUserItem.value.level)
  return (currentUserItem.value.exp / expToNext) * 100
})

onMounted(() => {
  userStore.initFromStorage()
  leaderboardStore.updateCurrentUserStats({
    level: userStore.user.level,
    exp: userStore.user.exp,
    streak: userStore.user.streak,
    name: userStore.user.name,
    avatar: userStore.user.avatar
  })
})

watch(() => userStore.user, (newUser) => {
  leaderboardStore.updateCurrentUserStats({
    level: newUser.level,
    exp: newUser.exp,
    streak: newUser.streak,
    name: newUser.name,
    avatar: newUser.avatar
  })
}, { deep: true })

function getSortValue(item: LeaderboardItem): string | number {
  switch (sortBy.value) {
    case 'exp':
      return item.exp
    case 'streak':
      return item.streak + '天'
    case 'level':
      return item.level
    default:
      return item.exp
  }
}

function showUserDetail(user: LeaderboardItem | undefined) {
  if (user) {
    selectedUser.value = user
    showDetailDialog.value = true
  }
}
</script>

<style scoped>
.leaderboard-content {
  max-width: 600px;
  margin: 0 auto;
}

.top-three-section {
  padding: 20px;
  background: linear-gradient(180deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
}

.top-three {
  gap: 16px;
  align-items: flex-end;
}

.top-item {
  position: relative;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.top-item:hover {
  transform: translateY(-4px);
}

.top-item.first {
  order: 2;
}

.top-item.second {
  order: 1;
}

.top-item.third {
  order: 3;
}

.top-item.first .user-avatar {
  width: 72px;
  height: 72px;
  border: 4px solid #ffd700;
}

.top-item.second .user-avatar {
  width: 56px;
  height: 56px;
  border: 3px solid #c0c0c0;
}

.top-item.third .user-avatar {
  width: 48px;
  height: 48px;
  border: 3px solid #cd7f32;
}

.user-avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  margin: 0 auto 8px;
  overflow: hidden;
}

.avatar-placeholder {
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-weight: bold;
  font-size: 20px;
}

.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-name {
  font-size: 14px;
  font-weight: bold;
  color: white;
  margin-bottom: 4px;
}

.user-stats {
  display: flex;
  justify-content: center;
}

.crown-icon {
  position: absolute;
  top: -24px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 28px;
}

.rank-badge {
  position: absolute;
  bottom: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: white;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  font-size: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
}

.current-user-section.current-user {
  border: 2px solid var(--primary-color);
}

.exp-bar-container {
  width: 120px;
}

.exp-bar {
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

.list-item {
  border-bottom: 1px solid #f5f5f5;
  cursor: pointer;
  transition: background 0.3s ease;
}

.list-item:last-child {
  border-bottom: none;
}

.list-item:hover {
  background: #f9f9f9;
}

.list-item.current-user {
  background: rgba(64, 158, 255, 0.05);
}

.rank-info {
  width: 60px;
}

.rank-badge-small {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: bold;
  font-size: 12px;
  color: white;
}

.rank-badge-small.gold {
  background: linear-gradient(135deg, #ffd700, #ffb347);
}

.rank-badge-small.silver {
  background: linear-gradient(135deg, #c0c0c0, #e8e8e8);
}

.rank-badge-small.bronze {
  background: linear-gradient(135deg, #cd7f32, #daa06d);
}

.user-info-small {
  flex: 1;
}

.avatar-placeholder-small {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-weight: bold;
  font-size: 14px;
}

.avatar-small {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
}

.user-name-small {
  font-size: 14px;
  color: var(--text-primary);
}

.value-info {
  width: 80px;
}

.value {
  font-size: 14px;
}

.detail-avatar {
  display: flex;
  justify-content: center;
}

.avatar-placeholder-large {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, #667eea, #764ba2);
  display: flex;
  justify-content: center;
  align-items: center;
  color: white;
  font-weight: bold;
  font-size: 32px;
}

.avatar-large {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
}
</style>
