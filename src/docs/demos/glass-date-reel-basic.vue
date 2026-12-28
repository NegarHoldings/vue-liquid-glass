<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import { createDateInputController } from '@ui-sdk/vue/date-input'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassDateReel } from '@/components/liquid-glass/glass-date-reel'

const label = useId()
const send = createDateInputController()
const value = ref<string | null>(null)
const pad = (n: number) => String(n).padStart(2, '0')
/** Nine o'clock, this many days from now. */
function at(days: number, hour = 9) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(hour)}:00`
}
const nextMonday = () => (8 - new Date().getDay()) % 7 || 7
// Set once a reel has come to rest, so only in the browser.
const when = computed(() => {
  if (!value.value) return ''
  const lang = document.documentElement.lang || undefined
  return new Date(value.value).toLocaleString(lang, {
    weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit',
  })
})
</script>

<template>
  <div class="flex h-[26rem] w-full max-w-xl flex-col items-center justify-center gap-5">
    <span :id="label" class="sr-only">
      Send at
    </span>
    <GlassDateReel :aria-labelledby="label" :controller="send" :default-value="at(1)" :minute-step="5" @value-change="value = $event" />
    <div class="flex flex-wrap justify-center gap-2">
      <GlassButton size="sm" material="tinted" class="bg-orange-500 text-white" @click="send.setValue(at(0, Math.min(23, new Date().getHours() + 1)))">
        In an hour
      </GlassButton>
      <GlassButton size="sm" surface="liquid" @click="send.setValue(at(1))">
        Tomorrow, 9:00
      </GlassButton>
      <GlassButton size="sm" material="tinted" class="bg-purple-600 text-white" @click="send.setValue(at(nextMonday()))">
        Monday, 9:00
      </GlassButton>
    </div>
    <p aria-live="polite" class="h-5 text-sm text-neutral-500 tabular-nums dark:text-neutral-400">{{ when }}</p>
  </div>
</template>
