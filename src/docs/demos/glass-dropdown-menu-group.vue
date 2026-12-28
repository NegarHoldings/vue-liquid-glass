<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArchiveIcon, ArrowLeft02Icon, BellOffIcon, Clock01Icon, Delete02Icon, EllipsisIcon, Flag02Icon, MailOpenIcon, Tag01Icon } from '@hugeicons/core-free-icons'
import { GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass/glass-button-group'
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
  <div class="@container relative isolate flex h-72 w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassButtonGroup aria-label="Message">
      <GlassButtonGroup>
        <GlassButtonGroupItem aria-label="Back" class="px-0"><HugeiconsIcon :icon="ArrowLeft02Icon" /></GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassButtonGroup>
        <GlassButtonGroupItem class="@max-[440px]:px-0">
          <HugeiconsIcon :icon="ArchiveIcon" /><span class="@max-[440px]:sr-only">Archive</span>
        </GlassButtonGroupItem>
        <GlassButtonGroupItem class="@max-[440px]:px-0">
          <HugeiconsIcon :icon="Flag02Icon" /><span class="@max-[440px]:sr-only">Report</span>
        </GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassButtonGroup>
        <GlassButtonGroupItem class="@max-[440px]:px-0">
          <HugeiconsIcon :icon="Clock01Icon" /><span class="@max-[440px]:sr-only">Snooze</span>
        </GlassButtonGroupItem>
      </GlassButtonGroup>
      <GlassDropdownMenu over="center">
        <GlassButtonGroup>
          <GlassDropdownMenuTrigger as-child>
            <GlassButtonGroupItem aria-label="More" class="px-0"><HugeiconsIcon :icon="EllipsisIcon" /></GlassButtonGroupItem>
          </GlassDropdownMenuTrigger>
        </GlassButtonGroup>
        <GlassDropdownMenuContent>
          <GlassDropdownMenuItem><HugeiconsIcon :icon="MailOpenIcon" /> Mark as read</GlassDropdownMenuItem>
          <GlassDropdownMenuItem><HugeiconsIcon :icon="Tag01Icon" /> Add label</GlassDropdownMenuItem>
          <GlassDropdownMenuItem><HugeiconsIcon :icon="BellOffIcon" /> Mute thread</GlassDropdownMenuItem>
          <GlassDropdownMenuSeparator />
          <GlassDropdownMenuItem destructive><HugeiconsIcon :icon="Delete02Icon" /> Delete</GlassDropdownMenuItem>
        </GlassDropdownMenuContent>
      </GlassDropdownMenu>
    </GlassButtonGroup>
  </div>
</template>
