<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ChevronRightIcon } from '@hugeicons/core-free-icons'
import { catalog, guides } from '../docs/catalog'
import { useSite } from './useSite'
import { version } from '../../package.json'
import { minorOf, rootOf } from './i18n'
import { frameworks } from './frameworks'
import FrameworkSwitch from './FrameworkSwitch.vue'
import PageBadge from './PageBadge.vue'

defineProps<{ slug: string }>()
const { ui, locale, doc, changelog, resource, framework } = useSite()
const list = ref<HTMLElement>()
const scroll = useState('sidebar-scroll', () => 0)
onMounted(() => {
  const nav = list.value
  if (!nav?.clientHeight) return
  nav.scrollTop = scroll.value
  const item = nav.querySelector<HTMLElement>('[aria-current=page]')
  if (item && (item.offsetTop < nav.scrollTop || item.offsetTop + item.offsetHeight > nav.scrollTop + nav.clientHeight))
    nav.scrollTop = item.offsetTop - nav.clientHeight / 2
})
onBeforeUnmount(() => {
  if (list.value?.clientHeight) scroll.value = list.value.scrollTop
})
</script>

<template>
  <aside class="sticky top-16 hidden h-[calc(100dvh-4rem)] w-[248px] flex-col self-start px-4 py-8 lg:flex">
    <FrameworkSwitch :slug="slug === 'changelog' ? 'introduction' : slug" class="mb-6 shrink-0" />
    <nav ref="list" :aria-label="ui.nav.docs" class="relative flex min-h-0 flex-1 flex-col gap-7 scroll-area overflow-y-auto overscroll-contain text-ui [scrollbar-gutter:stable]">
      <div v-for="(group, i) in [guides, catalog]" :key="i" class="flex flex-col gap-0.5">
        <p class="pb-2 pl-3 text-caption font-medium text-muted-foreground">{{ i ? ui.nav.components : 'Get started' }}</p>
        <NuxtLink v-for="item in group" :key="item.slug" :to="doc(item.slug)" class="sidebar-link" :class="{ selected: slug === item.slug }">
          <span class="truncate">{{ item.title[locale] }}</span>
          <PageBadge v-if="i" :slug="item.slug" class="ml-auto" />
        </NuxtLink>
      </div>
      <div class="flex flex-col gap-0.5">
        <p class="pb-2 pl-3 text-caption font-medium text-muted-foreground">{{ ui.docs.resources }}</p>
        <NuxtLink :to="changelog" class="sidebar-link" :class="{ selected: slug === 'changelog' }">{{ ui.changelog.title }}</NuxtLink>
        <a :href="resource(rootOf(framework) + '/llms.txt')" class="sidebar-link font-mono text-caption">llms.txt</a>
        <a v-for="f in frameworks.filter(f => f.href)" :key="f.name" :href="f.href" class="sidebar-link">{{ f.name }}<span class="ml-auto text-micro">{{ ui.docs.original }} ↗</span></a>
      </div>
    </nav>
    <NuxtLink :to="changelog" class="mt-4 flex min-h-9 shrink-0 items-center gap-2 rounded-xl border border-border bg-surface px-3 py-1.5 text-ui font-medium transition-colors hover:bg-muted">
      <span class="size-1.5 rounded-full bg-kind-new" />
      <span class="flex min-w-0 grow flex-wrap items-center justify-between gap-x-2 whitespace-nowrap">
        {{ ui.nav.whatsNew }}
        <span class="font-mono text-micro text-muted-foreground">v{{ minorOf(version) }}</span>
      </span>
      <HugeiconsIcon :icon="ChevronRightIcon" :size="14" class="text-muted-foreground" />
    </NuxtLink>
  </aside>
</template>

<style scoped>
@reference "../styles.css";
.sidebar-link {
  @apply flex h-8 items-center gap-2 rounded-lg pr-2 pl-3 text-muted-foreground transition-colors duration-150 hover:bg-muted/60 hover:text-foreground focus-visible:outline-offset-[-2px] motion-reduce:transition-none;
}
.sidebar-link.selected { @apply bg-muted font-medium text-foreground }
</style>
