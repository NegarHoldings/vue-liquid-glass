import assert from 'node:assert/strict'
import { existsSync, readFileSync, statSync } from 'node:fs'
import { catalog, pages } from '../src/docs/content.ts'
import { NO_DEPENDENCIES } from '../src/docs/guides.ts'
import { releases } from '../src/docs/changelog.ts'
import { docsPath, iconURL, SITE_URL, siteBase } from '../src/site/i18n.ts'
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
  for (const icon of ['/favicon.svg', '/favicon.ico', '/apple-touch-icon.png']) {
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
const llms = read('/llms.txt')
const full = read('/llms-full.txt')
const history = read('/changelog.md')
const changes = words(read('/changelog/index.html'))
for (const release of releases) {
  for (const change of release.changes) assert.ok(history.includes(change.en) && changes.includes(plain(change.en)), release.version)
}
const prose = full.replace(/^```[^]*?^```$/gm, '')
for (const [, url] of prose.matchAll(/(?:\]\(|^)(\/(?!\/)[^\s)]+)/gm)) verifyLink(url, '/llms-full.txt')
for (const p of pages) {
  const url = docsPath(p.slug)
  const html = verifyHTML(url + '/index.html')
  assert.ok(html.includes('lang="en"'), url)
  assert.ok(html.includes(p.title.en), url)
  assert.ok(!html.includes('hreflang='), url)
  const md = '/docs/' + p.slug + '.md'
  assert.ok(llms.includes('](' + href(md) + ')') && full.includes(read(md).trimEnd()), md)
  assert.ok(html.includes('href="' + href(md) + '"'), md)
  if (p.hero) assert.ok(html.includes('data-demo="' + p.hero + '"'), url)
  if (p.slug === 'installation') assert.ok(html.includes('href="' + href(archive) + '"'), url)
}
for (const slug of ['/', '/changelog']) {
  assert.ok(verifyHTML(slug.replace(/\/$/, '') + '/index.html').includes('<h1'), slug)
}
// What search engines and shared links read.
const sitemap = read('/sitemap.xml')
const seen = new Set()
for (const path of ['/', '/changelog', ...pages.map(p => docsPath(p.slug))]) {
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
const registry = JSON.parse(read('/r/index.json'))
for (const slug of ['liquid-glass', ...catalog.map(p => p.slug)]) {
  assert.equal(registry.items.find(i => i.name === slug)?.href, href('/r/' + slug + '.json'))
  const item = JSON.parse(read('/r/' + slug + '.json'))
  assert.ok(item.files.length > 0)
  assert.equal(item.dependencies.length === 0, NO_DEPENDENCIES.includes(slug), slug + ' dependencies')
  for (const file of item.files) assert.equal(file.content, readFileSync('src/' + file.path, 'utf8'), file.path)
}
console.log('Verified HTML, Markdown, live demos, registry, package archive and ' + checked.size + ' local URLs under ' + base)
