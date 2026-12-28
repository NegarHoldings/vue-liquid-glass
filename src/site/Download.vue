<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Download01Icon } from '@hugeicons/core-free-icons'
import { useSite } from './useSite'

const { link } = useSite()
const { archive } = useRuntimeConfig().public
</script>

<template>
  <a v-if="archive" :href="archive" download class="chrome-button bg-foreground px-4 py-2 text-background hover:bg-foreground/80">
    <HugeiconsIcon :icon="Download01Icon" :size="16" /> Download Vue package (.tgz)
  </a>
  <NuxtLink v-else :to="link('/docs/installation')" class="chrome-button bg-foreground px-4 py-2 text-background hover:bg-foreground/80">
    Build a local package
  </NuxtLink>
</template>
