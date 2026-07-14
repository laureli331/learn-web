<template>
  <nav class="navbar">
    <div class="nav-inner">
      <div class="nav-logo">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3d6a9c" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 1 4 19.5Z" />
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        </svg>
        <span class="nav-title">刷题平台</span>
      </div>
      <div class="nav-links">
        <router-link
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav-link"
          :class="{ active: $route.path === item.path }"
        >
          <IconBase :name="item.icon" :size="18" />
          <span>{{ item.label }}</span>
        </router-link>
      </div>
    </div>
  </nav>
</template>

<script setup>
import IconBase from './IconBase.vue'

const navItems = [
  { path: '/', label: '题库', icon: 'library' },
  { path: '/quiz', label: '刷题', icon: 'pen' },
  { path: '/result', label: '结果', icon: 'chart' },
  { path: '/wrongbook', label: '错题本', icon: 'book' }
]
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: rgba(238, 241, 248, 0.7);
  backdrop-filter: blur(32px);
  -webkit-backdrop-filter: blur(32px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.8);
}

.nav-inner {
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 56px;
}

.nav-logo {
  display: flex;
  align-items: center;
  gap: 8px;
}

.nav-title {
  font-size: 16px;
  font-weight: 600;
  color: #3d6a9c;
}

.nav-links {
  display: flex;
  gap: 4px;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 8px 14px;
  border-radius: 8px;
  font-size: 14px;
  color: #7a7a7a;
  transition: all 0.2s;
}

.nav-link:hover {
  background: rgba(61, 106, 156, 0.08);
  color: #3d6a9c;
}

.nav-link.active {
  background: rgba(61, 106, 156, 0.12);
  color: #3d6a9c;
  font-weight: 500;
}
</style>
