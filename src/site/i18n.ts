/** The kit by framework. Each has its pages and files under its own name: /vue, /svelte. */
export type Framework = 'vue' | 'svelte'
export const REPOS: Record<Framework, string> = { vue: 'https://github.com/NegarHoldings/vue-liquid-glass', svelte: 'https://github.com/NegarHoldings/svelte-liquid-glass' }
/** Where the site is published: the install commands need the full address. */
export const SITE_URL = 'https://liquid.negarholdings.com'
const CLI: Record<Framework, string> = { vue: 'shadcn-vue@2.9.0', svelte: 'shadcn-svelte@1.8.2' }
export const PM_KEY = 'liquid-glass-pm'
export const PACKAGE_MANAGERS = ['pnpm', 'npm', 'yarn', 'bun'] as const
export type PackageManager = (typeof PACKAGE_MANAGERS)[number]
const RUNNERS: Record<PackageManager, string> = { pnpm: 'pnpm dlx', npm: 'npx', yarn: 'yarn dlx', bun: 'bunx --bun' }
/** The CLI command that installs one registry item. */
export const installCommand = (item: string, pm: PackageManager = 'npm', framework: Framework = 'vue') => `${RUNNERS[pm]} ${CLI[framework]} add ${SITE_URL}${rootOf(framework)}/r/${item}.json`
/** What to tell a coding agent, so it installs all of the kit by itself. */
export const agentPrompt = (pm: PackageManager = 'npm', framework: Framework = 'vue') => `Add Liquid Glass for ${framework === 'vue' ? 'Vue' : 'Svelte'} to this project. Read ${SITE_URL}${rootOf(framework)}/llms.txt first, then install it with: ${installCommand('liquid-glass', pm, framework)}`
export const LOCALE = 'en'
/** A text by language. The site is in English only for now. */
export type L = Record<typeof LOCALE, string>
export const THEME_KEY = 'liquid-glass-theme'
export const ENTERED_KEY = 'liquid-glass-entered'
export const rootOf = (framework: Framework) => '/' + framework
/** The landing page. */
export const homeOf = rootOf
export const changelogOf = (framework: Framework) => rootOf(framework) + '/changelog'
export const docsPath = (slug: string, framework: Framework = 'vue') => rootOf(framework) + (slug === 'introduction' ? '/docs' : '/docs/' + slug)
/** Where Vue's pages were when they had the site to themselves. */
export const isOld = (path: string) => /^\/(docs|changelog)(\/|$)/.test(path)

// NuxtLink adds the router base automatically. Static files and metadata need it explicitly.
export const siteBase = (base = '/') => base.replace(/\/*$/, '/')
export const siteURL = (base: string, path: string) => siteBase(base) + path.replace(/^\//, '')
export const iconURL = (base: string, path: string) => siteURL(base, path) + '?v=5'
/** Each kit has its own letter in glass. */
export const ICONS: Record<Framework, { logo: string; small: string; svg: string; ico: string; touch: string }> = {
  vue: { logo: '/logo.png', small: '/logo-small.png', svg: '/favicon.svg', ico: '/favicon.ico', touch: '/apple-touch-icon.png' },
  svelte: { logo: '/logo-svelte.png', small: '/logo-svelte-small.png', svg: '/favicon-svelte.svg', ico: '/favicon-svelte.ico', touch: '/apple-touch-icon-svelte.png' },
}
export const GITHUB_MARK = 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z'
/** The version the site names, without its patch release: 4.0.10 is a patch release of 4.0. */
export const minorOf = (version: string) => version.split('.').slice(0, 2).join('.')
