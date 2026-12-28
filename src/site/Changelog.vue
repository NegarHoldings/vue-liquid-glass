<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ChevronDownIcon, ChevronRightIcon, FileTextIcon } from '@hugeicons/core-free-icons'
import { minorOf } from './i18n'
import { KINDS, releases, type Change, type Kind, type Release } from '../docs/changelog'
import { catalog } from '../docs/content'
import Choice from './Choice.vue'
import DocsSidebar from './DocsSidebar.vue'
import ReleaseNotes from './ReleaseNotes.vue'
import TableOfContents from './TableOfContents.vue'
import { useSite } from './useSite'

// Every version on one rail, as on Liquid Glass UI's own changelog. The latest shows its notes. Its patch
// releases, and older versions, are folded under it. A filtered list is flat.
const { ui, locale, resource } = useSite()
const route = useRoute()
const router = useRouter()
const kind = ref<Kind | 'all'>('all')
const component = ref('')
// The page is built without a query, so the filters in the address are read once it is in the browser.
onMounted(() => watch(() => route.query, ({ c, kind: k }) => {
  component.value = catalog.some(p => p.slug === c) ? String(c) : ''
  kind.value = KINDS.find(name => name === k) ?? 'all'
}, { immediate: true }))
function set(c: string, k: Kind | 'all') {
  void router.replace({ query: { ...(c && { c }), ...(k !== 'all' && { kind: k }) } })
}
const chosenKind = computed({ get: () => kind.value, set: k => set(component.value, k) })
const chosenComponent = computed({ get: () => component.value, set: c => set(c, kind.value) })
const filtering = computed(() => kind.value !== 'all' || !!component.value)

const about = (change: Change) => !component.value || change.page === component.value || !!change.also?.includes(component.value)
const scoped = computed(() => releases.flatMap(release => release.changes).filter(about))
const count = (k: string) => k === 'all' ? scoped.value.length : scoped.value.filter(change => change.kind === k).length
const total = releases.reduce((sum, release) => sum + release.changes.length, 0)
const shown = computed(() => releases
  .map(release => ({ ...release, changes: release.changes.filter(change => about(change) && (kind.value === 'all' || change.kind === kind.value)) }))
  .filter(release => release.changes.length))
const groups = computed(() => {
  const out: { minor: string; releases: Release[] }[] = []
  for (const release of shown.value) {
    const minor = minorOf(release.version)
    if (out.at(-1)?.minor === minor) out.at(-1)!.releases.push(release)
    else out.push({ minor, releases: [release] })
  }
  return out
})
const toc = computed(() => filtering.value
  ? shown.value.map((release): [string, string] => ['v' + release.version, 'v' + release.version])
  : groups.value.map(({ minor, releases: list }, i): [string, string] => ['v' + (i ? minor : list.at(-1)!.version), 'v' + minor]))
const say = (words: { one: string; many: string }, n: number) => n === 1 ? words.one : words.many.replace('{n}', String(n))
const day = (date: string, month: 'long' | 'short' = 'short') =>
  new Intl.DateTimeFormat('en-GB', { day: 'numeric', month, year: 'numeric', timeZone: 'UTC' }).format(new Date(date))
function span(list: Release[]) {
  const [first, last] = [list[0]!.date, list.at(-1)!.date]
  return !first || !last ? '' : ' · ' + (first === last ? day(first, 'long') : day(last) + ' – ' + day(first))
}
const summary = '-ml-2 flex cursor-pointer list-none flex-wrap items-baseline gap-x-3 gap-y-1 rounded-lg px-2 py-2 transition-colors duration-150 hover:bg-muted/60'
const chevron = 'ml-auto size-3.5 self-center text-faint group-open:rotate-90 motion-safe:transition-transform motion-safe:duration-200'
</script>

<template>
  <main id="main" class="frame grid min-h-[calc(100dvh-4rem)] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[248px_minmax(0,1fr)] lg:pl-0 xl:grid-cols-[256px_minmax(0,1fr)_200px] xl:gap-12">
    <DocsSidebar slug="changelog" />
    <article class="mx-auto flex w-full max-w-[760px] min-w-0 flex-col py-10 md:py-14">
      <header class="flex flex-col gap-3 border-b border-border pb-8">
        <p class="font-mono text-caption text-muted-foreground">{{ ui.docs.resources }}</p>
        <h1 class="font-display text-[40px] leading-[1.05]">{{ ui.changelog.title }}</h1>
        <p class="max-w-[60ch] text-lead text-muted-foreground">{{ ui.changelog.description }}</p>
        <div class="flex flex-wrap gap-2 pt-1">
          <a class="meta-link px-2.5" :href="resource('/changelog.md')"><HugeiconsIcon :icon="FileTextIcon" :size="14" /> Markdown</a>
        </div>
      </header>
      <div class="sticky top-16 z-10 -mx-2 flex flex-wrap items-center gap-2 bg-background/85 px-2 py-3 backdrop-blur-md">
        <Choice v-slot="{ id }" v-model="chosenKind" class="rounded-[18px] border border-border p-0.5 [&>label]:h-7 [&>label]:px-3 [&>label]:text-ui" :label="ui.changelog.filters"
          :options="[['all', ui.changelog.all], ...KINDS.map((k): [Kind, string] => [k, ui.changelog.kinds[k]])]">
          <span v-if="id !== 'all'" aria-hidden="true" class="size-1.5 rounded-full" :style="{ background: `var(--kind-${id})` }" />
          {{ id === 'all' ? ui.changelog.all : ui.changelog.kinds[id] }}
          <span class="text-micro tabular-nums opacity-70">{{ count(id) }}</span>
        </Choice>
        <span class="relative">
          <select v-model="chosenComponent" :aria-label="ui.changelog.component" class="h-8 cursor-pointer appearance-none rounded-full border border-border bg-background pr-9 pl-3 text-ui">
            <option value="">{{ ui.changelog.everyComponent }}</option>
            <option v-for="p in catalog" :key="p.slug" :value="p.slug">{{ p.title[locale] }}</option>
          </select>
          <HugeiconsIcon :icon="ChevronDownIcon" :size="14" class="pointer-events-none absolute top-2.5 right-3 text-muted-foreground" />
        </span>
        <button v-if="filtering" type="button" class="link text-ui" @click="set('', 'all')">{{ ui.changelog.clear }}</button>
        <p aria-live="polite" class="ml-auto text-ui text-muted-foreground tabular-nums max-sm:hidden">
          {{ shown.reduce((sum, release) => sum + release.changes.length, 0) }}{{ filtering ? ` ${ui.changelog.of} ${total}` : '' }} {{ ui.changelog.changes }}
        </p>
      </div>
      <p v-if="!shown.length" class="py-16 text-center text-body-sm text-muted-foreground">{{ ui.changelog.none }}</p>
      <ol v-else class="relative mt-8">
        <!-- The rail. -->
        <li aria-hidden="true" class="absolute top-3 bottom-0 left-[4.5px] w-px bg-[linear-gradient(to_bottom,var(--border-strong)_85%,transparent)]" />
        <template v-if="filtering">
          <li v-for="release in shown" :id="'v' + release.version" :key="release.version" class="relative scroll-mt-32 pb-14 pl-9">
            <span aria-hidden="true" class="absolute top-[9px] left-0 size-2.5 rounded-full"
              :class="release.version === releases[0]!.version ? 'bg-foreground shadow-[0_0_0_4px_var(--background)]' : 'bg-background shadow-[0_0_0_4px_var(--background),inset_0_0_0_6px_var(--border-strong)]'" />
            <ReleaseNotes :release :latest="release.version === releases[0]!.version" />
          </li>
        </template>
        <template v-else>
          <li v-for="({ minor, releases: list }, i) in groups" :id="'v' + (i ? minor : list.at(-1)!.version)" :key="minor" class="relative scroll-mt-32 pl-9" :class="i ? 'pb-6' : 'pb-10'">
            <span aria-hidden="true" class="absolute rounded-full" :class="i ? 'top-[15px] left-px size-2 bg-background shadow-[0_0_0_4px_var(--background),inset_0_0_0_6px_var(--border-strong)]' : 'top-[9px] left-0 size-2.5 bg-foreground shadow-[0_0_0_4px_var(--background)]'" />
            <ReleaseNotes v-if="!i" :release="list.at(-1)!" :label="'v' + minor" latest />
            <details v-if="i || list.length > 1" class="disclose group" :class="{ 'mt-8': !i }">
              <summary :class="summary">
                <template v-if="i">
                  <span class="text-lead font-semibold tracking-[-0.02em] tabular-nums">v{{ minor }}</span>
                  <span class="text-ui text-muted-foreground">{{ say(ui.changelog.releases, list.length) }}{{ span(list) }}</span>
                </template>
                <template v-else>
                  <span class="text-body font-semibold tracking-[-0.01em]">{{ say(ui.changelog.patches, list.length - 1) }}</span>
                  <span class="text-ui text-muted-foreground">{{ ui.changelog.upTo }} <span class="font-mono text-caption tabular-nums">v{{ list[0]!.version }}</span>{{ span(list.slice(0, 1)) }}</span>
                </template>
                <HugeiconsIcon :icon="ChevronRightIcon" :class="chevron" />
              </summary>
              <ol class="relative mt-3 flex flex-col gap-8 pb-4">
                <li v-for="release in i ? list : list.slice(0, -1)" :id="'v' + release.version" :key="release.version" class="relative scroll-mt-32 pl-8">
                  <span aria-hidden="true" class="absolute top-[-14px] -left-[31px] h-[25px] w-[50px] rounded-bl-[6px] border-b border-l border-border-strong" />
                  <ReleaseNotes :release patch />
                </li>
              </ol>
            </details>
          </li>
        </template>
      </ol>
    </article>
    <TableOfContents :items="toc" />
  </main>
</template>
