<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Menu01Icon, Cancel01Icon } from '@hugeicons/core-free-icons'
import { guides, catalog, pages } from '../docs/catalog'
import { useSite } from './useSite'
import HeaderRow from './HeaderRow.vue'
import SiteNavigation from './SiteNavigation.vue'
import { version } from '../../package.json'
import { homeOf, minorOf } from './i18n'
import { frameworks } from './frameworks'

const { ui, locale, path, bare, framework, doc, changelog } = useSite()
const scrolled = ref(false)
const open = ref(false)
const opener = ref<HTMLButtonElement>()
let desktop: MediaQueryList
// The landing's header lies open on the hero and gathers into a floating bar once scrolled. Every
// other page has columns, and a flat header that keeps to them.
const landing = computed(() => bare.value === '/')
/** The page that is open, for the same one of the other framework. */
const slug = computed(() => pages.find(page => '/docs/' + page.slug === bare.value)?.slug ?? 'introduction')
const scroll = () => { scrolled.value = window.scrollY > 8 }
const resize = () => { if (desktop.matches) open.value = false }
function show(el: Element) {
  const sheet = el as HTMLDialogElement
  sheet.showModal()
  sheet.querySelector<HTMLButtonElement>('[autofocus]')?.focus()
}
function hide(el: Element) {
  ;(el as HTMLDialogElement).close()
  opener.value?.focus({ preventScroll: true })
}
watch(path, () => { open.value = false; nextTick(scroll) })
onMounted(() => {
  scroll()
  window.addEventListener('scroll', scroll, { passive: true })
  desktop = window.matchMedia('(min-width: 48rem)')
  desktop.addEventListener('change', resize)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', scroll)
  desktop.removeEventListener('change', resize)
})
</script>

<template>
  <header class="pointer-events-none sticky top-0 z-40 w-full">
    <!-- What scrolls away under the floating bar fades out before it reaches the top. -->
    <div v-if="landing" aria-hidden="true" class="absolute inset-x-0 top-0 -z-10 h-20 bg-linear-to-b from-background via-background/80 via-50% to-transparent transition-opacity duration-300" :class="scrolled ? 'opacity-100' : 'opacity-0'" />
    <div v-else aria-hidden="true" class="pointer-events-auto absolute inset-0 -z-10 border-b border-rail bg-background/85 backdrop-blur-xl backdrop-saturate-150" />
    <HeaderRow :floating="landing && scrolled" :rails="!landing">
      <SiteNavigation />
      <template #action>
        <button ref="opener" class="chrome-button md:hidden" :aria-label="ui.nav.menu" aria-haspopup="dialog" :aria-expanded="open" @click="open = true"><HugeiconsIcon :icon="Menu01Icon" :size="17" /></button>
      </template>
    </HeaderRow>
    <Transition name="mobile-sheet" @enter="show" @after-leave="hide">
      <dialog v-if="open" :aria-label="ui.nav.menu" class="mobile-sheet pointer-events-auto fixed inset-0 m-0 flex h-dvh max-h-none w-full max-w-none flex-col bg-background text-foreground backdrop:bg-transparent"
        @cancel.prevent="open = false" @click="($event.target as Element).closest('a') && (open = false)">
        <div class="border-b border-rail">
          <HeaderRow>
            <template #action>
              <button autofocus class="chrome-button" :aria-label="ui.nav.close" @click="open = false"><HugeiconsIcon :icon="Cancel01Icon" :size="17" /></button>
            </template>
          </HeaderRow>
        </div>
        <div class="frame min-h-0 flex-1 scroll-area overflow-y-auto overscroll-contain px-4 pt-6 pb-10">
          <nav :aria-label="ui.nav.primary" class="flex flex-col gap-7">
            <div v-for="(list, i) of [guides, catalog]" :key="i" class="flex flex-col">
              <p class="px-3 pb-2 text-caption font-medium text-muted-foreground">{{ i ? ui.nav.components : ui.nav.docs }}</p>
              <NuxtLink v-for="g in list" :key="g.slug" :to="doc(g.slug)" class="sheet-link">{{ g.title[locale] }}</NuxtLink>
              <NuxtLink v-if="!i" :to="changelog" class="sheet-link">
                {{ ui.changelog.title }} <span class="font-mono text-micro text-muted-foreground">v{{ minorOf(version) }}</span>
              </NuxtLink>
              <template v-if="!i">
                <NuxtLink v-for="f in frameworks.filter(f => f.id !== framework)" :key="f.name" :to="f.id ? (landing ? homeOf(f.id) : doc(slug, f.id)) : f.href" :external="!!f.href" class="sheet-link">
                  {{ f.id ? ui.docs.forFramework.replace('{name}', f.name) : f.name }} <span v-if="f.href" class="text-micro text-muted-foreground">{{ ui.docs.original }} ↗</span>
                </NuxtLink>
              </template>
            </div>
          </nav>
        </div>
      </dialog>
    </Transition>
  </header>
</template>
