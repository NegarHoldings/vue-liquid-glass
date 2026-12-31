import { changelogOf, docsPath, type Framework, LOCALE, siteURL } from './i18n'
import { UI } from './ui'

export function useSite() {
  const route = useRoute()
  const { baseURL } = useRuntimeConfig().app
  const locale = computed<typeof LOCALE>(() => LOCALE)
  const path = computed(() => route.path.replace(/\/$/, '') || '/')
  /** Whose page this is. The bare address shows Vue's landing. */
  const framework = computed<Framework>(() => /^\/svelte(\/|$)/.test(path.value) ? 'svelte' : 'vue')
  /** The path without the framework. */
  const bare = computed(() => path.value.replace(/^\/(vue|svelte)(?=\/|$)/, '') || '/')
  const link = (to: string) => to
  const resource = (to: string) => siteURL(baseURL, to)
  const doc = (slug: string, of = framework.value) => link(docsPath(slug, of))
  const changelog = computed(() => link(changelogOf(framework.value)))
  const ui = computed(() => UI[LOCALE])
  return { locale, path, framework, bare, link, doc, changelog, resource, ui }
}
