<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ChevronDownIcon, CopyIcon, Delete02Icon, PencilIcon, Share08Icon } from '@hugeicons/core-free-icons'
import {
  GlassDropdownMenu,
  GlassDropdownMenuTrigger,
  GlassDropdownMenuContent,
  GlassDropdownMenuItem,
  GlassDropdownMenuSeparator,
} from '@/components/liquid-glass/glass-dropdown-menu'

// The grid makes the refraction visible against a plain background.
const rows = 7
function fade(i: number) {
  const x = (i % 13 - 6) / 6.5
  const y = (Math.floor(i / 13) - (rows - 1) / 2) / (rows / 2)
  return Math.min(1, Math.max(0, (1 - Math.hypot(x, y)) / 0.45))
}
</script>

<template>
  <div class="relative isolate flex h-96 w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassDropdownMenu over="center">
      <GlassDropdownMenuTrigger class="h-12 px-6 text-[15px]">Options <HugeiconsIcon :icon="ChevronDownIcon" class="opacity-60" /></GlassDropdownMenuTrigger>
      <GlassDropdownMenuContent>
        <GlassDropdownMenuItem><HugeiconsIcon :icon="PencilIcon" /> Rename</GlassDropdownMenuItem>
        <GlassDropdownMenuItem><HugeiconsIcon :icon="CopyIcon" /> Duplicate</GlassDropdownMenuItem>
        <GlassDropdownMenuItem><HugeiconsIcon :icon="Share08Icon" /> Share</GlassDropdownMenuItem>
        <GlassDropdownMenuSeparator />
        <GlassDropdownMenuItem destructive><HugeiconsIcon :icon="Delete02Icon" /> Delete</GlassDropdownMenuItem>
      </GlassDropdownMenuContent>
    </GlassDropdownMenu>
  </div>
</template>
