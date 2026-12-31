import pkg from '../../package.json' with { type: 'json' }
import type { L } from '../site/i18n'
const t = (en: string): L => ({ en })
export const archiveOf = (name: string, version: string) => `${name}-${version}.tgz`
export const archiveName = archiveOf(pkg.name, pkg.version)
/** The components that need nothing but Vue. scripts/verify.mjs holds this against the registry. */
export const NO_DEPENDENCIES = ['badge', 'card', 'sweep']
export const usage = `<script setup lang="ts">
import { ref } from 'vue'
import { GlassButton, GlassTabs } from '@/components/liquid-glass'

const view = ref('week')
const options = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]
</script>

<template>
  <GlassTabs v-model="view" aria-label="View" :options="options" />
  <GlassButton material="tinted" class="bg-sky-500 text-white">
    Save
  </GlassButton>
</template>`

export type Section = { title: L; body?: L; items?: L[]; install?: string; code?: string; file?: string; href?: string; download?: boolean }
export const sections: Record<string, Section[]> = {
  installation: [
    {
      title: t('Requirements'),
      items: [
        t('Vue 3.5+ (Vite, Nuxt 4…)'),
        t('Tailwind CSS v4'),
        t('An `@/` import alias pointing at your source folder, and a `components.json`. `npx shadcn-vue init` makes it.'),
      ],
    },
    {
      title: t('With the CLI'),
      body: t('Every component page has its own command. This one installs all of them into `components/liquid-glass/`:'),
      install: 'liquid-glass',
    },
    {
      title: t('First component'),
      body: t('Use slots for content and `v-model` for a controlled value. With a single component installed, import from its own file, as its page shows.'),
      file: 'Toolbar.vue', code: usage,
    },
    {
      title: t('By hand'),
      body: t('Copy `src/components/liquid-glass/` from the repository into your project as `components/liquid-glass/`, with its MIT license. There is no CSS file (the components inject the few rules they need). The behaviour comes from UI SDK:'),
      file: 'terminal', code: Object.entries(pkg.dependencies).reduce((line, [name, version]) => `${line} ${name}@${version}`, 'npm install'),
    },
    {
      title: t('Dark mode'),
      body: t('The glass reads its colours from your CSS (the nearest opaque background and the element\u2019s own colours), so it follows whatever theme system you use. To switch by hand with `data-theme="dark"` on the html element, tell Tailwind:'),
      file: 'style.css', code: "@import 'tailwindcss';\n@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));",
    },
    {
      title: t('Nuxt'),
      body: t('The controls are in the server HTML and the glass starts after Vue hydrates. No Nuxt module or `ClientOnly` wrapper is needed.'),
    },
    {
      title: t('As a package'),
      body: t('To keep the source out of your project, download the built package into it and install the file. It has its own compiled CSS, so Tailwind is not needed. Import from `nuxt-vue-liquid-glass` and add `nuxt-vue-liquid-glass/style.css` once.'),
      file: 'terminal', code: `npm install ./${archiveName}`, download: true,
    },
  ],
  ai: [
    { title: t('Component index'), body: t('A concise list of pages and their Markdown links.'), href: '/vue/llms.txt' },
    { title: t('Full reference'), body: t('All examples and API tables in a single text file.'), href: '/vue/llms-full.txt' },
    { title: t('Source registry'), body: t('The registry lists the source files and dependencies for each component. Its JSON files can also be read offline.'), href: '/vue/r/index.json' },
  ],
}
