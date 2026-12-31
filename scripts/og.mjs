// Draws the image a shared link shows, one for each page, on the light of the landing page. It needs a running site:
// npm run dev, then npm run og (PLAYWRIGHT_BASE_URL for another address, OG_CHANNEL=chrome for the installed Chrome).
// The Vue home.jpg is .github/images/social-preview.png, saved as a JPEG.
import { mkdirSync } from 'node:fs'
import { chromium } from '@playwright/test'
import { pages } from '../src/docs/content.ts'
import { pages as sveltePages } from '../src/docs/svelte-docs.ts'
import { changelogOf, docsPath, ICONS } from '../src/site/i18n.ts'
import { imagePath, short, SITE_NAMES } from '../src/site/seo.ts'

mkdirSync('public/og/svelte', { recursive: true })
const cards = [...pages.map(p => [docsPath(p.slug), p.title.en, p.description.en]), ...['vue', 'svelte'].map(name => [changelogOf(name), 'Changelog', 'What is new, what got better and what was fixed.', SITE_NAMES[name]]),
  ['/svelte', 'So Svelte!', 'Liquid glass components with real refraction, made for Svelte. Copy the source and make it yours.', SITE_NAMES.svelte],
  ...sveltePages.map(p => [docsPath(p.slug, 'svelte'), p.title.en, p.description.en, SITE_NAMES.svelte])]
  // `npm run og -- svelte` draws only one framework's.
  .filter(([path]) => path.startsWith('/' + (process.argv[2] ?? '')))
const browser = await chromium.launch({ channel: process.env.OG_CHANNEL })
const page = await browser.newPage({ viewport: { width: 1280, height: 640 }, colorScheme: 'dark' })
await page.goto(process.env.PLAYWRIGHT_BASE_URL ?? 'http://127.0.0.1:3000/')
await page.waitForTimeout(2500)
await page.evaluate(() => {
  const hero = document.querySelector('[data-hero]')
  const light = hero.querySelector('canvas')
  document.querySelector('header')?.remove()
  hero.style.cssText = 'position:fixed;inset:0;z-index:100;height:640px'
  hero.lastElementChild.remove()
  const card = document.createElement('div')
  card.id = 'og'
  card.style.cssText = 'position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding-top:74px;text-align:center;color:#f4f4f5'
  card.innerHTML = '<div style="display:flex;align-items:center;gap:14px;font:400 30px/1 Cal Sans;word-spacing:.1em"><img src="/logo.png" width="52" height="52"><span></span></div><h1 style="margin:44px 0 0;font:400 136px/1 Cal Sans;letter-spacing:-.01em;white-space:nowrap"></h1><p style="margin:26px 0 0;max-width:920px;font-size:28px;line-height:1.4;color:#a1a1aa;text-wrap:balance"></p>'
  light.after(card)
})
await page.waitForTimeout(1500)
for (const [path, title, text, site = SITE_NAMES.vue] of cards) {
  await page.evaluate(async ([title, text, site, logo]) => {
    const image = document.querySelector('#og img')
    if (image.getAttribute('src') !== logo) { image.src = logo; await image.decode() }
    document.querySelector('#og span').textContent = site
    const h = document.querySelector('#og h1')
    h.textContent = title
    h.style.fontSize = '136px'
    h.style.fontSize = Math.min(136, 136 * 1100 / h.offsetWidth) + 'px'
    document.querySelector('#og p').textContent = text
  }, [title, short(text, 120), site, ICONS[site === SITE_NAMES.svelte ? 'svelte' : 'vue'].logo])
  await page.waitForTimeout(60)
  await page.screenshot({ path: 'public' + imagePath(path), type: 'jpeg', quality: 88 })
}
await browser.close()
console.log('Drew ' + cards.length + ' share images.')
