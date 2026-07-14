<script setup>
import NavBar from './components/NavBar.vue'
import { RouterView, useRoute } from 'vue-router'
import { watch } from 'vue'

const route = useRoute()

const titleMap = {
  Home: '题库概览',
  Quiz: '刷题',
  Result: '答题结果',
  WrongBook: '错题本'
}

watch(() => route.name, (name) => {
  const t = titleMap[name] || '刷题平台'
  document.title = t + ' | 刷题平台'
}, { immediate: true })
</script>

<template>
  <NavBar />
  <main>
    <RouterView v-slot="{ Component }">
      <Transition name="fade" mode="out-in">
        <component :is="Component" />
      </Transition>
    </RouterView>
  </main>
</template>

<style>
/* Global styles are in src/styles/main.css */
</style>
<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
