import type { Component, InjectionKey } from 'vue'
import type { GlassTempo } from '../components/liquid-glass/engine'
import type { Block } from './blocks'
import type { ComponentPage, Page } from './content'
import type { Section } from './guides'

/** The docs of one framework: DocPage shows either. */
export type Docs = {
  pages: Page[]
  catalog: ComponentPage[]
  blocksOf: (page: Page) => Block[]
  sections: Record<string, Section[]>
  /** The package to download, `''` where there is none. */
  archive: string
  /** The package with the controls' behaviour, beside `@ui-sdk/core`. */
  behaviour: string
  /** Where a component's source is on GitHub. */
  source: (page: ComponentPage) => string
  /** A live example and its code. */
  example: (id: string) => { component: Component; props?: Record<string, unknown>; source: string }
  tempo: (tempo: GlassTempo) => void
}
export const DOCS: InjectionKey<Docs> = Symbol('docs')
