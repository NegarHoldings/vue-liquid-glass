<script setup lang="ts">
import { docsPath, SITE_URL } from '../site/i18n'
import { describe, HOME, imagePath, pageURL, SITE_NAME } from '../site/seo'
import { useSite } from '../site/useSite'
import { pages } from '../docs/catalog'

// Each kind of page is a chunk of its own: the landing does not load the docs, nor the docs the landing.
const Landing = defineAsyncComponent(() => import('../site/Landing.vue'))
const DocPage = defineAsyncComponent(() => import('../site/DocPage.vue'))
const Changelog = defineAsyncComponent(() => import('../site/Changelog.vue'))

const { ui, locale, path, link } = useSite()
const page = pages.find(p => docsPath(p.slug) === path.value)
const home = path.value === '/'
const changelog = path.value === '/changelog'
const missing = !page && !home && !changelog
if (missing && import.meta.server) setResponseStatus(404)
const title = page?.title[locale.value] ?? (home ? HOME.title :
  changelog ? ui.value.changelog.title : ui.value.notFound.title)
const about = home ? HOME.description : describe(page?.description[locale.value] ?? (changelog ? ui.value.changelog.description : ui.value.notFound.body))
const full = home ? title : title + ' · ' + SITE_NAME
const image = SITE_URL + imagePath(path.value)
useSeoMeta({ title, titleTemplate: home ? null : '%s · ' + SITE_NAME, description: about })
if (missing) useSeoMeta({ robots: 'noindex' })
else {
  useHead({ link: [{ rel: 'canonical', href: pageURL(path.value) }] })
  useSeoMeta({
    ogType: home ? 'website' : 'article', ogSiteName: SITE_NAME, ogLocale: 'en_US', ogUrl: pageURL(path.value),
    ogTitle: full, ogDescription: about,
    ogImage: image, ogImageType: 'image/jpeg', ogImageWidth: 1280, ogImageHeight: 640, ogImageAlt: full,
    twitterCard: 'summary_large_image', twitterTitle: full, twitterDescription: about, twitterImage: image, twitterImageAlt: full,
  })
}
</script>

<template>
  <Landing v-if="home" />
  <DocPage v-else-if="page" :slug="page.slug" />
  <Changelog v-else-if="changelog" />
  <main v-else id="main" class="frame min-h-[75svh] px-6 py-20">
    <div class="mx-auto max-w-2xl space-y-6 text-body text-muted-foreground">
      <h1 class="page-title text-foreground">{{ title }}</h1>
      <p>{{ ui.notFound.body }}</p>
      <NuxtLink class="underline" :to="link('/')">{{ ui.notFound.home }}</NuxtLink>
    </div>
  </main>
</template>
