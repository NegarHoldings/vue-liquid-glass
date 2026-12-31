<script setup lang="ts">
import { setGlassTempo } from '../components/liquid-glass/engine'
import { catalog, pages } from '../docs/content'
import { demos } from '../docs/demos'
import { sections } from '../docs/guides'
import { blocksOf } from '../docs/page-blocks'
import { DOCS } from '../docs/shown'
import DocPage from './DocPage.vue'
import { REPOS } from './i18n'

defineProps<{ slug: string }>()
const { archive } = useRuntimeConfig().public
provide(DOCS, {
  pages, catalog, blocksOf, sections, archive, behaviour: '@ui-sdk/vue', tempo: setGlassTempo,
  source: page => REPOS.vue + '/blob/main/src/components/liquid-glass/' + page.entry + '.ts',
  example: id => demos[id]!,
})
</script>

<template>
  <DocPage :slug="slug" />
</template>
