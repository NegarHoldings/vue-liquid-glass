<script setup lang="ts">
import { hydrateOnVisible } from 'vue'
import { HugeiconsIcon } from '@hugeicons/vue'
import { ArrowRight02Icon, ArrowUp02Icon, ClaudeIcon, Coffee02Icon } from '@hugeicons/core-free-icons'
import { catalog, guides } from '../docs/catalog'
import { GITHUB_MARK, homeOf, minorOf, REPOS, rootOf } from './i18n'
import { frameworks } from './frameworks'
import SiteBrand from './SiteBrand.vue'
import SupportedBy from './SupportedBy.vue'
import { version } from '../../package.json'
import { useSite } from './useSite'

const { ui, doc, changelog, link, resource, locale, framework } = useSite()
// The word is in the server's HTML. Its lens starts when the end of the page comes near.
const FooterWordmark = defineAsyncComponent({
  loader: () => import('./FooterWordmark.vue'),
  hydrate: hydrateOnVisible({ rootMargin: '300px' }),
})
const toTop = () => window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
</script>

<template>
  <footer class="border-t border-rail">
    <div class="frame divided grid gap-x-10 gap-y-14 px-5 pt-16 pb-16 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)] lg:pt-20">
      <div class="flex flex-col items-start">
        <SiteBrand footer />
        <p class="mt-5 max-w-[34ch] text-body text-pretty text-muted-foreground">{{ ui.footer.about[framework] }}</p>
        <div class="mt-7 flex flex-wrap items-center gap-2">
          <NuxtLink :to="doc('installation')" class="chrome-button bg-foreground px-4 text-background hover:bg-foreground/85">
            {{ ui.footer.start }} <HugeiconsIcon :icon="ArrowRight02Icon" :size="15" />
          </NuxtLink>
          <a :href="REPOS[framework]" class="chrome-button border border-border px-4">
            <svg viewBox="0 0 16 16" aria-hidden="true" class="size-3.5 fill-current"><path :d="GITHUB_MARK" /></svg> GitHub
          </a>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-x-8 gap-y-12 text-ui sm:grid-cols-[1fr_2.7fr_1fr]">
        <nav :aria-label="ui.nav.docs" class="flex flex-col items-start gap-2.5">
          <p class="pb-1.5 text-caption font-medium">{{ ui.nav.docs }}</p>
          <NuxtLink v-for="g in guides" :key="g.slug" :to="doc(g.slug)" class="link">{{ g.title[locale] }}</NuxtLink>
        </nav>
        <nav :aria-label="ui.nav.components" class="order-last col-span-2 sm:order-none sm:col-span-1">
          <p class="pb-4 text-caption font-medium">{{ ui.nav.components }}</p>
          <div class="columns-2 gap-8 xl:columns-3">
            <NuxtLink v-for="g in catalog" :key="g.slug" :to="doc(g.slug)" class="link mb-2.5 block w-fit break-inside-avoid">{{ g.title[locale] }}</NuxtLink>
          </div>
        </nav>
        <nav :aria-label="ui.docs.resources" class="flex flex-col items-start gap-2.5">
          <p class="pb-1.5 text-caption font-medium">{{ ui.docs.resources }}</p>
          <NuxtLink :to="changelog" class="link flex items-center gap-2">{{ ui.changelog.title }} <span class="rounded-full border border-border px-1.5 font-mono text-micro leading-4">v{{ minorOf(version) }}</span></NuxtLink>
          <a :href="resource(rootOf(framework) + '/llms.txt')" class="link">llms.txt</a>
          <NuxtLink v-for="f in frameworks.filter(f => f.id && f.id !== framework)" :key="f.name" :to="link(homeOf(f.id!))" class="link">{{ ui.docs.forFramework.replace('{name}', f.name) }}</NuxtLink>
        </nav>
      </div>
    </div>
    <div class="border-t border-rail">
      <div class="frame divided flex items-center justify-between gap-4 max-[359px]:flex-wrap px-5 py-4 text-caption text-faint sm:px-10">
        <div class="flex flex-wrap items-center gap-x-6 gap-y-2.5">
          <p>
            Ported by <a class="font-medium text-foreground underline-offset-2 hover:underline" href="https://github.com/RealMrHex">RealMrHex</a>
            with <HugeiconsIcon :icon="Coffee02Icon" :size="15" role="img" aria-label="coffee" class="inline-block align-[-3px] text-[#a0673a] dark:text-[#c89468]" />
            and <HugeiconsIcon :icon="ClaudeIcon" :size="15" role="img" aria-label="Claude" class="inline-block align-[-3px] text-[#d97757]" />
            under MIT License
          </p>
          <SupportedBy />
        </div>
        <button type="button" class="link inline-flex shrink-0 items-center gap-1.5" @click="toTop"><HugeiconsIcon :icon="ArrowUp02Icon" :size="13" /> {{ ui.docs.backToTop }}</button>
      </div>
    </div>
    <div class="border-t border-rail">
      <div class="frame divided"><FooterWordmark /></div>
    </div>
  </footer>
</template>
