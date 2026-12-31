import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
import { name, version } from './package.json'
import tailwindcss from '@tailwindcss/vite'
import { catalog, guides, pages } from './src/docs/content'
import { showAll } from './src/docs/page-blocks'
import { headScript } from './src/site/head-script'
import { changelogOf, docsPath, homeOf, ICONS, iconURL, rootOf, siteBase, siteURL } from './src/site/i18n'

const baseURL = siteBase(process.env.NUXT_APP_BASE_URL)
const archive = name + "-" + version + ".tgz"
const own = (['vue', 'svelte'] as const).flatMap(name => [homeOf(name), changelogOf(name), ...pages.map(p => docsPath(p.slug, name))])
// Vue's pages were at the root before Svelte came: links to them lead on (src/middleware/redirects.global.ts).
const old = ['/changelog', ...pages.map(p => docsPath(p.slug).slice(rootOf('vue').length))]
const paths = ['/', ...own, ...old]

export default defineNuxtConfig({
  srcDir: 'src/',
  compatibilityDate: '2025-07-15',
  components: false,
  typescript: { strict: true, tsConfig: { compilerOptions: { noUncheckedIndexedAccess: false } } },
  alias: { "nuxt-vue-liquid-glass": fileURLToPath(new URL("./src/components/liquid-glass/index.ts", import.meta.url)) },
  runtimeConfig: { public: { archive: existsSync("public/" + archive) ? siteURL(baseURL, archive) : "" } },
  devtools: { enabled: false },
  css: ['@fontsource-variable/geist-mono', '~/styles.css'],
  app: {
    baseURL,
    head: {
      script: [{ innerHTML: headScript() }],
      // For the page of an address that does not exist. Every other one names its own kit's (src/app.vue).
      link: [
        { key: 'ico', rel: 'icon', type: 'image/x-icon', sizes: '16x16 32x32 48x48', href: iconURL(baseURL, ICONS.vue.ico) },
        { key: 'svg', rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: iconURL(baseURL, ICONS.vue.svg) },
        { key: 'touch', rel: 'apple-touch-icon', sizes: '180x180', href: iconURL(baseURL, ICONS.vue.touch) },
      ],
      meta: [{ name: 'theme-color', content: '#fbfbfc' }],
    },
  },
  vite: {
    plugins: [tailwindcss()],
    define: {
      __DOCS_ALL__: JSON.stringify(showAll),
      __CATALOG__: JSON.stringify({
        guides: guides.map(({ slug, title, description }) => ({ slug, title, description })),
        catalog: catalog.map(({ slug, title, description, hero }) => ({ slug, title, description, hero })),
      }),
    },
  },
  hooks: {
    // Nothing is fetched ahead for pages nobody has asked for: on a phone it is a hundred requests.
    'build:manifest': manifest => {
      for (const file of Object.values(manifest)) file.prefetch = false
    },
  },
  nitro: {
    prerender: {
      routes: paths,
      // Every route is listed above. Crawling prefixed links would also render static registry files as pages.
      crawlLinks: false,
      failOnError: true,
    },
  },
})
