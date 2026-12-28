import { docsPath, SITE_URL } from './i18n.ts'

export const SITE_NAME = 'Liquid Glass for Vue'
export const HOME = {
  title: 'Liquid Glass for Vue: UI components with real refraction',
  description: 'Open-source liquid glass components for Vue 3 and Nuxt, with real WebGL refraction. Tabs, cards, menus, dialogs and more: copy the source and make it yours.',
}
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
export function describe(text: string) {
  const end = ' For Vue 3 and Nuxt.'
  const out = short(text)
  return /Vue/.test(out) || out.length + end.length > LONGEST ? out : out + end
}
/** A page's full address, as the static host serves it. */
export const pageURL = (path: string) => SITE_URL + path.replace(/\/*$/, '/')
/** The image a shared link shows. scripts/og.mjs draws them. */
export const imagePath = (path: string) => '/og/' + (path === '/' ? 'home' : path === docsPath('introduction') ? 'introduction' : path.split('/').pop()) + '.jpg'
