import { blocks, type Block } from './blocks.ts'
import type { ComponentPage, Page } from './content.ts'

declare const __DOCS_ALL__: boolean | undefined
/**
 * DOCS_ALL=1 also shows the examples the public pages leave out: the browser tests run on that build.
 * Vite writes the constant in; Node (the scripts, Nuxt's config, the tests) reads the variable.
 */
export const showAll = typeof __DOCS_ALL__ === 'undefined' ? process.env.DOCS_ALL === '1' : __DOCS_ALL__

const h = (en: string): Block => ({ type: 'h', text: { en } })

/** What a page shows under its header, in order. */
export function blocksOf(page: Page | ComponentPage): Block[] {
  if (!('props' in page)) return blocks[page.slug] ?? []
  const written = blocks[page.slug] ?? [
    { type: 'when' }, { type: 'install' }, h('API reference'), { type: 'props' },
    ...(page.a11y ? [h('Accessibility'), { type: 'p', text: page.a11y } as Block] : []),
  ]
  // The demos the site leaves out, as Liquid Glass UI does, for the build the tests run on.
  const shown = new Set(written.map(block => block.type === 'demo' ? block.id : ''))
  const rest = showAll ? page.examples.filter(demo => !shown.has(demo.id)) : []
  return rest.length ? [...written, h('Examples'), ...rest.map(demo => ({ type: 'demo' as const, ...demo }))] : written
}

/** Heading ids come from the English text, so both languages share them. */
export const anchor = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
