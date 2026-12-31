<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ChevronDownIcon } from '@hugeicons/core-free-icons'
import { newsOf } from '../docs/changelog'
import { svelteText } from '../docs/svelte-text'
import InlineText from './InlineText.vue'
import KindPill from './KindPill.vue'
import { useSite } from './useSite'

// A component's latest change on one line. With more behind it, the line opens to the earlier ones.
const props = defineProps<{ slug: string }>()
const { ui, locale, changelog, framework } = useSite()
const say = (text: string) => framework.value === 'svelte' ? svelteText(text) : text
const news = computed(() => newsOf(props.slug).filter(({ change }) => change.kind))
const all = computed(() => changelog.value + '?c=' + props.slug)
</script>

<template>
  <component :is="news.length > 1 ? 'details' : 'div'" v-if="news.length" data-news class="disclose group rounded-xl border border-border bg-surface">
    <component :is="news.length > 1 ? 'summary' : 'div'" class="flex min-h-11 list-none items-center gap-2.5 rounded-xl px-3 py-1.5 text-ui"
      :class="{ 'cursor-pointer transition-colors duration-150 hover:bg-muted/60': news.length > 1 }">
      <span class="min-w-0 truncate font-medium">{{ ui.docs.whatsNewHere }}</span>
      <KindPill :kind="news[0]!.change.kind!" />
      <span class="shrink-0 font-mono text-micro text-muted-foreground">v{{ news[0]!.version }}</span>
      <span class="min-w-0 flex-1 truncate text-muted-foreground max-sm:hidden"><InlineText :text="say(news[0]!.change[locale])" /></span>
      <HugeiconsIcon v-if="news.length > 1" :icon="ChevronDownIcon" class="ml-auto size-3.5 shrink-0 text-muted-foreground group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200" />
      <NuxtLink v-else :to="all" class="link ml-auto shrink-0 text-caption underline decoration-border-strong underline-offset-4"><span class="max-sm:sr-only">{{ ui.docs.allChanges }} </span>→</NuxtLink>
    </component>
    <ol v-if="news.length > 1" class="flex flex-col gap-2.5 border-t border-border px-3 py-3">
      <!-- The newest change heads the list on phones, where the summary hides its text. -->
      <li v-for="({ version, change }, i) in news" :key="change.en" class="grid grid-cols-[84px_minmax(0,1fr)] items-baseline gap-3 text-ui" :class="{ 'sm:hidden': !i }">
        <span class="font-mono text-caption text-muted-foreground">{{ 'v' + version }}</span>
        <span class="leading-relaxed text-muted-foreground"><KindPill :kind="change.kind!" class="mr-2" /><InlineText :text="say(change[locale])" /></span>
      </li>
      <li><NuxtLink :to="all" class="link text-caption underline decoration-border-strong underline-offset-4">{{ ui.docs.allChanges }} →</NuxtLink></li>
    </ol>
  </component>
</template>
