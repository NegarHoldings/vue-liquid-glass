<script setup lang="ts">
/** Tabs and the keys that move them. Shows itself once when it comes into view, then waits for the visitor. */
import { GlassTabs } from '../../components/liquid-glass/glass-tabs'
import { lite } from '../lite'
import { calm, useSeen, wait } from './kit'
const options = [{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]
const days = options.map(o => o.value), day = ref('day'), down = ref(''), root = ref<HTMLElement>()
let mine = false, gone = false
async function press(key: string) {
  down.value = key
  const at = days.indexOf(day.value) + (key === '→' ? 1 : -1)
  day.value = days[(at + 3) % 3]!
  await wait(170)
  down.value = ''
}
useSeen(root, async () => {
  if (calm() || lite()) return
  for (const key of ['→', '→', '←']) { await wait(800); if (mine || gone) return; await press(key) }
})
const real = (e: KeyboardEvent) => { const k = { ArrowLeft: '←', ArrowRight: '→' }[e.key]; mine = true; if (k) down.value = k }
onBeforeUnmount(() => { gone = true })
</script>
<template>
  <div ref="root" class="flex flex-col items-center gap-8" @pointerdown="mine = true" @keydown="real" @keyup="down = ''">
    <GlassTabs v-model="day" size="lg" aria-label="Range" :options="options" />
    <div class="flex gap-2.5"><button v-for="k in ['←', '→']" :key="k" tabindex="-1" :aria-label="k === '←' ? 'Left arrow key' : 'Right arrow key'" class="cap" :class="{ down: down === k }" @click="press(k)">{{ k }}</button></div>
  </div>
</template>
<style scoped>
.cap { width: 56px; height: 52px; border-radius: 15px; border: 1px solid var(--border-strong); background: var(--background); font-size: 19px; box-shadow: 0 4px 0 var(--border-strong); transition: transform 110ms, box-shadow 110ms }
.cap.down, .cap:active { transform: translateY(4px); box-shadow: 0 0 0 var(--border-strong); background: var(--foreground); color: var(--background) }
</style>
