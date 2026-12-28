<script setup lang="ts">
import { useSite } from './useSite'

defineProps<{ kind: 'new' | 'improved' | 'fixed'; label?: string; size?: 'sm' | 'lg' }>()
const { ui } = useSite()
const colour = {
  new: 'bg-kind-new/13 text-kind-new',
  improved: 'bg-kind-improved/13 text-kind-improved',
  fixed: 'bg-kind-fixed/13 text-kind-fixed',
}
</script>

<template>
  <span class="inline-flex w-fit shrink-0 items-center rounded-full text-micro font-medium whitespace-nowrap"
    :class="[colour[kind], size === 'sm' ? 'h-4 px-1.5 leading-none' : size === 'lg' ? 'h-6 px-2.5' : 'h-5 px-2']">{{ label ?? ui.changelog.kinds[kind] }}</span>
</template>
