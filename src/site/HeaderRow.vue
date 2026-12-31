<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import { pages } from '../docs/catalog'
import { frameworks } from './frameworks'
import SiteBrand from './SiteBrand.vue'
import { changelogOf, GITHUB_MARK, homeOf, REPOS } from './i18n'
import { turnTheme, warmTheme } from './theme'
import { useSite } from './useSite'

defineProps<{ floating?: boolean, rails?: boolean }>()
const { ui, framework, bare, doc, link } = useSite()
/** The other kit: the same page of its docs, or its landing. */
const other = computed(() => {
  const { id, name, mark } = frameworks.find(f => f.id && f.id !== framework.value)!
  const page = pages.find(p => bare.value === (p.slug === 'introduction' ? '/docs' : '/docs/' + p.slug))
  return { mark, label: ui.value.docs.forFramework.replace('{name}', name), to: page ? doc(page.slug, id) : link(bare.value === '/changelog' ? changelogOf(id!) : homeOf(id!)) }
})
function toggle(event: MouseEvent) {
  turnTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', event.currentTarget as HTMLElement)
}
</script>

<template>
  <div class="frame flex h-16 shrink-0 items-center justify-center" :class="!rails && 'border-transparent'">
    <div class="site-bar pointer-events-auto relative flex h-12 items-center" :data-floating="floating || undefined">
      <SiteBrand />
      <slot />
      <div class="ml-auto flex min-[360px]:gap-1">
        <NuxtLink class="chrome-button max-md:hidden" :to="other.to" :aria-label="other.label" :title="other.label">
          <svg viewBox="0 0 24 24" fill="currentColor" width="17" height="17" aria-hidden="true"><path :d="other.mark" /></svg>
        </NuxtLink>
        <a class="chrome-button" :href="REPOS[framework]" :aria-label="ui.nav.github[framework]" :title="ui.nav.github[framework]" target="_blank" rel="noreferrer">
          <svg viewBox="0 0 16 16" fill="currentColor" width="18" height="18" aria-hidden="true">
            <path :d="GITHUB_MARK" />
          </svg>
        </a>
        <button class="chrome-button" :aria-label="ui.theme.label" @pointerenter="warmTheme" @focus="warmTheme" @click="toggle">
          <HugeiconsIcon :icon="Sun03Icon" class="dark:hidden" :size="18" /><HugeiconsIcon :icon="Moon02Icon" class="hidden dark:block" :size="18" />
        </button>
        <slot name="action" />
      </div>
    </div>
  </div>
</template>
