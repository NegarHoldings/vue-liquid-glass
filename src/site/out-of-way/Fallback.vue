<script setup lang="ts">
/** A glass button that can be put in the look it has without WebGL2, and back. */
import { h } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { PlayIcon } from '@hugeicons/core-free-icons'
import { GlassButton } from '../../components/liquid-glass/glass-button'
import { getGlassEngine } from '../../components/liquid-glass/engine'
import { Switch } from '../../components/liquid-glass/controls/Switch'

const on = ref(true)
/** This browser draws no glass with WebGL: there is nothing to switch on. */
const none = ref(false)
onMounted(() => { if (!getGlassEngine()) { none.value = true; on.value = false } })
const root = ref<HTMLElement>()
watch(on, glass => root.value?.querySelector('[data-glass-host]')?.toggleAttribute('data-glass-ready', glass))
</script>

<template>
  <div class="flex flex-col items-center gap-9"><div class="relative"><slot /><div ref="root" class="relative" :class="{ plain: !on }"><GlassButton size="xl" :icon="h(HugeiconsIcon, { icon: PlayIcon })" icon-position="start">Play</GlassButton></div></div><Switch v-model="on" :disabled="none" label="WebGL2" class="relative" /></div>
</template>

<style scoped>.plain :deep(canvas) { display: none !important }</style>
