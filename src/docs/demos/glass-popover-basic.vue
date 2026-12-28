<script setup lang="ts">
import { ref } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { AlarmClockIcon, MoonIcon, SunriseIcon } from '@hugeicons/core-free-icons'
import {
  GlassPopover,
  GlassPopoverTrigger,
  GlassPopoverContent,
  GlassPopoverTitle,
  GlassPopoverDescription,
  GlassPopoverClose,
} from '@/components/liquid-glass/glass-popover'

const reminder = ref('Remind me')
const times = [
  { label: 'In an hour', icon: AlarmClockIcon },
  { label: 'Tonight at 8', icon: MoonIcon },
  { label: 'Tomorrow morning', icon: SunriseIcon },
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
  <div class="relative isolate flex h-[30rem] w-full max-w-xl items-center justify-center">
    <div aria-hidden="true" class="absolute top-1/2 left-1/2 -z-10 grid -translate-x-1/2 -translate-y-1/2 grid-cols-[repeat(13,40px)]">
      <span v-for="i in 13 * rows" :key="i" class="relative size-10" :style="{ opacity: fade(i - 1) }">
        <span class="absolute inset-x-0 top-0 h-px bg-black/10 dark:bg-white/10" />
        <span class="absolute inset-y-0 left-0 w-px bg-black/10 dark:bg-white/10" />
      </span>
    </div>
    <GlassPopover>
      <GlassPopoverTrigger><HugeiconsIcon :icon="AlarmClockIcon" /> {{ reminder }}</GlassPopoverTrigger>
      <GlassPopoverContent>
        <GlassPopoverTitle>Remind me</GlassPopoverTitle>
        <GlassPopoverDescription>We will send one notification, then leave you alone.</GlassPopoverDescription>
        <div class="flex flex-col gap-1.5">
          <GlassPopoverClose v-for="{ label, icon } in times" :key="label" class="justify-start px-4" @click="reminder = label">
            <HugeiconsIcon :icon="icon" /> {{ label }}
          </GlassPopoverClose>
        </div>
      </GlassPopoverContent>
    </GlassPopover>
  </div>
</template>
