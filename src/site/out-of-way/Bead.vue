<script setup lang="ts">
import type { GlassOptics } from '../../components/liquid-glass/glass-layer'
/**
 * A glass bead on a spring that writes its own way onto moving paper. Whatever the visitor does on
 * the page sets it going. Once it hangs still the paper stops, nothing is drawn any more, and the
 * count beside it, of the page's real WebGL draws, says 0.
 */
import { GlassCard } from '../../components/liquid-glass/glass-card'
import { lite } from '../lite'
import { playBead, wakeSound } from '../sound'
import { calm, clamp, useSeen } from './kit'

/** The line's height in the card, and how far the bead may go from it. */
const LINE = 214, REACH = 82
/** Where the bead hangs, across the card. */
const AT = 0.7
const SPEED = 170
/** The bead is a small lens: a card's own rim is made for a card's size, and on something this small it tears the line. */
const BEAD: GlassOptics = {
  bendMode: 'bezel', bendDepth: 0.5, refraction: 0.9, dispersion: 0.35, zoom: 1.25, rimShine: 0.9,
  borderColor: '#0a1428', borderAlpha: 0.2, borderWidth: 1,
  dark: { borderColor: '#ffffff', borderAlpha: 0.26, outlineAlpha: 0 },
}
const root = ref<HTMLElement>(), canvas = ref<HTMLCanvasElement>(), bead = ref<HTMLElement>()
/** The bead moves, so its glass has to read the paper again and again. */
const moving = ref(false)
const busy = ref(false)
const rate = ref(0)
let y = 0, v = 0, held = false, pace = 0, run = 0, still = 9, last = 0, id = 0
let trail: [number, number][] = []
let drawn: number[] = []
/** With reduced motion it moves only when the bead itself is flicked. */
let quiet = false
let colour = '#fff'
/** It is heard only once the bead itself was touched, until it rests or is out of sight. */
let sound: ReturnType<typeof playBead>
let seen = false
function hear() {
  wakeSound()
  sound ??= playBead()
}
function hush() {
  sound?.end()
  sound = undefined
}
const away = () => { if (document.hidden) hush() }

/** A swing that has died away: what the paper shows before anything has happened. */
function before() {
  trail = []
  for (let x = -1100; x <= 0; x += 4) {
    const s = (x + 620) / SPEED
    trail.push([x, s < 0 ? 0 : -74 * Math.exp(-1.5 * s) * Math.sin(s * 10.5)])
  }
}
function paint() {
  const c = canvas.value
  if (!c) return
  const d = Math.min(lite() ? 1.5 : 2, devicePixelRatio), w = c.clientWidth, h = c.clientHeight, g = c.getContext('2d')!, head = w * AT
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d) }
  g.setTransform(d, 0, 0, d, 0, 0)
  g.clearRect(0, 0, w, h)
  g.strokeStyle = colour
  g.lineWidth = 1
  // The paper. Every fifth line is stronger, and one of the strong ones is the line at rest.
  const lines = (strong: boolean) => {
    g.beginPath()
    for (let n = Math.floor((run - head) / 20); n * 20 - run + head < w; n++) if ((n % 5 === 0) === strong) { const x = n * 20 - run + head; g.moveTo(x, 0); g.lineTo(x, h) }
    for (let n = -Math.ceil(LINE / 20); LINE + n * 20 < h; n++) if ((n % 5 === 0) === strong) { g.moveTo(0, LINE + n * 20); g.lineTo(w, LINE + n * 20) }
    g.globalAlpha = strong ? 0.085 : 0.035
    g.stroke()
  }
  lines(false)
  lines(true)
  const line = () => {
    g.beginPath()
    trail.forEach(([p, q], i) => {
      const x = p - run + head, next = trail[i + 1]
      if (!i) g.moveTo(x, LINE + q)
      else if (next) g.quadraticCurveTo(x, LINE + q, (x + next[0] - run + head) / 2, LINE + (q + next[1]) / 2)
      else g.lineTo(head, LINE + y)
    })
    g.stroke()
  }
  g.lineJoin = g.lineCap = 'round'
  const ink = (from: string, to: string) => { const s = g.createLinearGradient(0, 0, head, 0); s.addColorStop(0, 'transparent'); s.addColorStop(0.35, from); s.addColorStop(0.72, from); s.addColorStop(1, to); return s }
  const warm = clamp(pace)
  if (warm > 0.01) {
    g.globalAlpha = 0.7 * warm
    g.lineWidth = 2.5
    g.strokeStyle = ink('transparent', '#3291ff')
    // (The blur is the dearest thing in the picture.)
    if (!lite()) { g.shadowColor = '#3291ff'; g.shadowBlur = 14 * d }
    line()
    g.shadowBlur = 0
  }
  g.globalAlpha = 1
  g.lineWidth = 2.5
  g.strokeStyle = ink(colour, `color-mix(in srgb, #3291ff ${Math.round(warm * 100)}%, ${colour})`)
  line()
  g.fillStyle = `color-mix(in srgb, #3291ff ${Math.round(warm * 100)}%, ${colour})`
  g.beginPath()
  g.arc(head, LINE + y, 5, 0, 7)
  g.fill()
  if (bead.value) bead.value.style.transform = `translateY(${y}px)`
}
function frame(now: number) {
  const s = Math.min(0.034, (now - last) / 1000)
  last = now
  while (drawn.length && now - drawn[0]! > 500) drawn.shift()
  if (moving.value) {
    const was = y
    if (!held) for (let n = 0; n < 4; n++) { v += (-118 * y - 2.7 * v) * s / 4; y += v * s / 4 }
    if (Math.abs(y) > REACH) { y = Math.sign(y) * REACH; v *= -0.4 }
    if (!held && Math.abs(y) < 0.5 && Math.abs(v) < 7) { y = v = 0; still += s }
    else still = 0
    if (sound) {
      const swift = clamp(Math.abs(y - was) / Math.max(s, 0.004) / 900)
      sound.move(swift)
      if (was * y < 0 || (was && !y)) sound.pass(swift, y < was)
      if (still) hush()
    }
    // A moment of flat line, then the paper runs out.
    pace += ((still < 0.7 ? 1 : 0) - pace) * Math.min(1, s * (still < 0.7 ? 9 : 3.2))
    run += SPEED * pace * s
    trail.push([run, y])
    while (trail.length > 2 && trail[1]![0] < run - canvas.value!.clientWidth) trail.shift()
    if (still > 0.7 && pace < 0.012) { pace = 0; moving.value = false }
    paint()
  }
  if (Math.floor(now / 200) !== Math.floor((now - s * 1000) / 200)) rate.value = Math.round(drawn.length * 2)
  busy.value = moving.value || drawn.length > 0
  if (busy.value) id = requestAnimationFrame(frame)
  else { rate.value = 0; id = 0 }
}
function wake() { if (!id) { last = performance.now(); id = requestAnimationFrame(frame) } }
function kick(speed: number) {
  still = 0
  v += speed
  moving.value = true
  wake()
}
/** Something was touched elsewhere on the page. */
const touched = (e: Event) => { if (!quiet && !held && !bead.value?.contains(e.target as Node) && !(e as KeyboardEvent).repeat) kick(v > 0 ? 480 : -480) }

let grip = 0, speed = 0, at = 0, from = 0, pulled = false
function grab(e: PointerEvent) {
  if (e.button) return
  held = true
  hear()
  grip = e.clientY - y
  from = e.clientY
  pulled = false
  speed = 0
  at = e.timeStamp
  bead.value!.setPointerCapture(e.pointerId)
  still = 0
  moving.value = true
  wake()
}
function drag(e: PointerEvent) {
  if (!held) return
  pulled ||= Math.abs(e.clientY - from) > 3
  const to = clamp(e.clientY - grip, -REACH, REACH), dt = Math.max(4, e.timeStamp - at) / 1000
  speed = speed * 0.5 + (to - y) / dt * 0.5
  at = e.timeStamp
  y = to
}
function drop(e: PointerEvent) {
  if (!held) return
  held = false
  hear() // (A finger may make a sound only as it lifts.)
  // A tap is a flick too.
  v = !pulled ? -640 : e.timeStamp - at > 90 ? 0 : clamp(speed, -1100, 1100)
}

let stop: (() => void) | undefined
onMounted(() => {
  quiet = calm()
  before()
  const look = () => { colour = getComputedStyle(canvas.value!).color; paint() }
  look()
  const size = new ResizeObserver(paint)
  size.observe(canvas.value!)
  const theme = new MutationObserver(() => setTimeout(look, 60))
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
  const view = new IntersectionObserver(([e]) => { seen = e!.isIntersecting; if (!seen) hush() })
  view.observe(root.value!)
  // (On a weak device a finger that scrolls the page would set it going each time.)
  const on = (e: Event) => { if (seen && !lite()) touched(e) }
  addEventListener('pointerdown', on)
  addEventListener('keydown', on)
  document.addEventListener('visibilitychange', away)
  const proto = typeof WebGL2RenderingContext === 'undefined' ? undefined : WebGL2RenderingContext.prototype
  const names = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced'] as const
  const own = names.map(n => proto?.[n])
  if (proto) names.forEach((n, i) => { Object.assign(proto, { [n](this: WebGL2RenderingContext, ...a: unknown[]) { if (seen) { drawn.push(performance.now()); wake() } return (own[i] as (...a: unknown[]) => void).apply(this, a) } }) })
  stop = () => {
    hush()
    document.removeEventListener('visibilitychange', away)
    size.disconnect(); theme.disconnect(); view.disconnect()
    removeEventListener('pointerdown', on); removeEventListener('keydown', on)
    if (proto) names.forEach((n, i) => Object.assign(proto, { [n]: own[i] }))
    cancelAnimationFrame(id)
  }
})
useSeen(root, () => setTimeout(() => { if (!quiet && !lite()) kick(-620) }, 300))
onBeforeUnmount(() => stop?.())
</script>

<template>
  <div ref="root" class="absolute inset-x-0 top-0 h-[340px]">
    <canvas ref="canvas" aria-hidden="true" class="paper absolute inset-0 size-full" />
    <div class="pointer-events-none absolute inset-x-8 top-8 flex items-start justify-between md:inset-x-10 md:top-9">
      <p class="flex items-center gap-2 text-[15px] font-medium"><i class="size-2 rounded-full transition-colors duration-300" :class="busy ? 'bg-[#3291ff]' : 'bg-muted-foreground/50'" />{{ busy ? 'Drawing' : 'At rest' }}</p>
      <p class="text-right"><b class="block font-display text-[40px] leading-none font-normal tabular-nums">{{ rate }}</b><span class="mt-1 text-muted-foreground block text-[13px]">draws a second</span></p>
    </div>
    <div ref="bead" role="button" tabindex="0" aria-label="Flick the bead" class="absolute -mt-9 -ml-9 size-[72px] cursor-grab touch-none rounded-full select-none active:cursor-grabbing" :style="{ left: AT * 100 + '%', top: LINE + 'px' }"
      @pointerdown="grab" @pointermove="drag" @pointerup="drop" @pointercancel="drop" @keydown.enter.space.up.prevent="hear(); kick(-640)" @keydown.down.prevent="hear(); kick(640)">
      <GlassCard :live="moving" :tint="0" :blur="0" :optics="BEAD" class="size-full rounded-[36px]"><span aria-hidden="true" class="round absolute inset-0 rounded-full" /></GlassCard>
    </div>
  </div>
</template>
<style scoped>
/* The body of the bead: light from above, its own shade below. */
.round { box-shadow: inset 0 -9px 14px -6px rgb(10 25 60 / 0.16), inset 0 5px 9px -3px #fff; background: radial-gradient(closest-side at 34% 20%, rgb(255 255 255 / 0.9), transparent 62%) }
[data-theme=dark] .round { box-shadow: inset 0 -9px 14px -8px rgb(255 255 255 / 0.22), inset 0 6px 10px -7px rgb(255 255 255 / 0.4); background: radial-gradient(closest-side at 34% 18%, rgb(255 255 255 / 0.13), transparent 70%) }
.paper { color: var(--foreground); mask-image: linear-gradient(#000 62%, transparent) }</style>
