<script setup lang="ts">
/** Vue or Svelte: the same page of the other one's docs. */
import { frameworks } from './frameworks'
import { useSite } from './useSite'

defineProps<{ slug: string }>()
const { ui, doc, framework } = useSite()
</script>

<template>
  <nav :aria-label="ui.docs.frameworks" class="grid grid-cols-2 gap-0.5 rounded-xl bg-muted p-0.5 text-ui">
    <NuxtLink v-for="f in frameworks.filter(f => f.id)" :key="f.name" :to="doc(slug, f.id)" :aria-current="f.id === framework ? 'true' : undefined"
      class="flex h-8 items-center justify-center gap-2 rounded-[10px] px-3 transition-colors duration-150"
      :class="f.id === framework ? 'bg-background font-medium shadow-xs dark:bg-foreground/10' : 'text-muted-foreground hover:text-foreground'">
      <svg viewBox="0 0 24 24" aria-hidden="true" class="size-3.5 shrink-0 fill-current"><path :d="f.mark" /></svg>{{ f.name }}
    </NuxtLink>
  </nav>
</template>
