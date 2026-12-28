<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowUp02Icon } from '@hugeicons/core-free-icons'
import { useSite } from './useSite'

const props = defineProps<{ items: [string, string][] }>()
const { ui } = useSite()
const list = ref<HTMLElement>()
const active = ref(props.items[0]?.[0])
const marker = ref<{ translate: string; height: string }>()
let frame = 0
let size: ResizeObserver
let sections: HTMLElement[] = []

function update() {
  frame = 0
  if (!list.value?.offsetWidth || !sections.length) return
  // The first heading in the upper part of the screen, else the last one that has gone above it.
  const top = (section: HTMLElement) => Math.round(section.getBoundingClientRect().top)
  const current = sections.find(section => top(section) >= 88 && top(section) <= innerHeight * 0.4)
    ?? sections.findLast(section => top(section) < 88) ?? sections[0]!
  active.value = current.id
  const element = list.value.querySelector<HTMLElement>('[data-toc="' + current.id + '"]')
  if (element) marker.value = { translate: '0 ' + element.offsetTop + 'px', height: element.offsetHeight + 'px' }
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(update)
}
function read() {
  size.disconnect()
  sections = props.items.map(([id]) => document.getElementById(id)).filter((el): el is HTMLElement => !!el)
  for (const section of sections) size.observe(section)
  if (list.value) size.observe(list.value)
  update()
}
watch(() => props.items, read, { flush: 'post' })
onMounted(() => {
  size = new ResizeObserver(schedule)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  read()
})
onBeforeUnmount(() => {
  size?.disconnect()
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
  cancelAnimationFrame(frame)
})
</script>

<template>
  <aside class="sticky top-16 -mx-1 hidden max-h-[calc(100dvh-4rem)] self-start scroll-area overflow-y-auto [scrollbar-gutter:stable] overscroll-contain px-1 py-14 xl:block">
    <h2 class="pb-3 text-caption font-medium text-faint">{{ ui.docs.onThisPage }}</h2>
    <nav ref="list" :aria-label="ui.docs.onThisPage" class="relative flex flex-col border-l border-border text-ui">
      <span v-if="marker" aria-hidden="true" class="absolute top-0 -left-px w-px bg-foreground transition-[translate,height] duration-200 ease-(--ease-out) motion-reduce:transition-none" :style="marker" />
      <a v-for="[hash, title] in items" :key="hash" :data-toc="hash" :href="'#' + hash" :aria-current="active === hash ? 'location' : undefined"
        class="block py-1 pl-3 transition-colors duration-150 motion-reduce:transition-none" :class="active === hash ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'">{{ title }}</a>
    </nav>
    <a class="link mt-5 inline-flex items-center gap-1.5 text-caption" href="#main"><HugeiconsIcon :icon="ArrowUp02Icon" :size="12" /> {{ ui.docs.backToTop }}</a>
  </aside>
</template>
