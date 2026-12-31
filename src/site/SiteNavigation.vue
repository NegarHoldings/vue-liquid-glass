<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { BookOpen01Icon, ChevronDownIcon, DashboardSquare01Icon, Download01Icon, SparklesIcon } from '@hugeicons/core-free-icons'
import { badgeOf, releases } from '../docs/changelog'
import { catalog, guides } from '../docs/catalog'
import { rootOf } from './i18n'
import PageBadge from './PageBadge.vue'
import { useSite } from './useSite'

const ICONS: Record<string, typeof ChevronDownIcon> = { introduction: BookOpen01Icon, installation: Download01Icon, layout: DashboardSquare01Icon, ai: SparklesIcon }
const { ui, locale, path, bare, framework, doc, changelog, resource } = useSite()
const section = computed(() => {
  if (bare.value === '/docs/installation') return 'installation'
  if (bare.value.startsWith('/changelog')) return 'changelog'
  if (bare.value.startsWith('/docs')) return 'docs'
  return ''
})
const nav = ref<HTMLElement>()
const trigger = ref<HTMLButtonElement>()
const list = ref<HTMLElement>()
const panel = ref<HTMLElement>()
const open = ref(false)
const hover = ref(false)
const focus = ref(false)
const highlight = ref({ x: 0, width: 0, instant: true })
const shown = computed(() => hover.value || focus.value || open.value)
let timer: ReturnType<typeof setTimeout>
const stayOpen = () => clearTimeout(timer)

function move(item: HTMLElement) {
  highlight.value = { x: item.offsetLeft, width: item.offsetWidth, instant: !shown.value }
}
function enter(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  const item = event.currentTarget as HTMLElement
  move(item)
  hover.value = true
  clearTimeout(timer)
  if (item === trigger.value) timer = setTimeout(() => { open.value = true }, 80)
  else open.value = false
}
function leave() {
  hover.value = false
  clearTimeout(timer)
  if (!panel.value?.contains(document.activeElement)) timer = setTimeout(close, 150)
}
function close() {
  clearTimeout(timer)
  open.value = false
}
function toggle() {
  clearTimeout(timer)
  move(trigger.value!)
  open.value = !open.value
}
function onFocus(event: FocusEvent) {
  const target = event.target as HTMLElement
  if (target.parentElement === list.value) {
    if (target !== trigger.value) close()
    move(target)
  }
  focus.value = true
}
function onBlur(event: FocusEvent) {
  if (!nav.value?.contains(event.relatedTarget as Node)) {
    focus.value = false
    close()
  }
}
function outside(event: Event) {
  if (!nav.value?.contains(event.target as Node)) close()
}
async function keys(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  const inPanel = panel.value?.contains(target)
  const key = event.key
  if (key === 'Escape' && open.value) {
    event.preventDefault()
    close()
    trigger.value?.focus()
    return
  }
  if (target === trigger.value && (['ArrowDown', 'ArrowUp'].includes(key) || (key === 'Tab' && open.value && !event.shiftKey))) {
    event.preventDefault()
    if (!open.value) toggle()
    await nextTick()
    const links = panel.value?.querySelectorAll('a')
    if (links) links[key === 'ArrowUp' ? links.length - 1 : 0]?.focus()
    return
  }
  const previous = inPanel ? 'ArrowUp' : 'ArrowLeft'
  const next = inPanel ? 'ArrowDown' : 'ArrowRight'
  if (![previous, next, 'Home', 'End'].includes(key)) return
  event.preventDefault()
  const items = Array.from((inPanel ? panel : list).value!.querySelectorAll<HTMLElement>('button, a'))
  const index = items.indexOf(target)
  const to = key === 'Home' ? 0 : key === 'End' ? items.length - 1 : index + (key === next ? 1 : -1)
  items[(to + items.length) % items.length]?.focus()
}
watch(path, close)
onMounted(() => document.addEventListener('pointerdown', outside))
onBeforeUnmount(() => {
  close()
  document.removeEventListener('pointerdown', outside)
})
</script>

<template>
  <nav ref="nav" :aria-label="ui.nav.primary" class="absolute left-1/2 hidden w-max -translate-x-1/2 md:block"
    @pointerleave="leave" @focusin="onFocus" @focusout="onBlur" @keydown="keys">
    <div ref="list" class="relative flex items-center">
      <span aria-hidden="true" class="dock-highlight pointer-events-none absolute inset-y-0 left-0 rounded-full bg-foreground/8"
        :class="{ instant: highlight.instant }"
        :style="{ translate: highlight.x + 'px 0', width: highlight.width + 'px', opacity: shown ? 1 : 0 }" />
      <button ref="trigger" class="dock-item" :class="{ active: section === 'docs' }" :aria-expanded="open" aria-controls="docs-panel"
        @pointerenter="enter" @click="toggle">
        {{ ui.nav.docs }} <HugeiconsIcon :icon="ChevronDownIcon" :size="12" class="opacity-60 motion-safe:transition-transform motion-safe:duration-200" :class="{ 'rotate-180': open }" />
      </button>
      <NuxtLink :to="doc('installation')" class="dock-item" :class="{ active: section === 'installation' }" @pointerenter="enter">{{ ui.nav.installation }}</NuxtLink>
      <NuxtLink :to="changelog" class="dock-item" :class="{ active: section === 'changelog' }" @pointerenter="enter">{{ ui.changelog.title }}</NuxtLink>
    </div>
    <Transition name="docs-panel">
      <div v-if="open" id="docs-panel" ref="panel" class="absolute top-full left-1/2 z-50 w-[min(760px,calc(100vw-2rem))] origin-top -translate-x-1/2 pt-5"
        @pointerenter="stayOpen" @click="close">
        <div class="scroll-area max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-[22px] border border-border bg-popover p-1.5 text-ui shadow-[0_24px_64px_-16px_rgba(0,0,0,0.3),0_2px_6px_rgba(0,0,0,0.05)]">
          <div class="grid grid-cols-[264px_1fr] gap-1.5">
            <div class="flex flex-col gap-0.5 p-2">
              <p class="px-2 pt-1 pb-2 text-caption text-muted-foreground">{{ ui.nav.start }}</p>
              <NuxtLink v-for="g in guides" :key="g.slug" :to="doc(g.slug)" class="menu-link group h-14 gap-3 px-2">
                <span class="grid size-9 shrink-0 place-items-center rounded-[10px] border border-border bg-background text-muted-foreground transition-colors duration-100 group-hover:text-foreground">
                  <HugeiconsIcon v-if="ICONS[g.slug]" :icon="ICONS[g.slug]!" :size="17" />
                </span>
                <span class="flex min-w-0 flex-col gap-1.5 leading-none">
                  <span class="font-medium text-foreground">{{ g.title[locale] }}</span>
                  <span class="truncate text-caption leading-none text-muted-foreground">{{ ui.nav.hints[g.slug as keyof typeof ui.nav.hints] }}</span>
                </span>
              </NuxtLink>
            </div>
            <div class="rounded-2xl bg-foreground/[0.035] p-2">
              <p class="px-2.5 pt-1 pb-2 text-caption text-muted-foreground">{{ ui.nav.components }}</p>
              <div class="grid grid-flow-col gap-x-1" :style="{ gridTemplateRows: `repeat(${Math.ceil(catalog.length / 3)}, auto)`, gridAutoColumns: 'minmax(0, 1fr)' }">
                <NuxtLink v-for="c in catalog" :key="c.slug" :to="doc(c.slug)" class="menu-link h-8 gap-2 px-2.5 text-muted-foreground hover:text-foreground">
                  <span class="truncate">{{ c.title[locale] }}</span>
                  <PageBadge v-if="badgeOf(c.slug) === 'new'" :slug="c.slug" />
                </NuxtLink>
              </div>
            </div>
          </div>
          <div class="mt-1.5 flex items-center gap-1.5 border-t border-border px-2 pt-1.5">
            <NuxtLink :to="changelog" class="menu-link h-10 min-w-0 flex-1 gap-2.5 px-2.5">
              <span class="size-1.5 shrink-0 rounded-full bg-kind-new" />
              <span class="shrink-0 font-medium text-foreground">{{ ui.nav.whatsNew }}</span>
              <span class="truncate text-muted-foreground">{{ releases[0]!.title?.[locale] }}</span>
              <span class="ml-auto shrink-0 font-mono text-micro text-muted-foreground">v{{ releases[0]!.version }}</span>
            </NuxtLink>
            <a :href="resource(rootOf(framework) + '/llms.txt')" :title="ui.nav.llms" class="menu-link h-10 px-3 font-mono text-caption text-muted-foreground hover:text-foreground">llms.txt</a>
          </div>
        </div>
      </div>
    </Transition>
  </nav>
</template>
