import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { posix, dirname } from 'node:path'
import { preProcessFile } from 'typescript'
import { catalog, pages } from '../src/docs/content.ts'
import { archiveName, archiveOf, sections } from '../src/docs/guides.ts'
import { catalog as svelteCatalog, pages as sveltePages, svelteBlocksOf, svelteFiles, svelteSections } from '../src/docs/svelte-docs.ts'
import { releases } from '../src/docs/changelog.ts'
import { blocksOf } from '../src/docs/page-blocks.ts'
import { changelogOf, docsPath, homeOf, installCommand, SITE_URL, siteBase, siteURL } from '../src/site/i18n.ts'
import { pageURL } from '../src/site/seo.ts'

const baseURL = siteBase(process.env.NUXT_APP_BASE_URL)
const { version, dependencies } = JSON.parse(readFileSync('package.json', 'utf8'))
// These folders hold only what this script writes: a component removed since leaves nothing behind.
for (const folder of ['public/docs', 'public/r', 'public/vue', 'public/svelte/docs', 'public/svelte/r']) rmSync(folder, { recursive: true, force: true })
const read = path => readFileSync(path, 'utf8')
function output(path, body) {
  const filename = 'public' + path
  mkdirSync(dirname(filename), { recursive: true })
  writeFileSync(filename, body + '\n')
}

// Every source registry entry includes its transitive relative imports.
function registryItem(kit, slug, entries, title, description) {
  const files = new Map()
  const deps = new Set()
  function visit(name) {
    if (name.startsWith('../') || posix.isAbsolute(name)) throw new Error('Outside kit: ' + name)
    const file = kit.file(name)
    if (files.has(file)) return
    const content = read(kit.source + file)
    files.set(file, kit.entry(file, content))
    // (A Svelte file's imports are in its scripts.)
    const code = file.endsWith('.svelte') ? [...content.matchAll(/<script[^>]*>([^]*?)<\/script>/g)].map(found => found[1]).join('\n') : content
    for (const { fileName: specifier } of preProcessFile(code, true, true).importedFiles) {
      if (specifier.startsWith('.')) visit(posix.join(posix.dirname(file), specifier))
      else if (kit.framework.test(specifier)) continue
      else if (specifier.startsWith('@ui-sdk/')) {
        // Core and the framework's own come together, at the same exact version.
        for (const [dep, v] of Object.entries(kit.dependencies)) deps.add(dep + '@' + v)
      } else throw new Error('Non-portable import in ' + file + ': ' + specifier)
    }
    if (kit.also[file]) visit(kit.also[file])
  }
  entries.forEach(visit)
  const item = { $schema: kit.schema, name: slug, type: 'registry:block', title, description, dependencies: [...deps], files: [...files.values()], ...kit.license }
  output(kit.root + '/r/' + slug + '.json', JSON.stringify(item, null, 2))
  return { name: slug, description, dependencies: item.dependencies, href: siteURL(baseURL, kit.root + '/r/' + slug + '.json') }
}

const vueKit = {
  id: 'vue', label: 'Vue 3', lang: 'vue', root: '/vue', name: 'nuxt-vue-liquid-glass', version, dependencies,
  heading: '# Liquid Glass UI · Vue 3 · Nuxt', all: 'Every component of Liquid Glass UI for Vue 3',
  schema: 'https://shadcn-vue.com/schema/registry-item.json', framework: /^vue$/, also: {}, license: { license: read('LICENSE') },
  source: 'src/components/liquid-glass/',
  file: name => name.replace(/\.ts$/, '') + '.ts',
  // No target: the CLI then follows the project's own aliases, so Nuxt 4 gets app/components.
  entry: (file, content) => ({ path: 'components/liquid-glass/' + file, type: 'registry:component', content }),
  entries: page => page.slug === 'tabs' ? [page.entry, 'glass-counter'] : [page.entry],
  pages, catalog, blocksOf, sections, demo: id => read('src/docs/demos/' + id + '.vue'),
  download: existsSync('public/' + archiveName) ? '/' + archiveName : '',
}
const svelteMeta = JSON.parse(read('.svelte-docs/meta.json'))
const svelteDemos = JSON.parse(read('.svelte-docs/demos.json'))
const svelteArchive = '/svelte/' + archiveOf(svelteMeta.name, svelteMeta.version)
const svelteKit = {
  id: 'svelte', label: 'Svelte 5', lang: 'svelte', root: '/svelte', name: svelteMeta.name, version: svelteMeta.version, dependencies: svelteMeta.dependencies,
  heading: '# Liquid Glass UI · Svelte 5 · SvelteKit', all: 'Every component of Liquid Glass UI for Svelte 5',
  schema: 'https://shadcn-svelte.com/schema/registry-item.json', framework: /^svelte(\/|$)/,
  // Whoever reads the surface can also give it.
  also: { 'glass-surface.ts': 'glass-surface-provider.svelte' }, license: { meta: { license: read('.svelte-docs/LICENSE') } },
  source: '.svelte-docs/lib/',
  file: name => ['', '.ts', '.svelte'].map(end => name + end).find(file => existsSync('.svelte-docs/lib/' + file)) ?? name,
  entry: (file, content) => ({ target: 'liquid-glass/' + file, type: 'registry:component', content }),
  entries: page => svelteFiles(page.slug, page.entry),
  pages: sveltePages, catalog: svelteCatalog, blocksOf: svelteBlocksOf, sections: svelteSections(svelteMeta), demo: id => svelteDemos[id],
  download: existsSync('public' + svelteArchive) ? svelteArchive : '',
}

const code = (lang, source) => ['```' + lang, source.trimEnd(), '```'].join('\n')
const bullets = items => items.map(s => '- ' + s).join('\n')
const resource = url => siteURL(baseURL, url)
function write(kit) {
  const { catalog, sections, root } = kit
  const items = catalog.map(page => registryItem(kit, page.slug, kit.entries(page), page.name, page.description.en))
  items.unshift(registryItem(kit, 'liquid-glass', ['index'], 'Liquid Glass UI', kit.all))
  output(root + '/r/index.json', JSON.stringify({ name: kit.name, version: kit.version, items }, null, 2))

  const demo = id => code(kit.lang, kit.demo(id))
  const markdown = []
  const links = []
  for (const page of kit.pages) {
    const slug = page.slug
    const component = catalog.find(p => p.slug === slug)
    const out = ['# ' + page.title.en, page.description.en]
    if (component) out.push('## ' + component.name, component.signature.en, demo(component.hero))
    for (const block of kit.blocksOf(component ?? page)) {
      if (block.type === 'p') out.push(block.text.en)
      else if (block.type === 'h') out.push('## ' + block.text.en)
      else if (block.type === 'note') out.push('> ' + block.text.en)
      else if (block.type === 'list') out.push(bullets(block.items.map(x => x.en)))
      else if (block.type === 'code') out.push(code(block.title.split('.').pop(), block.code))
      else if (block.type === 'demo') out.push('### ' + (block.title?.en ?? block.id), demo(block.id))
      else if (block.type === 'index') out.push(bullets(catalog.map(c => '[' + c.name + '](' + resource(root + '/docs/' + c.slug + '.md') + ')')))
      else if (block.type === 'when') out.push('## When to use', bullets(component.use.map(x => x.en)),
        '## Alternatives', bullets(component.avoid.map(x => x.en)))
      else if (block.type === 'install') {
        out.push('## Installation', code('sh', installCommand(slug, 'npm', kit.id)))
      } else if (block.type === 'props') {
        for (const row of component.props) out.push('### ' + row.name + '\n\n`' + row.type + '`' +
          (row.default ? ' (default ' + row.default + ')' : '') + '\n\n' + row.description.en)
      }
    }
    for (const s of sections[slug] ?? []) {
      out.push('## ' + s.title.en)
      if (s.body) out.push(s.body.en)
      if (s.items) out.push(bullets(s.items.map(x => x.en)))
      if (s.install) out.push(code('sh', installCommand(s.install, 'npm', kit.id)))
      if (s.download && kit.download) out.push('[' + kit.download.split('/').pop() + '](' + resource(kit.download) + ')')
      if (s.code) out.push(code(s.file === 'terminal' ? 'sh' : s.file.split('.').pop(), s.code))
      if (s.href) out.push(resource(s.href))
    }
    if (component) out.push('[JSON](' + resource(root + '/r/' + slug + '.json') + ')')
    const url = root + '/docs/' + slug + '.md'
    links.push('[' + (component?.name ?? page.title.en) + '](' + resource(url) + ') — ' + page.description.en)
    const body = out.join('\n\n')
    output(url, body)
    markdown.push(body)
  }
  const other = kit.id === 'svelte' ? 'For Vue 3: ' + resource('/vue/llms.txt') : 'For Svelte 5: ' + resource('/svelte/llms.txt')
  output(root + '/llms.txt', kit.heading + '\n\n' + bullets(links) + '\n\n' + other)
  output(root + '/llms-full.txt', kit.heading + '\n\n' + markdown.join('\n\n---\n\n'))
  return items.length
}
const entries = write(vueKit) + write(svelteKit)
// Where they were before there was a Svelte kit: install commands and prompts out there still ask for them.
for (const name of ['docs', 'r', 'llms.txt', 'llms-full.txt']) cpSync('public/vue/' + name, 'public/' + name, { recursive: true })
output('/changelog.md', releases.map(r => '# v' + r.version + (r.date ? ' (' + r.date + ')' : '') + '\n\n' + bullets(r.changes.map(change => change.en + (change.vue ? ' (Vue)' : '')))).join('\n\n'))
output('/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  [['vue', pages], ['svelte', sveltePages]].flatMap(([name, pages]) => [homeOf(name), changelogOf(name), ...pages.map(p => docsPath(p.slug, name))]).map(path => '  <url><loc>' + pageURL(path) + '</loc></url>').join('\n') + '\n</urlset>')
output('/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + SITE_URL + '/sitemap.xml')
console.log('Generated ' + entries + ' registry entries and ' + (pages.length + sveltePages.length) + ' Markdown pages.')
