<script setup lang="ts">
import { svelteText } from '../docs/svelte-text'
import { KINDS, type Release } from '../docs/changelog'
import { catalog } from '../docs/content'
import InlineText from './InlineText.vue'
import KindPill from './KindPill.vue'
import { useSite } from './useSite'

// One release: its name, its day, a line about it and its changes by kind.
const props = defineProps<{ release: Release; label?: string; latest?: boolean; patch?: boolean }>()
const { ui, locale, doc, framework } = useSite()
const say = (text: string) => framework.value === 'svelte' ? svelteText(text) : text
const page = (slug?: string) => catalog.find(p => p.slug === slug)
const groups = computed(() => [...KINDS, undefined]
  .map(kind => ({ kind, changes: props.release.changes.filter(change => change.kind === kind) })).filter(group => group.changes.length))
const day = computed(() => props.release.date && new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  .format(new Date(props.release.date)))
</script>

<template>
  <div>
    <div class="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <component :is="patch ? 'h3' : 'h2'" class="font-semibold tracking-[-0.02em]" :class="patch ? 'text-lead' : 'text-title'">
        <a :href="'#v' + release.version" class="tabular-nums">{{ label ?? 'v' + release.version }}</a>
      </component>
      <time v-if="day" :datetime="release.date" class="text-ui text-muted-foreground">{{ day }}</time>
      <span v-if="latest" class="inline-flex h-5 items-center gap-1.5 rounded-full bg-foreground px-2 text-micro font-medium text-background"><span class="size-1.5 rounded-full bg-kind-new" />{{ ui.changelog.latest }}</span>
    </div>
    <p v-if="release.title" class="max-w-[60ch] leading-relaxed text-pretty" :class="patch ? 'mt-1.5 text-body-sm text-muted-foreground' : 'mt-2 text-body text-foreground/80'">{{ release.title[locale] }}</p>
    <div class="flex flex-col gap-5" :class="patch ? 'mt-4' : 'mt-6'">
      <div v-for="group in groups" :key="group.kind ?? 'other'" class="flex flex-col gap-2.5">
        <KindPill v-if="group.kind" :kind="group.kind" size="lg" />
        <ul class="flex flex-col gap-2">
          <li v-for="change in group.changes" :key="change.en" class="relative max-w-[68ch] pl-[18px] text-body leading-[1.65] text-pretty text-muted-foreground before:absolute before:top-[0.72em] before:left-[3px] before:size-[5px] before:rounded-full before:bg-border-strong">
            <NuxtLink v-if="page(change.page)" :to="doc(change.page!)" class="press mr-1.5 inline-flex h-6 items-center rounded-full border border-border px-2.5 text-ui text-foreground hover:bg-muted">{{ page(change.page)!.title[locale] }}</NuxtLink>
            <InlineText :text="say(change[locale])" />
            <span v-if="change.vue && framework === 'vue'" class="ml-1.5 font-mono text-micro text-faint">Vue</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
