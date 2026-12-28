<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { GlassBadge } from '@/components/liquid-glass/glass-badge'

const month = ref('November')
onMounted(() => {
  month.value = new Intl.DateTimeFormat('en-US', { month: 'long' }).format(new Date())
})
</script>

<template>
  <div class="relative w-full max-w-xs rounded-[28px] border border-neutral-950/15 p-6 dark:border-white/20">
    <p class="font-display text-2xl text-neutral-950 dark:text-white">{{ month }}</p>
    <p class="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
      Sliders, switches and checkboxes, now in liquid glass.
    </p>
    <GlassBadge class="absolute -top-2.5 -right-2.5 bg-orange-600">New</GlassBadge>
  </div>
</template>
