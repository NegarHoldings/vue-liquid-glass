<script setup lang="ts">
/**
 * Every component on its own stand, in a row without an end. Each one is in the page once: it moves
 * to whichever side the row is going to. The row is an ordinary scroller, many laps long and begun in
 * the middle, so touch, trackpads and keys work as anywhere else.
 */
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowRight02Icon } from '@hugeicons/core-free-icons'
import { catalog } from '../docs/catalog'
import { components } from '../docs/demo-components'
import { lite } from './lite'
import { useSite } from './useSite'

const LAPS = 40
/** How fast the row wanders on its own, in pixels a second. */
const DRIFT = 28
const { ui, doc, framework } = useSite()
/** The real thing: on Svelte's page the examples are Svelte's. */
const SvelteExample = defineAsyncComponent(() => import('./SvelteExample.vue'))
const row = ref<HTMLElement>()
const stands = ref<HTMLElement[]>([])
/** One lap of the row in pixels, 0 until it is measured. */
const lap = ref(0)
/** The lap each stand is on. */
const laps = ref<number[]>(catalog.map(() => 0))
/** The components near the window. They mount before they are seen, and stay. The first are in the page the server sends. */
const shown = ref<boolean[]>(catalog.map((_, i) => i < 3))
let offsets: number[] = []
let wide = 0
let close = false
let seen = false
/** At least half of the row is in the window: below that it is not what is looked at, and rests. */
let mostly = false
let held = false
/** A finger or a button is down on the row: nothing may move under it. */
let pressed = false
let grabbed: number | undefined
let glide = 0
let at = 0
let still = 9
let last = 0
let id = 0
let stop: (() => void) | undefined

function place() {
  const el = row.value
  if (!el || !lap.value) return
  const half = el.clientWidth / 2, middle = el.scrollLeft + half
  offsets.forEach((x, i) => {
    const n = Math.round((middle - x - wide / 2) / lap.value)
    if (laps.value[i] !== n) laps.value[i] = n
    if (close && !shown.value[i] && Math.abs(x + n * lap.value + wide / 2 - middle) < half + wide * 2) shown.value[i] = true
  })
}
function measure() {
  const el = row.value!, [a, b] = stands.value
  const before = lap.value, way = before ? el.scrollLeft / before : LAPS / 2
  offsets = stands.value.map(s => s.offsetLeft)
  wide = a!.offsetWidth
  lap.value = (b!.offsetLeft - a!.offsetLeft) * catalog.length
  if (lap.value === before) return place()
  // The list has to be as long as the laps before the row can go to the middle of them.
  ;(el.firstElementChild as HTMLElement).style.width = lap.value * LAPS + 'px'
  el.scrollLeft = at = way * lap.value
  place()
}
function frame(now: number) {
  id = requestAnimationFrame(frame)
  const el = row.value!, s = Math.min(0.04, (now - last) / 1000)
  last = now
  // Moved by the visitor: go on from there, a moment after they have stopped.
  if (Math.abs(el.scrollLeft - at) > 2) { at = el.scrollLeft; still = 0 }
  still += s
  if (grabbed !== undefined) return
  if (Math.abs(glide) > 8) { at -= glide * s; glide *= Math.exp(-3.2 * s); still = 0 }
  // (Every step of it draws all the glass in the row again: a weak device moves it only when asked to.)
  else if (mostly && !lite() && !held && !pressed && still > 1.2 && !el.querySelector('[aria-haspopup][aria-expanded=true]')) {
    at += DRIFT * s
    // Unnoticed, as every lap looks the same: back to the middle long before the row could end.
    const off = Math.round(at / lap.value - LAPS / 2)
    if (Math.abs(off) > LAPS / 4) at -= off * lap.value
  }
  else return
  el.scrollLeft = at
}
/** A mouse has no other way to move the row sideways: it carries it by a stand, beside the component. */
function grab(e: PointerEvent) {
  glide = 0
  pressed = true
  const own = (e.target as HTMLElement).closest('a, button, input, textarea, label, [role], [tabindex], [data-glass-host]')
  if (e.pointerType !== 'mouse' || e.button || own !== row.value) return
  grabbed = e.clientX
  at = row.value!.scrollLeft
  row.value!.setPointerCapture(e.pointerId)
}
let moved = 0
function pull(e: PointerEvent) {
  if (grabbed === undefined) return
  const d = e.clientX - grabbed, s = Math.max(1, e.timeStamp - moved) / 1000
  moved = e.timeStamp
  grabbed = e.clientX
  glide = glide * 0.6 + d / s * 0.4
  row.value!.scrollLeft = at -= d
}
function release(e: PointerEvent) {
  if (grabbed === undefined) return
  grabbed = undefined
  if (e.timeStamp - moved > 80 || calm()) glide = 0
}
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** Only a pointer that can rest on the row holds it. A keyboard's focus does too, a click's does not. */
const focus = (e: FocusEvent) => { if ((e.target as HTMLElement).matches(':focus-visible')) held = true }
const blur = () => { held = !!row.value?.matches(':hover') }

/** Anywhere on the page, as what was pressed can end up outside the row. A finger gets a moment to go on. */
function lift(e: PointerEvent) {
  if (!pressed) return
  pressed = false
  still = e.pointerType === 'mouse' ? 0 : -2
}

const idle = (run: () => void) => typeof requestIdleCallback === 'function' ? requestIdleCallback(run, { timeout: 1000 }) : run()
let ahead = 0
let onScrollEnd: (() => void) | undefined
onMounted(() => {
  const el = row.value!
  addEventListener('pointerup', lift)
  addEventListener('pointercancel', lift)
  measure()
  const size = new ResizeObserver(measure)
  size.observe(el)
  const near = new IntersectionObserver(([e]) => { if (e!.isIntersecting) { close = true; place(); near.disconnect() } }, { rootMargin: '75% 0px' })
  if (lite()) {
    // One at a time while nothing else goes on, so that none has to be made in the middle of a scroll.
    let scrolled = 0
    const note = () => { scrolled = performance.now() }
    const more = () => {
      const quiet = performance.now() - scrolled > 400
      const i = shown.value.indexOf(false)
      if (quiet && i >= 0) shown.value[i] = true
      if (i >= 0) ahead = window.setTimeout(() => idle(more), quiet ? 120 : 400)
    }
    addEventListener('scroll', note, { passive: true })
    ahead = window.setTimeout(() => idle(more), 1500)
    onScrollEnd = () => { removeEventListener('scroll', note); clearTimeout(ahead) }
  }
  near.observe(el)
  const view = new IntersectionObserver((all) => {
    const e = all.at(-1)
    mostly = e!.intersectionRatio >= 0.5
    if (seen === e!.isIntersecting) return
    seen = e!.isIntersecting
    cancelAnimationFrame(id)
    // (A finger scrolls the row by itself: there is nothing to do on each frame.)
    if (seen && !calm() && !lite()) { last = performance.now(); id = requestAnimationFrame(frame) }
  }, { threshold: [0, 0.5] })
  view.observe(el)
  stop = () => { removeEventListener('pointerup', lift); removeEventListener('pointercancel', lift); size.disconnect(); near.disconnect(); view.disconnect(); cancelAnimationFrame(id) }
})
onBeforeUnmount(() => { stop?.(); onScrollEnd?.() })
</script>

<template>
  <div class="py-24 sm:py-32">
    <div class="mx-auto flex max-w-[1320px] flex-wrap items-end justify-between gap-6 px-5 sm:px-10">
      <h2 class="page-title">{{ ui.set.title }} <span class="text-muted-foreground">{{ ui.set.aside }}</span></h2>
      <NuxtLink :to="doc('introduction')" class="group inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-[15px] font-semibold whitespace-nowrap text-background transition-transform active:scale-[0.97]">
        {{ ui.set.all }} <HugeiconsIcon :icon="ArrowRight02Icon" :size="17" class="transition-transform group-hover:translate-x-0.5" />
      </NuxtLink>
    </div>
    <div ref="row" data-museum role="group" :aria-label="ui.set.label" tabindex="0"
      class="mt-12 overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] focus-visible:outline-offset-[-2px]"
      @scroll.passive="place" @pointerdown="grab" @pointermove="pull" @pointerup="release" @pointercancel="release"
      @pointerenter="held = $event.pointerType === 'mouse'" @pointerleave="held = false" @focusin="focus" @focusout="blur">
      <ul class="flex w-max pl-5 sm:pl-[max(40px,calc(50vw-620px))]">
        <li v-for="(c, i) in catalog" :key="c.slug" ref="stands" class="mr-5 w-[min(460px,86vw)] shrink-0"
          :style="{ transform: laps[i] ? `translateX(${laps[i]! * lap}px)` : undefined }">
          <div :data-demo="c.hero" class="stand tile-stage flex h-[420px] items-center justify-center overflow-hidden rounded-[32px] px-5 select-none sm:h-[460px] sm:px-6">
            <template v-if="shown[i]">
              <SvelteExample v-if="framework === 'svelte'" :id="c.hero" />
              <component :is="components[c.hero]" v-else />
            </template>
          </div>
          <div class="flex justify-between gap-4 px-1 pt-5">
            <div>
              <NuxtLink :to="doc(c.slug)" class="font-display text-2xl hover:underline">{{ c.title.en }}</NuxtLink>
              <p class="mt-1 line-clamp-2 text-[15px] text-pretty text-muted-foreground">{{ c.description.en }}</p>
            </div>
            <span class="text-[15px] font-medium text-muted-foreground tabular-nums">{{ i + 1 }}</span>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.stand { cursor: grab; background: linear-gradient(#f7f7f8, #f2f2f4) }
[data-theme=dark] .stand { background: radial-gradient(90% 70% at 50% 0, color-mix(in oklab, var(--foreground) 9%, var(--stage)), var(--stage)) }
[data-museum]:active .stand { cursor: grabbing }
</style>
