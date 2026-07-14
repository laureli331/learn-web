<template>
  <svg :width="size" :height="size" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <!-- Library / 题库 -->
    <path v-if="name==='quiz'||name==='library'" d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5A2.5 2.5 0 0 1 4 19.5Z" />
    <path v-if="name==='quiz'||name==='library'" d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <!-- Pen / 刷题 -->
    <path v-if="name==='pen'" d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    <!-- Chart / 结果 -->
    <path v-if="name==='chart'" d="M3 3v18h18" />
    <path v-if="name==='chart'" d="m19 9-4 4-3-3-4 4" />
    <!-- Book / 错题本 -->
    <path v-if="name==='book'" d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    <!-- Check -->
    <path v-if="name==='check'" d="M20 6 9 17l-5-5" />
    <!-- X -->
    <path v-if="name==='x'" d="M18 6 6 18M6 6l12 12" />
    <!-- Home -->
    <path v-if="name==='home'" d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    <polyline v-if="name==='home'" points="9 22 9 12 15 12 15 22" />
    <!-- Upload -->
    <path v-if="name==='upload'" d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline v-if="name==='upload'" points="17 8 12 3 7 8" />
    <line v-if="name==='upload'" x1="12" y1="3" x2="12" y2="15" />
    <!-- Search -->
    <circle v-if="name==='search'" cx="11" cy="11" r="8" />
    <line v-if="name==='search'" x1="21" y1="21" x2="16.65" y2="16.65" />
    <!-- Settings -->
    <circle v-if="name==='settings'" cx="12" cy="12" r="3" />
    <path v-if="name==='settings'" d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    <!-- ChevronRight -->
    <polyline v-if="name==='chevron-right'" points="9 18 15 12 9 6" />
    <!-- Repeat -->
    <polyline v-if="name==='repeat'" points="17 1 21 5 17 9" />
    <path v-if="name==='repeat'" d="M3 11V9a4 4 0 0 1 4-4h14" />
    <polyline v-if="name==='repeat'" points="7 23 3 19 7 15" />
    <path v-if="name==='repeat'" d="M21 13v2a4 4 0 0 1-4 4H3" />
  </svg>
</template>

<script setup>
defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 24 }
})
</script>
