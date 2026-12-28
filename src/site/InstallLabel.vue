<script setup lang="ts">
/**
 * What the install button says. A component with one state object, as a glass button builds its label
 * anew when its content is given something else, and this one only changes a word.
 */
import { HugeiconsIcon } from '@hugeicons/vue'
import { Copy01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import TurningText from './TurningText.vue'
import { useSite } from './useSite'

defineProps<{ state: { short: string, copied: boolean } }>()
const { ui } = useSite()
</script>

<template>
  <span class="absolute inset-0 flex items-center justify-between gap-4 pr-3 pl-6 sm:pl-8">
    <code class="min-w-0 truncate font-mono text-[clamp(12px,1.4vw,17px)] font-medium"><TurningText :text="state.short" /></code>
    <span class="grid h-[52px] shrink-0 place-items-center rounded-full bg-foreground text-[16px] font-semibold text-background *:[grid-area:1/1] max-sm:w-[52px] sm:px-6"><span class="invisible max-sm:hidden">{{ ui.install.copied }}</span><TurningText :text="state.copied ? ui.install.copied : ui.install.copy" class="max-sm:hidden" /><HugeiconsIcon :icon="state.copied ? Tick02Icon : Copy01Icon" :size="20" class="sm:hidden" /></span>
  </span>
</template>
