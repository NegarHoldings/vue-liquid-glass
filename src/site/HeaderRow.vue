<script setup lang="ts">
import { HugeiconsIcon } from '@hugeicons/vue'
import { Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons'
import SiteBrand from './SiteBrand.vue'
import { GITHUB_MARK, REPO_URL } from './i18n'
import { turnTheme, warmTheme } from './theme'
import { useSite } from './useSite'

defineProps<{ floating?: boolean, rails?: boolean }>()
const { ui } = useSite()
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
        <a class="chrome-button" :href="REPO_URL" :aria-label="ui.nav.github" :title="ui.nav.github" target="_blank" rel="noreferrer">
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
