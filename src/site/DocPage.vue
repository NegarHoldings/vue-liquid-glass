<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowLeft02Icon, ArrowRight02Icon, ArrowUpRight01Icon, CheckIcon, FileTextIcon, MinusIcon } from '@hugeicons/core-free-icons'
import { NO_DEPENDENCIES } from '../docs/guides'
import { anchor } from '../docs/page-blocks'
import { DOCS } from '../docs/shown'
import { GITHUB_MARK, rootOf } from './i18n'
import { useSite } from './useSite'
import CardPlayground from './CardPlayground.vue'
import CodeBlock from './CodeBlock.vue'
import InstallCommand from './InstallCommand.vue'
import ComponentNews from './ComponentNews.vue'
import CopyButton from './CopyButton.vue'
import DocsSidebar from './DocsSidebar.vue'
import Download from './Download.vue'
import FrameworkSwitch from './FrameworkSwitch.vue'
import InlineText from './InlineText.vue'
import PageBadge from './PageBadge.vue'
import Preview from './Preview.vue'
import TableOfContents from './TableOfContents.vue'

const docs = inject(DOCS)!
const { catalog, pages, blocksOf, sections } = docs
const props = defineProps<{ slug: string }>()
const page = computed(() => pages.find(item => item.slug === props.slug)!)
const { ui, locale, doc, resource, framework } = useSite()
const entry = computed(() => catalog.find(item => item.slug === props.slug))
const blocks = computed(() => blocksOf(entry.value ?? page.value))
const guide = computed(() => sections[props.slug] ?? [])
const md = computed(() => resource(rootOf(framework.value) + '/docs/' + props.slug + '.md'))
const index = computed(() => pages.indexOf(page.value))
const prev = computed(() => pages[index.value - 1])
const next = computed(() => pages[index.value + 1])
const toc = computed(() => [
  ...blocks.value.flatMap((block): [string, string][] => block.type === 'h' ? [[anchor(block.text.en), block.text[locale.value]]]
    : block.type === 'install' ? [['installation', ui.value.docs.install]] : []),
  ...guide.value.map((section): [string, string] => [anchor(section.title.en), section.title[locale.value]]),
])
const heading = 'scroll-mt-24 pt-10 text-title font-semibold tracking-[-0.02em]'
</script>

<template>
  <main id="main" class="frame grid min-h-[calc(100dvh-4rem)] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-[248px_minmax(0,1fr)] lg:pl-0 xl:grid-cols-[256px_minmax(0,1fr)_200px] xl:gap-12">
    <DocsSidebar :slug="page.slug" />
    <article class="mx-auto flex w-full max-w-[760px] min-w-0 flex-col gap-5 py-10 text-body md:py-14">
      <FrameworkSwitch :slug="page.slug" class="mb-4 w-full max-w-64 lg:hidden" />
      <header class="flex flex-col gap-3 pb-3">
        <div class="flex items-center justify-between gap-4">
          <span class="font-mono text-caption text-faint">{{ entry ? ui.nav.components : 'Get started' }}</span>
          <div class="flex items-center gap-1.5">
            <NuxtLink v-if="prev" :to="doc(prev.slug)" class="meta-link" :aria-label="ui.docs.prev + ': ' + prev.title[locale]"><HugeiconsIcon :icon="ArrowLeft02Icon" :size="14" /></NuxtLink>
            <NuxtLink v-if="next" :to="doc(next.slug)" class="meta-link" :aria-label="ui.docs.next + ': ' + next.title[locale]"><HugeiconsIcon :icon="ArrowRight02Icon" :size="14" /></NuxtLink>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-3">
          <h1 class="font-display text-[40px] leading-[1.05]">{{ page.title[locale] }}</h1>
          <PageBadge v-if="entry" :slug="entry.slug" />
        </div>
        <p class="max-w-[60ch] text-lead text-muted-foreground"><InlineText :text="page.description[locale]" /></p>
        <div class="flex flex-wrap gap-2 pt-1">
          <CopyButton :url="md" class="meta-link" />
          <a class="meta-link px-2.5" :href="md"><HugeiconsIcon :icon="FileTextIcon" :size="14" /> Markdown</a>
          <a v-if="entry" class="meta-link px-2.5" :href="docs.source(entry)" target="_blank" rel="noreferrer">
            <svg viewBox="0 0 16 16" fill="currentColor" class="size-3.5" aria-hidden="true"><path :d="GITHUB_MARK" /></svg> {{ ui.docs.source }} <HugeiconsIcon :icon="ArrowUpRight01Icon" :size="12" />
          </a>
        </div>
      </header>
      <template v-if="entry">
        <ComponentNews :slug="entry.slug" />
        <section id="preview" class="scroll-mt-24"><Preview :id="entry.hero" :tempo="entry.props.some(row => row.name === 'tempo')" /></section>
      </template>
      <template v-for="(block, i) in blocks" :key="i">
        <p v-if="block.type === 'p'" class="text-muted-foreground"><InlineText :text="block.text[locale]" /></p>
        <h2 v-else-if="block.type === 'h'" :id="anchor(block.text.en)" :class="heading">{{ block.text[locale] }}</h2>
        <ul v-else-if="block.type === 'list'" class="flex list-disc flex-col gap-2 pl-5 text-muted-foreground marker:text-border-strong">
          <li v-for="item in block.items" :key="item.en"><InlineText :text="item[locale]" /></li>
        </ul>
        <p v-else-if="block.type === 'note'" class="mt-4 border-l-2 border-border-strong pl-4 text-ui leading-relaxed text-muted-foreground"><InlineText :text="block.text[locale]" /></p>
        <figure v-else-if="block.type === 'demo'" class="flex flex-col gap-3">
          <figcaption v-if="block.title" class="text-body-sm font-medium">{{ block.title[locale] }}</figcaption>
          <Preview :id="block.id" />
        </figure>
        <CodeBlock v-else-if="block.type === 'code'" :title="block.title" :code="block.code" />
        <CardPlayground v-else-if="block.type === 'playground'" />
        <div v-else-if="block.type === 'when' && entry" class="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
          <section v-for="(list, column) in [entry.use, entry.avoid]" :key="column" class="flex flex-col gap-3 bg-background p-5">
            <p class="text-ui font-medium">{{ column ? ui.docs.avoid : ui.docs.use }}</p>
            <ul class="flex flex-col gap-2.5">
              <li v-for="item in list" :key="item.en" class="flex gap-2.5 text-body-sm leading-relaxed text-muted-foreground">
                <HugeiconsIcon :icon="column ? MinusIcon : CheckIcon" class="mt-1 size-3.5 shrink-0" :class="column ? 'text-faint' : 'text-kind-new'" />
                <span><InlineText :text="item[locale]" /></span>
              </li>
            </ul>
          </section>
        </div>
        <template v-else-if="block.type === 'install' && entry">
          <h2 id="installation" :class="heading">{{ ui.docs.install }}</h2>
          <div class="flex flex-col gap-3">
            <InstallCommand :item="entry.slug" />
            <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-ui text-muted-foreground">
              <span class="flex gap-1.5">
                <span v-for="name in NO_DEPENDENCIES.includes(entry.slug) ? [ui.docs.noDeps] : ['@ui-sdk/core', docs.behaviour]" :key="name" class="inline-flex h-6 items-center rounded-full border border-border px-2.5 font-mono text-micro">{{ name }}</span>
              </span>
              <NuxtLink class="underline-offset-4 hover:text-foreground hover:underline" :to="doc('installation')">{{ ui.docs.manualLink }} →</NuxtLink>
            </div>
          </div>
        </template>
        <div v-else-if="block.type === 'props' && entry" class="scroll-area overflow-x-auto" tabindex="0" role="region" :aria-label="ui.docs.prop">
          <table class="w-full min-w-[560px] text-left text-ui">
            <thead class="text-caption text-muted-foreground">
              <tr><th class="w-[38%] py-2 pr-4 font-medium">{{ ui.docs.prop }}</th><th class="w-[32%] py-2 pr-4 font-medium">{{ ui.docs.type }}</th><th class="py-2 font-medium">{{ ui.docs.default }}</th></tr>
            </thead>
            <tbody>
              <tr v-for="row in entry.props" :key="row.name" class="border-t border-border align-top">
                <td class="py-3 pr-4">
                  <code class="font-mono font-medium wrap-anywhere">{{ row.name }}</code>
                  <p class="mt-1 leading-relaxed text-muted-foreground"><InlineText :text="row.description[locale]" /></p>
                </td>
                <td class="py-3 pr-4 font-mono text-caption wrap-anywhere text-(--tok-tag)">{{ row.type }}</td>
                <td class="py-3 font-mono text-caption wrap-anywhere text-muted-foreground">{{ row.default ?? '—' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else-if="block.type === 'index'" id="components" class="grid grid-flow-dense gap-3 sm:grid-cols-2">
          <section v-for="item in catalog" :key="item.slug" class="group relative flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-stage"
            :class="{ 'sm:col-span-2': item.slug === 'button' }">
            <Preview :id="item.hero" tile />
            <NuxtLink :to="doc(item.slug)" :aria-label="item.title[locale]" class="group/link relative flex items-end justify-between gap-6 px-7 pt-4 pb-6">
              <span class="flex min-w-0 flex-col gap-1">
                <span class="text-[19px] leading-tight font-semibold tracking-[-0.02em]">{{ item.title[locale] }}</span>
                <span class="max-w-[40ch] text-body-sm leading-snug text-muted-foreground">{{ item.signature[locale] }}</span>
              </span>
              <span class="flex size-9 shrink-0 items-center justify-center rounded-full bg-foreground/[0.06] transition-[background-color,translate] duration-150 group-hover/link:bg-foreground/[0.11] motion-safe:group-hover/link:translate-x-0.5">
                <HugeiconsIcon :icon="ArrowRight02Icon" :size="16" />
              </span>
            </NuxtLink>
          </section>
        </div>
      </template>
      <template v-for="s in guide" :key="s.title.en">
        <h2 :id="anchor(s.title.en)" :class="heading">{{ s.title[locale] }}</h2>
        <p v-if="s.body" class="text-muted-foreground"><InlineText :text="s.body[locale]" /></p>
        <ul v-if="s.items" class="flex list-disc flex-col gap-2 pl-5 text-muted-foreground marker:text-border-strong">
          <li v-for="item in s.items" :key="item.en"><InlineText :text="item[locale]" /></li>
        </ul>
        <InstallCommand v-if="s.install" :item="s.install" />
        <Download v-if="s.download && docs.archive" :archive="docs.archive" class="self-start" />
        <CodeBlock v-if="s.code" :title="s.file" :code="s.code" />
        <a v-if="s.href" :href="resource(s.href)" class="self-start font-mono text-ui underline">{{ resource(s.href) }} ↗</a>
      </template>
      <nav :aria-label="ui.docs.pagination" class="mt-7 grid grid-cols-2 gap-3 text-ui">
        <NuxtLink v-if="prev" class="flex flex-col gap-1 rounded-xl border border-border p-4 transition-colors hover:bg-muted" :to="doc(prev.slug)">
          <span class="flex items-center gap-1 text-muted-foreground"><HugeiconsIcon :icon="ArrowLeft02Icon" :size="14" /> {{ ui.docs.prev }}</span>
          <span class="font-medium">{{ prev.title[locale] }}</span>
        </NuxtLink>
        <span v-else />
        <NuxtLink v-if="next" class="flex flex-col items-end gap-1 rounded-xl border border-border p-4 text-right transition-colors hover:bg-muted" :to="doc(next.slug)">
          <span class="flex items-center gap-1 text-muted-foreground">{{ ui.docs.next }} <HugeiconsIcon :icon="ArrowRight02Icon" :size="14" /></span>
          <span class="font-medium">{{ next.title[locale] }}</span>
        </NuxtLink>
      </nav>
    </article>
    <TableOfContents v-if="toc.length > 1" :items="toc" />
  </main>
</template>
