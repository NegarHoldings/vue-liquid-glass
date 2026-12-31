<script setup lang="ts">
import { docsPath, homeOf, SITE_URL } from '../site/i18n'
import { describe, HOME, imagePath, pageURL, SITE_NAMES } from '../site/seo'
import { useSite } from '../site/useSite'
import { pages } from '../docs/catalog'
import { svelteText } from '../docs/svelte-text'

// Each kind of page is a chunk of its own: the landing does not load the docs, nor the docs the landing.
const Landing = defineAsyncComponent(() => import('../site/Landing.vue'))
const VueDocs = defineAsyncComponent(() => import('../site/VueDocs.vue'))
const SvelteDocs = defineAsyncComponent(() => import('../site/SvelteDocs.vue'))
const Changelog = defineAsyncComponent(() => import('../site/Changelog.vue'))

const { ui, locale, path, bare, framework, link } = useSite()
const SITE_NAME = SITE_NAMES[framework.value]
const page = pages.find(p => docsPath(p.slug, framework.value) === path.value)
const home = bare.value === '/'
const changelog = bare.value === '/changelog'
const missing = !page && !home && !changelog
if (missing && import.meta.server) setResponseStatus(404)
const title = page?.title[locale.value] ?? (home ? HOME[framework.value].title :
  changelog ? ui.value.changelog.title : ui.value.notFound.title)
const about = home ? HOME[framework.value].description : describe((page && framework.value === 'svelte' ? svelteText(page.description[locale.value]) : page?.description[locale.value]) ?? (changelog ? ui.value.changelog.description : ui.value.notFound.body), framework.value)
const full = home ? title : title + ' · ' + SITE_NAME
// (The bare address and /vue are one page.)
const address = home ? homeOf(framework.value) : path.value
const image = SITE_URL + imagePath(path.value)
useSeoMeta({ title, titleTemplate: home ? null : '%s · ' + SITE_NAME, description: about })
if (missing) useSeoMeta({ robots: 'noindex' })
else {
  useHead({ link: [{ rel: 'canonical', href: pageURL(address) }] })
  useSeoMeta({
    ogType: home ? 'website' : 'article', ogSiteName: SITE_NAME, ogLocale: 'en_US', ogUrl: pageURL(address),
    ogTitle: full, ogDescription: about,
    ogImage: image, ogImageType: 'image/jpeg', ogImageWidth: 1280, ogImageHeight: 640, ogImageAlt: full,
    twitterCard: 'summary_large_image', twitterTitle: full, twitterDescription: about, twitterImage: image, twitterImageAlt: full,
  })
}
</script>

<template>
  <Landing v-if="home" />
  <SvelteDocs v-else-if="page && framework === 'svelte'" :slug="page.slug" />
  <VueDocs v-else-if="page" :slug="page.slug" />
  <Changelog v-else-if="changelog" />
  <main v-else id="main" class="frame min-h-[75svh] px-6 py-20">
    <div class="mx-auto max-w-2xl space-y-6 text-body text-muted-foreground">
      <h1 class="page-title text-foreground">{{ title }}</h1>
      <p>{{ ui.notFound.body }}</p>
      <NuxtLink class="underline" :to="link(homeOf(framework))">{{ ui.notFound.home }}</NuxtLink>
    </div>
  </main>
</template>
