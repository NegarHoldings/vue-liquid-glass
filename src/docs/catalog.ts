import type { ComponentPage, Page } from './content'

/** What menus, the landing and page heads need of the docs. The docs themselves are a chunk of their own, loaded with a docs page. (Written in by nuxt.config.ts.) */
declare const __CATALOG__: { guides: Pick<Page, 'slug' | 'title' | 'description'>[]; catalog: Pick<ComponentPage, 'slug' | 'title' | 'description' | 'hero'>[] }
export const { guides, catalog } = __CATALOG__
export const pages = [...guides, ...catalog]
