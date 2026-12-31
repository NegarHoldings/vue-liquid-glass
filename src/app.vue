<script setup lang="ts">
import SiteHeader from './site/SiteHeader.vue'
import SiteFooter from './site/SiteFooter.vue'
import { useSite } from './site/useSite'
import { ICONS, iconURL } from './site/i18n'
import { meltGlass } from './site/melt'
import heading from '@fontsource/cal-sans/files/cal-sans-latin-400-normal.woff2?url'
import text from '@fontsource-variable/inter/files/inter-latin-opsz-normal.woff2?url'
import textMore from '@fontsource-variable/inter/files/inter-latin-ext-opsz-normal.woff2?url'
import { GLASS_CSS } from './components/liquid-glass/glass-layer'

const { locale, ui, framework } = useSite()
const { baseURL } = useRuntimeConfig().app
const face = (family: string, weight: string, url: string, range = 'U+0-10FFFF') => `@font-face{font-family:'${family}';font-style:normal;font-display:swap;font-weight:${weight};src:url(${url}) format('woff2');unicode-range:${range}}`
// Letters such as ş and ğ, loaded only where a page has them.
const MORE = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF'
const routeKey = (route: { path: string }) => route.path
// Component mounts hand over to the kit's single, reference-counted client sheet.
// (The Svelte pages have no glass of this kit's: there it stays until their own has come, and longer does no harm.)
onMounted(() => watch(framework, name => { if (name === 'vue') document.getElementById('glass-critical')?.remove() }, { immediate: true, flush: 'post' }))
// (Before the components inside mount: the first of them may draw at once.)
onBeforeMount(meltGlass)
useHead(() => ({
  htmlAttrs: { lang: locale.value },
  titleTemplate: '%s · Liquid Glass for Vue',
  // Asked for with the page, so its first paint already has them.
  link: [
    ...[heading, text].map(href => ({ rel: 'preload' as const, as: 'font' as const, type: 'font/woff2' as const, crossorigin: '' as const, href })),
    { key: 'ico', rel: 'icon', type: 'image/x-icon', sizes: '16x16 32x32 48x48', href: iconURL(baseURL, ICONS[framework.value].ico) },
    { key: 'svg', rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: iconURL(baseURL, ICONS[framework.value].svg) },
    { key: 'touch', rel: 'apple-touch-icon', sizes: '180x180', href: iconURL(baseURL, ICONS[framework.value].touch) },
  ],
  style: [
    // Declared here, once: a stylesheet that comes in again would load them anew and flash the fallback.
    { key: 'fonts', innerHTML: face('Cal Sans', '400', heading) + face('Inter Variable', '100 900', text) + face('Inter Variable', '100 900', textMore, MORE) },
    { key: 'layer-order', tagPriority: 'critical', innerHTML: '@layer theme, base, components, utilities;' },
    ...(import.meta.server ? [{ id: 'glass-critical', innerHTML: GLASS_CSS }] : []),
  ],
}))
</script>

<template>
  <a href="#main" class="sr-only z-50 bg-background focus:not-sr-only focus:fixed focus:p-4">{{ ui.nav.skip }}</a>
  <SiteHeader />
  <NuxtPage :page-key="routeKey" />
  <SiteFooter />
</template>
