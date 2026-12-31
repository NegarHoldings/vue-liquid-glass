import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { catalog, pages } from '../src/docs/content.ts'
import { NO_DEPENDENCIES } from '../src/docs/guides.ts'
import { catalog as svelteCatalog, pages as sveltePages } from '../src/docs/svelte-docs.ts'
import { releases } from '../src/docs/changelog.ts'
import { changelogOf, docsPath, homeOf, ICONS, iconURL, SITE_URL, siteBase } from '../src/site/i18n.ts'
import { imagePath, pageURL } from '../src/site/seo.ts'

const root = '.output/public'
const base = siteBase(process.env.NUXT_APP_BASE_URL)
const href = path => base + path.slice(1)
const read = path => readFileSync(root + path, 'utf8')
// A page's words, without the tags and the marks for code.
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'" }
const words = text => text.replace(/<[^>]*>/g, '').replace(/&(#39|\w+);/g, (all, name) => entities[name] ?? all)
const plain = text => text.replaceAll('`', '')
const checked = new Set()
function verifyLink(url, source) {
  const path = url.split(/[?#]/)[0]
  if (checked.has(path)) return
  assert.ok(path.startsWith(base), source + ' links outside ' + base + ' to ' + url)
  const target = root + '/' + path.slice(base.length)
  assert.ok(existsSync(target), source + ' links to missing ' + url)
  if (statSync(target).isDirectory()) assert.ok(existsSync(target + '/index.html'), url)
  checked.add(path)
}
function verifyHTML(file) {
  const html = read(file)
  assert.doesNotMatch(html, /href="[^"]*(?:\/sponsors|ihh\.org\.tr)|Save Children|navigator\.languages/, file)
  for (const [, url] of html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)) verifyLink(url, file)
  const { svg, ico, touch } = ICONS[file.startsWith('/svelte/') ? 'svelte' : 'vue']
  for (const icon of [svg, ico, touch]) {
    assert.ok(html.includes('href="' + iconURL(base, icon) + '"'), file + ' missing ' + icon)
  }
  return html
}
// Only the static build emits a client fallback for unknown routes.
if (existsSync(root + '/200.html')) {
  verifyHTML('/200.html')
  verifyHTML('/404.html')
}
const { name, version } = JSON.parse(readFileSync('package.json', 'utf8'))
const archive = '/' + name + '-' + version + '.tgz'
assert.ok(statSync(root + archive).size > 1024, archive)
assert.ok(!existsSync(root + '/sponsors/index.html'), 'Unexpected sponsor page')
const llms = read('/vue/llms.txt')
const full = read('/vue/llms-full.txt')
const history = read('/changelog.md')
const changes = words(read('/vue/changelog/index.html'))
for (const release of releases) {
  for (const change of release.changes) assert.ok(history.includes(change.en) && changes.includes(plain(change.en)), release.version)
}
const kit = JSON.parse(readFileSync('.svelte-docs/meta.json', 'utf8'))
const svelteArchive = '/svelte/' + kit.name + '-' + kit.version + '.tgz'
assert.ok(statSync(root + svelteArchive).size > 1024, svelteArchive)
assert.ok(existsSync(root + '/svelte/kit/' + kit.hash + '/index.js'), 'the Svelte examples')
const docs = [
  { root: '/vue', framework: 'vue', pages, catalog, llms, full, archive },
  { root: '/svelte', framework: 'svelte', pages: sveltePages, catalog: svelteCatalog, llms: read('/svelte/llms.txt'), full: read('/svelte/llms-full.txt'), archive: svelteArchive },
]
for (const { root: at, framework, pages, llms, full, archive } of docs) {
  const prose = full.replace(/^```[^]*?^```$/gm, '')
  for (const [, url] of prose.matchAll(/(?:\]\(|^)(\/(?!\/)[^\s)]+)/gm)) verifyLink(url, at + '/llms-full.txt')
  for (const p of pages) {
    const url = docsPath(p.slug, framework)
    const html = verifyHTML(url + '/index.html')
    assert.ok(html.includes('lang="en"'), url)
    assert.ok(html.includes(p.title.en), url)
    assert.ok(!html.includes('hreflang='), url)
    const md = at + '/docs/' + p.slug + '.md'
    assert.ok(llms.includes('](' + href(md) + ')') && full.includes(read(md).trimEnd()), md)
    assert.ok(html.includes('href="' + href(md) + '"'), md)
    if (p.hero) assert.ok(html.includes('data-demo="' + p.hero + '"'), url)
    if (p.slug === 'installation') assert.ok(html.includes('href="' + href(archive) + '"'), url)
    if (framework === 'svelte') {
      // Every example is in the page before its script, and nothing speaks of the other framework but the way over to it.
      assert.doesNotMatch(html, /data-svelte-example[^>]*><\/div>/, url)
      if (p.slug !== 'installation') assert.doesNotMatch(read(md), /\b(?:Vue|Nuxt|v-model|shadcn-vue)\b/, md)
    }
  }
}
for (const slug of ['', homeOf('vue'), homeOf('svelte'), changelogOf('vue'), changelogOf('svelte')]) {
  assert.ok(verifyHTML(slug + '/index.html').includes('<h1'), slug)
}
// What was at the root before there was a Svelte kit still answers.
for (const p of pages) {
  const path = docsPath(p.slug)
  assert.ok(read(path.replace('/vue', '') + '/index.html').includes(href(path)), path)
  assert.equal(read('/docs/' + p.slug + '.md'), read('/vue/docs/' + p.slug + '.md'))
}
assert.ok(read('/changelog/index.html').includes(href(changelogOf('vue'))))
for (const slug of ['index', 'liquid-glass', ...catalog.map(p => p.slug)]) assert.equal(read('/r/' + slug + '.json'), read('/vue/r/' + slug + '.json'))
// What search engines and shared links read.
const sitemap = read('/sitemap.xml')
for (const paths of [[homeOf('vue'), changelogOf('vue'), ...pages.map(p => docsPath(p.slug))], [homeOf('svelte'), changelogOf('svelte'), ...sveltePages.map(p => docsPath(p.slug, 'svelte'))]]) {
  const seen = new Set()
  for (const path of paths) {
    const html = read(path.replace(/\/$/, '') + '/index.html')
    const meta = key => html.match(new RegExp('<meta (?:name|property)="' + key + '" content="([^"]*)"'))?.[1]
    const about = meta('description')
    assert.ok(about && about.length >= 50 && about.length <= 200 && !seen.has(about), path + ' description: ' + about)
    seen.add(about)
    assert.ok(html.includes('<link rel="canonical" href="' + pageURL(path) + '"'), path + ' canonical')
    assert.equal(meta('og:image'), SITE_URL + imagePath(path), path)
    assert.ok(meta('og:title') && meta('twitter:card') && existsSync(root + imagePath(path)), path + ' share image')
    assert.ok(sitemap.includes('<loc>' + pageURL(path) + '</loc>'), path + ' sitemap')
  }
}
for (const { root: at, catalog } of docs) {
  const registry = JSON.parse(read(at + '/r/index.json'))
  for (const slug of ['liquid-glass', ...catalog.map(p => p.slug)]) {
    assert.equal(registry.items.find(i => i.name === slug)?.href, href(at + '/r/' + slug + '.json'))
    const item = JSON.parse(read(at + '/r/' + slug + '.json'))
    assert.ok(item.files.length > 0)
    assert.equal(item.dependencies.length === 0, NO_DEPENDENCIES.includes(slug), slug + ' dependencies')
    for (const file of item.files) assert.equal(file.content, readFileSync(file.target ? file.target.replace('liquid-glass/', '.svelte-docs/lib/') : 'src/' + file.path, 'utf8'), file.path ?? file.target)
  }
}
console.log('Verified HTML, Markdown, live demos, registry, package archive and ' + checked.size + ' local URLs under ' + base)
