<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Home03Icon, Mail01Icon, Search01Icon, UserIcon } from '@hugeicons/core-free-icons'
import { GlassTabBar } from '@/components/liquid-glass/glass-tab-bar'

const icons = { home: Home03Icon, search: Search01Icon, inbox: Mail01Icon, profile: UserIcon }
const items = [
  { value: 'home', label: 'Home' },
  { value: 'search', label: 'Search' },
  { value: 'inbox', label: 'Inbox' },
  { value: 'profile', label: 'Profile' },
]
</script>

<template>
  <!-- The same bar twice. Only the lens differs, so press or drag to see it. -->
  <div class="flex w-full max-w-xl flex-col items-center gap-14 py-14">
    <GlassTabBar :items="items" aria-label="Frosted lens">
      <template #icon="{ item }"><HugeiconsIcon :icon="icons[item.value as keyof typeof icons]" /></template>
    </GlassTabBar>
    <GlassTabBar :items="items" aria-label="Liquid lens" lens="liquid">
      <template #icon="{ item }"><HugeiconsIcon :icon="icons[item.value as keyof typeof icons]" /></template>
    </GlassTabBar>
  </div>
</template>
