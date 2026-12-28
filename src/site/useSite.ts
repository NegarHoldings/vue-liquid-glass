import { docsPath, LOCALE, siteURL } from './i18n'
import { UI } from './ui'

export function useSite() {
  const route = useRoute()
  const { baseURL } = useRuntimeConfig().app
  const locale = computed<typeof LOCALE>(() => LOCALE)
  const path = computed(() => route.path.replace(/\/$/, '') || '/')
  const link = (to: string) => to
  const resource = (to: string) => siteURL(baseURL, to)
  const doc = (slug: string) => link(docsPath(slug))
  const ui = computed(() => UI[LOCALE])
  return { locale, path, link, doc, resource, ui }
}
