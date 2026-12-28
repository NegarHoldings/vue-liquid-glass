<script setup lang="ts">
/**
 * A text that turns into another the way a GlassCounter's digits do: what was there turns away small
 * and blurred, what is new comes down after it, pulls back and springs into place. A word that stays
 * slides to where it is needed. The letters are laid over the real text, at the very places it gives
 * them, so nothing moves when they hand over to it.
 */
import { REEL } from '../components/liquid-glass/glass-counter'

const props = defineProps<{ text: string }>()
type Letter = { char: string, x: number, y: number, h: number, el?: HTMLElement }
const root = ref<HTMLElement>(), base = ref<HTMLElement>()
let letters: Letter[] = []
let layer: HTMLElement | undefined
let turn = 0

/** A pressed glass button is a little larger than it is laid out, and so is its text. */
const zoomed = () => root.value!.getBoundingClientRect().width / (parseFloat(getComputedStyle(root.value!).width) || 1) || 1
/** Every letter of the text and where it stands. */
function read(): Letter[] {
  const node = base.value?.firstChild, box = root.value!.getBoundingClientRect()
  if (!node || !box.width) return []
  const zoom = zoomed()
  const range = document.createRange()
  return [...node.textContent!].map((char, i) => {
    range.setStart(node, i)
    range.setEnd(node, i + 1)
    const r = range.getBoundingClientRect()
    return { char, x: (r.left - box.left) / zoom, y: (r.top - box.top) / zoom, h: r.height / zoom }
  })
}
/** Pairs of letters that stay: those of a word both texts have, or of the beginning two words share. */
function kept(a: string, b: string) {
  const words = (s: string) => [...s.matchAll(/\S+/g)].map(m => ({ word: m[0], at: m.index }))
  const pairs = new Map<number, number>(), from = words(a)
  let next = 0
  for (const { word, at } of words(b)) {
    for (let i = next; i < from.length; i++) {
      let same = 0
      while (same < word.length && word[same] === from[i]!.word[same]) same++
      if (same < word.length && same < 3) continue
      for (let n = 0; n < same; n++) pairs.set(at + n, from[i]!.at + n)
      next = i + 1
      break
    }
  }
  return pairs
}
function put(l: Letter) {
  const el = document.createElement('span')
  el.textContent = l.char
  el.style.cssText = `position:absolute;white-space:pre;left:${l.x}px;top:${l.y}px;height:${l.h}px;line-height:${l.h}px;will-change:transform,filter,opacity`
  layer!.append(el)
  l.el = el
  return el
}
function end() {
  layer?.remove()
  layer = undefined
  if (base.value) base.value.style.color = ''
}
let before: Letter[] = [], corner = { x: 0, y: 0 }
const place = () => root.value!.getBoundingClientRect()
watch(() => props.text, () => {
  if (!root.value) return
  before = layer ? letters : read()
  corner = place()
}, { flush: 'pre' })
watch(() => props.text, async (text, was) => {
  const mine = ++turn, now = read()
  if (!before.length || !now.length || matchMedia('(prefers-reduced-motion: reduce)').matches) { end(); return }
  if (!layer) {
    layer = document.createElement('span')
    layer.setAttribute('aria-hidden', 'true')
    layer.style.cssText = 'position:absolute;inset:0;pointer-events:none'
    root.value!.append(layer)
    base.value!.style.color = 'transparent'
  }
  // Another text is another width, and the box may have moved for it: the old letters stay where they were seen.
  const here = place(), zoom = zoomed(), dx = (corner.x - here.x) / zoom, dy = (corner.y - here.y) / zoom
  for (const el of [...layer.children] as HTMLElement[]) {
    for (const a of el.getAnimations()) { a.commitStyles(); a.cancel() }
    el.style.left = parseFloat(el.style.left) + dx + 'px'
    el.style.top = parseFloat(el.style.top) + dy + 'px'
    if (!before.some(l => l.el === el)) el.remove()
  }
  before.forEach(l => { l.x += dx; l.y += dy })
  const pairs = kept(was, text), stay = new Set(pairs.values()), all: Animation[] = []
  const side = (y: number) => `translateY(${y}em) scale(${REEL.sideScale})`
  before.forEach((l, i) => {
    const el = l.el ?? put(l)
    if (stay.has(i) || !l.char.trim()) { if (!stay.has(i)) el.remove(); return }
    const out = el.animate({ transform: side(REEL.sideOffset), filter: 'blur(0.1em)', opacity: 0 }, { duration: 200, delay: i * 7, easing: 'cubic-bezier(0.4,0,0.8,0.6)', fill: 'forwards' })
    out.finished.then(() => el.remove(), () => {})
  })
  now.forEach((l, i) => {
    const old = pairs.has(i) ? before[pairs.get(i)!] : undefined
    if (old?.el) {
      const el = l.el = old.el
      all.push(el.animate({ left: l.x + 'px', top: l.y + 'px', transform: 'none', filter: 'blur(0)', opacity: 1 }, { duration: 330, delay: 100, easing: 'cubic-bezier(0.4,0,0.2,1)', fill: 'forwards' }))
      return
    }
    if (!l.char.trim()) return
    const el = put(l)
    all.push(el.animate([
      { offset: 0, transform: side(-REEL.sideOffset), filter: 'blur(0.1em)', opacity: 0, easing: 'cubic-bezier(0.2,0.6,0.4,1)' },
      { offset: 0.36, transform: `translateY(0.03em) scale(${REEL.anticScale})`, filter: `blur(${REEL.centerBlur}em)`, opacity: 0.9, easing: 'ease-in-out' },
      { offset: 0.62, transform: `translateY(0) scale(${REEL.landPeak})`, filter: 'blur(0)', opacity: 1, easing: 'ease-in-out' },
      { offset: 1, transform: 'none', filter: 'blur(0)', opacity: 1 },
    ], { duration: REEL.landDur, delay: 130 + i * 20, fill: 'both' }))
  })
  letters = now
  await Promise.allSettled(all.map(a => a.finished))
  if (mine === turn) end()
}, { flush: 'post' })
onBeforeUnmount(end)
</script>

<template><span ref="root" class="relative inline-block"><span ref="base">{{ text }}</span></span></template>
