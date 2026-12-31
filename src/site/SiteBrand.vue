<script setup lang="ts">
import { version } from '../../package.json'
import { minorOf } from './i18n'
import { homeOf, ICONS, iconURL } from './i18n'
import { useSite } from './useSite'

defineProps<{ footer?: boolean }>()
const { changelog, link, framework } = useSite()
const { baseURL } = useRuntimeConfig().app
</script>

<template>
  <div class="flex w-fit shrink-0 items-center gap-2.5 whitespace-nowrap">
    <NuxtLink :to="link(homeOf(framework))" class="flex items-center gap-2 rounded font-display leading-none [word-spacing:0.1em] text-foreground"
      :class="footer ? 'text-2xl' : 'text-lg'">
      <img :src="iconURL(baseURL, ICONS[framework].small)" alt="" width="40" height="40" class="shrink-0" :class="footer ? 'size-11' : 'size-8'">
      <span>Liquid Glass</span>
    </NuxtLink>
    <NuxtLink v-if="!footer" :to="changelog" class="link hidden h-5 items-center rounded-full border border-border px-2 text-micro min-[420px]:flex">
      v{{ minorOf(version) }} Beta
    </NuxtLink>
  </div>
</template>
