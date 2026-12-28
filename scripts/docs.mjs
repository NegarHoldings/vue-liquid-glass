import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { posix, dirname } from 'node:path'
import { preProcessFile } from 'typescript'
import { catalog, pages } from '../src/docs/content.ts'
import { archiveName, sections } from '../src/docs/guides.ts'
import { releases } from '../src/docs/changelog.ts'
import { blocksOf } from '../src/docs/page-blocks.ts'
import { docsPath, installCommand, SITE_URL, siteBase, siteURL } from '../src/site/i18n.ts'
import { pageURL } from '../src/site/seo.ts'

const baseURL = siteBase(process.env.NUXT_APP_BASE_URL)
const download = existsSync('public/' + archiveName)
  ? '[' + archiveName + '](' + siteURL(baseURL, '/' + archiveName) + ')'
  : ''
const { version, dependencies } = JSON.parse(readFileSync('package.json', 'utf8'))
// These folders hold only what this script writes: a component removed since leaves nothing behind.
for (const folder of ['public/docs', 'public/r']) rmSync(folder, { recursive: true, force: true })
const read = path => readFileSync(path, 'utf8')
function output(path, body) {
  const filename = 'public' + path
  mkdirSync(dirname(filename), { recursive: true })
  writeFileSync(filename, body + '\n')
}
const outputJSON = (path, data) => output('/r/' + path + '.json', JSON.stringify(data, null, 2))

// Every source registry entry includes its transitive relative imports.
function registryItem(slug, entries, title, description) {
  const files = new Map()
  const deps = new Set()
  function visit(name) {
    if (name.startsWith('../') || posix.isAbsolute(name)) throw new Error('Outside kit: ' + name)
    if (files.has(name)) return
    const path = 'components/liquid-glass/' + name + '.ts'
    const content = read('src/' + path)
    // No target: the CLI then follows the project's own aliases, so Nuxt 4 gets app/components.
    files.set(name, { path, type: 'registry:component', content })
    for (const { fileName: specifier } of preProcessFile(content, true, true).importedFiles) {
      if (specifier.startsWith('.')) visit(posix.join(posix.dirname(name), specifier.replace(/\.ts$/, '')))
      else if (specifier === 'vue') continue
      else if (specifier.startsWith('@ui-sdk/')) {
        // Core and Vue come together, at the same exact version.
        for (const [dep, v] of Object.entries(dependencies)) deps.add(dep + '@' + v)
      } else throw new Error('Non-portable import in ' + name + ': ' + specifier)
    }
  }
  entries.forEach(visit)
  const item = { $schema: 'https://shadcn-vue.com/schema/registry-item.json', name: slug, type: 'registry:block', title, description, dependencies: [...deps], files: [...files.values()], license: read('LICENSE') }
  outputJSON(slug, item)
  return { name: slug, description, dependencies: item.dependencies, href: siteURL(baseURL, '/r/' + slug + '.json') }
}

const items = catalog.map(page => registryItem(page.slug,
  page.slug === 'tabs' ? [page.entry, 'glass-counter'] : [page.entry], page.name, page.description.en))
items.unshift(registryItem('liquid-glass', ['index'], 'Liquid Glass UI', 'Every component of Liquid Glass UI for Vue 3'))
outputJSON('index', { name: 'nuxt-vue-liquid-glass', version, items })

const code = (lang, source) => ['```' + lang, source.trimEnd(), '```'].join('\n')
const demo = id => code('vue', read('src/docs/demos/' + id + '.vue'))
const bullets = items => items.map(s => '- ' + s).join('\n')
const resource = url => siteURL(baseURL, url)
const markdown = []
const links = []
for (const page of pages) {
  const slug = page.slug
  const component = catalog.find(p => p.slug === slug)
  const out = ['# ' + page.title.en, page.description.en]
  if (component) out.push('## ' + component.name, component.signature.en, demo(component.hero))
  for (const block of blocksOf(component ?? page)) {
    if (block.type === 'p') out.push(block.text.en)
    else if (block.type === 'h') out.push('## ' + block.text.en)
    else if (block.type === 'note') out.push('> ' + block.text.en)
    else if (block.type === 'list') out.push(bullets(block.items.map(x => x.en)))
    else if (block.type === 'code') out.push(code(block.title.split('.').pop(), block.code))
    else if (block.type === 'demo') out.push('### ' + (block.title?.en ?? block.id), demo(block.id))
    else if (block.type === 'index') out.push(bullets(catalog.map(c => '[' + c.name + '](' + resource('/docs/' + c.slug + '.md') + ')')))
    else if (block.type === 'when') out.push('## When to use', bullets(component.use.map(x => x.en)),
      '## Alternatives', bullets(component.avoid.map(x => x.en)))
    else if (block.type === 'install') {
      out.push('## Installation', code('sh', installCommand(slug)))
    } else if (block.type === 'props') {
      for (const row of component.props) out.push('### ' + row.name + '\n\n`' + row.type + '`' +
        (row.default ? ' (default ' + row.default + ')' : '') + '\n\n' + row.description.en)
    }
  }
  for (const s of sections[slug] ?? []) {
    out.push('## ' + s.title.en)
    if (s.body) out.push(s.body.en)
    if (s.items) out.push(bullets(s.items.map(x => x.en)))
    if (s.install) out.push(code('sh', installCommand(s.install)))
    if (s.download && download) out.push(download)
    if (s.code) out.push(code(s.file === 'terminal' ? 'sh' : s.file.split('.').pop(), s.code))
    if (s.href) out.push(resource(s.href))
  }
  if (component) out.push('[JSON](' + resource('/r/' + slug + '.json') + ')')
  const url = '/docs/' + slug + '.md'
  links.push('[' + (component?.name ?? page.title.en) + '](' + siteURL(baseURL, url) + ') — ' + page.description.en)
  const body = out.join('\n\n')
  output(url, body)
  markdown.push(body)
}
const title = '# Liquid Glass UI · Vue 3 · Nuxt'
output('/llms.txt', title + '\n\n' + bullets(links))
output('/llms-full.txt', title + '\n\n' + markdown.join('\n\n---\n\n'))
output('/changelog.md', releases.map(r => '# v' + r.version + (r.date ? ' (' + r.date + ')' : '') + '\n\n' + bullets(r.changes.map(change => change.en + (change.vue ? ' (Vue)' : '')))).join('\n\n'))
output('/sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['/', '/changelog', ...pages.map(p => docsPath(p.slug))].map(path => '  <url><loc>' + pageURL(path) + '</loc></url>').join('\n') + '\n</urlset>')
output('/robots.txt', 'User-agent: *\nAllow: /\n\nSitemap: ' + SITE_URL + '/sitemap.xml')
console.log('Generated ' + items.length + ' registry entries and ' + pages.length + ' Markdown pages.')
