<script setup lang="ts">
import kit from '../../.svelte-docs/meta.json'
import demos from '../../.svelte-docs/demos.json'
import { archiveOf } from '../docs/guides'
import { DOCS } from '../docs/shown'
import { catalog, pages, svelteBlocksOf, svelteFiles, svelteSections } from '../docs/svelte-docs'
import DocPage from './DocPage.vue'
import { REPOS } from './i18n'
import SvelteExample from './SvelteExample.vue'
import { useSvelteKit } from './svelte-kit'
import { useSite } from './useSite'

defineProps<{ slug: string }>()
const { resource } = useSite()
const load = useSvelteKit()
provide(DOCS, {
  pages, catalog, blocksOf: svelteBlocksOf, sections: svelteSections(kit), behaviour: '@ui-sdk/svelte',
  archive: resource('/svelte/' + archiveOf(kit.name, kit.version)),
  tempo: tempo => void load().then(({ setGlassTempo }) => setGlassTempo(tempo)),
  source: page => REPOS.svelte + '/blob/main/src/lib/liquid-glass/' + svelteFiles(page.slug, page.entry)[0],
  example: id => ({ component: SvelteExample, props: { id }, source: (demos as Record<string, string>)[id]! }),
})
</script>

<template>
  <DocPage :slug="slug" />
</template>
