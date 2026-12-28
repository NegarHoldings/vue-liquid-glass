<script setup lang="ts">
import { GlassMagnifier } from './wordmark-lens'

// The name across the page, under a lens of the kit's own glass. It rests on the word and follows the pointer.
// Decoration: the brand link above says the same, so it is out of the tab order and hidden from screen readers.
const area = ref<HTMLElement>()
const size = ref(200)
let observer: ResizeObserver | undefined
onMounted(() => {
  observer = new ResizeObserver(([entry]) => { size.value = Math.round(Math.min(250, Math.max(76, entry!.contentRect.width * 0.17))) })
  observer.observe(area.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="area" class="@container overflow-hidden select-none">
    <GlassMagnifier aria-hidden="true" :role="undefined" :tabindex="undefined" :aria-label="undefined" :aria-keyshortcuts="undefined"
      :size="size" :zoom="1.35" :rest="{ x: 0.615, y: 0.53 }" class="flex justify-center pt-[2.6cqw] pb-[3cqw]">
      <span class="font-display text-[19.1cqw] leading-[1.08] tracking-[-0.02em]! whitespace-nowrap">Liquid Glass</span>
    </GlassMagnifier>
  </div>
</template>
