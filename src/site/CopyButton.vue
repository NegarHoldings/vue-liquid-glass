<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { CheckIcon, CopyIcon } from '@hugeicons/core-free-icons'
import { useSite } from './useSite'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ text?: string; url?: string }>()
const { ui } = useSite()
const copied = ref(false)
let timer: ReturnType<typeof setTimeout>
async function copy() {
  const text = props.url ? await $fetch<string>(props.url, { responseType: 'text' }) : props.text
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => { copied.value = false }, 1800)
  } catch {
    if (props.url) window.location.assign(props.url)
    else window.prompt(ui.value.code.copy, text)
  }
}
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <button v-if="url" type="button" v-bind="$attrs" class="px-2.5" @click="copy">
    <HugeiconsIcon :icon="copied ? CheckIcon : CopyIcon" :size="14" /> {{ copied ? ui.code.copied : ui.docs.copyPage }}
  </button>
  <!-- The button keeps its name. A screen reader hears "Copied" from the status after it. -->
  <button v-else type="button" v-bind="$attrs" :aria-label="ui.code.copy" class="flex size-7 shrink-0 items-center justify-center rounded-md text-foreground/80 transition-colors duration-150 hover:bg-muted hover:text-foreground" @click="copy">
    <HugeiconsIcon :icon="copied ? CheckIcon : CopyIcon" :size="14" aria-hidden="true" />
  </button>
  <span v-if="!url" role="status" class="sr-only">{{ copied ? ui.code.copied : '' }}</span>
</template>
