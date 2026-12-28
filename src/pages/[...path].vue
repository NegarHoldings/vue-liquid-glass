<script setup lang="ts">
import { docsPath } from '../site/i18n'
import { useSite } from '../site/useSite'
import { pages } from '../docs/content'
import Landing from '../site/Landing.vue'
import DocPage from '../site/DocPage.vue'
import Changelog from '../site/Changelog.vue'

const { ui, locale, path, link } = useSite()
const page = pages.find(p => docsPath(p.slug) === path.value)
const home = path.value === '/'
const changelog = path.value === '/changelog'
const missing = !page && !home && !changelog
if (missing && import.meta.server) setResponseStatus(404)
const title = page?.title[locale.value] ?? (home ? ui.value.hero.title :
  changelog ? ui.value.changelog.title : ui.value.notFound.title)
const description = page?.description[locale.value] ?? (changelog ? ui.value.changelog.description : ui.value.hero.search)
useSeoMeta({ title, description, ogTitle: title + ' · Liquid Glass UI', ogDescription: description })
</script>

<template>
  <Landing v-if="home" />
  <DocPage v-else-if="page" :page="page" />
  <Changelog v-else-if="changelog" />
  <main v-else id="main" class="frame min-h-[75svh] px-6 py-20">
    <div class="mx-auto max-w-2xl space-y-6 text-body text-muted-foreground">
      <h1 class="page-title text-foreground">{{ title }}</h1>
      <p>{{ ui.notFound.body }}</p>
      <NuxtLink class="underline" :to="link('/')">{{ ui.notFound.home }}</NuxtLink>
    </div>
  </main>
</template>
