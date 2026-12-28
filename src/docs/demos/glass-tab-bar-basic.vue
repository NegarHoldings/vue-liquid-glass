<script setup lang="ts">
import { ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { FavouriteIcon, LibraryIcon, MusicNote03Icon, UserIcon } from '@hugeicons/core-free-icons'
import { GlassTabBar, GlassTabBarPanel } from '@/components/liquid-glass/glass-tab-bar'

const tab = ref('music')
const icons = { music: MusicNote03Icon, library: LibraryIcon, saved: FavouriteIcon, profile: UserIcon }
const items = [
  { value: 'music', label: 'Music' },
  { value: 'library', label: 'Library' },
  { value: 'saved', label: 'Saved' },
  { value: 'profile', label: 'Profile' },
]

// The grid makes the refraction visible against a plain background.
const rows = 7
function fade(i: number) {
  const x = (i % 13 - 6) / 6.5
  const y = (Math.floor(i / 13) - (rows - 1) / 2) / (rows / 2)
  return Math.min(1, Math.max(0, (1 - Math.hypot(x, y)) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-[22rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassTabBar v-model="tab" :items="items" aria-label="Music library">
      <template #icon="{ item }"><HugeiconsIcon :icon="icons[item.value as keyof typeof icons]" /></template>
      <GlassTabBarPanel v-for="item in items" :key="item.value" :value="item.value" class="sr-only">{{ item.label }}</GlassTabBarPanel>
    </GlassTabBar>
  </div>
</template>
