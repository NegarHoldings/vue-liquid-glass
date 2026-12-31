<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Download01Icon } from '@hugeicons/core-free-icons'
import { useSite } from './useSite'

defineProps<{ archive: string }>()
const { doc, framework } = useSite()
</script>

<template>
  <a v-if="archive" :href="archive" download class="chrome-button bg-foreground px-4 py-2 text-background hover:bg-foreground/80">
    <HugeiconsIcon :icon="Download01Icon" :size="16" /> Download {{ framework === 'vue' ? 'Vue' : 'Svelte' }} package (.tgz)
  </a>
  <NuxtLink v-else :to="doc('installation')" class="chrome-button bg-foreground px-4 py-2 text-background hover:bg-foreground/80">
    Build a local package
  </NuxtLink>
</template>
