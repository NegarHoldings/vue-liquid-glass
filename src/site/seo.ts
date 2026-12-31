import { type Framework, SITE_URL } from './i18n.ts'

export const SITE_NAMES: Record<Framework, string> = { vue: 'Liquid Glass for Vue', svelte: 'Liquid Glass for Svelte' }
const home = (framework: Framework, stack: string) => ({
  title: SITE_NAMES[framework] + ': UI components with real refraction',
  description: 'Open-source liquid glass components for ' + stack + ', with real WebGL refraction. Tabs, cards, menus, dialogs and more: copy the source and make it yours.',
})
export const HOME = { vue: home('vue', 'Vue 3 and Nuxt'), svelte: home('svelte', 'Svelte 5 and SvelteKit') }
const LONGEST = 160

/** As many whole sentences as a search result or a shared link shows. */
export function short(text: string, longest = LONGEST) {
  const plain = text.replaceAll('`', '')
  let out = ''
  for (const sentence of plain.match(/[^.]+(?:\.(?=\S)[^.]+)*\.?\s*/g) ?? []) {
    if ((out + sentence).trimEnd().length > longest) break
    out += sentence
  }
  if (out) return out.trimEnd()
  // A first sentence that is too long ends at its last pause.
  const cut = plain.slice(0, longest)
  return cut.slice(0, Math.max(cut.lastIndexOf(':'), cut.lastIndexOf(';'), cut.lastIndexOf(','))) + '.'
}
/** The same, naming what it is for where there is room. */
export function describe(text: string, framework: Framework = 'vue') {
  const end = framework === 'vue' ? ' For Vue 3 and Nuxt.' : ' For Svelte 5 and SvelteKit.'
  const out = short(text)
  return /Vue|Svelte/.test(out) || out.length + end.length > LONGEST ? out : out + end
}
/** A page's full address, as the static host serves it. */
export const pageURL = (path: string) => SITE_URL + path.replace(/\/*$/, '/')
/** The image a shared link shows. scripts/og.mjs draws them. */
export const imagePath = (path: string) => '/og/' + (/^\/svelte(\/|$)/.test(path) ? 'svelte/' : '') + (/^\/(vue|svelte)?$/.test(path) ? 'home' : path.endsWith('/docs') ? 'introduction' : path.split('/').pop()) + '.jpg'
