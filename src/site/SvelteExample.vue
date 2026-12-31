<script setup lang="ts">
/** A Svelte example on this Vue page. Its HTML comes with the page, and Svelte takes it over from there. */
import { useSvelteKit } from './svelte-kit'

const props = defineProps<{ id: string }>()
const load = useSvelteKit()
// (Only the server has it: in the browser the place keeps what it came with, or starts empty.)
const html = import.meta.server ? useNuxtApp().$svelteHtml?.(props.id) : undefined
const place = ref<HTMLElement>()
let gone = false
let stop: (() => void) | undefined
onMounted(async () => {
  const { show } = await load()
  if (gone) return
  const end = await show(props.id, place.value!)
  if (gone) end()
  else stop = end
})
onBeforeUnmount(() => {
  gone = true
  stop?.()
})
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -->
  <div ref="place" data-svelte-example class="contents" data-allow-mismatch v-html="html" />
</template>
