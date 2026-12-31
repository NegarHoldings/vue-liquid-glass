import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { catalog, pages } from '../src/docs/content'
import { blocksOf } from '../src/docs/page-blocks'
import { docsPath } from '../src/site/i18n'

const issues = new WeakMap<Page, string[]>()
const brand = { name: 'Liquid Glass', exact: true }
test.beforeEach(({ page }) => {
  const errors: string[] = []
  issues.set(page, errors)
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error' || /hydration.*mismatch|\[Vue warn\]/i.test(message.text())) {
      errors.push(message.text().slice(0, 230))
    }
  })
})
test.afterEach(({ page }) => { expect(issues.get(page)).toEqual([]) })

test('landing confirms via keyboard, opens component docs and reveals the actual Vue file', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  await page.locator('[data-hero]').getByRole('slider').press('End')
  await expect(page).toHaveURL(/\/docs\/?$/)
  await page.locator('#components').getByRole('link', { name: 'Button', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Button')
  await page.locator('#preview').getByRole('tab', { name: 'Code', exact: true }).click()
  await expect(page.locator('#preview pre')).toHaveText(readFileSync('src/docs/demos/glass-button-clear.vue', 'utf8').trimEnd())
  await page.locator('#preview').getByRole('tab', { name: 'Preview' }).click()
  await expect(page.locator('#preview').getByRole('button', { name: 'Play' })).toBeVisible()
  const footer = page.getByRole('contentinfo')
  await expect(page.getByRole('banner').getByRole('link', brand)).toHaveAttribute('href', '/vue')
  await expect(footer.getByRole('link', brand)).toHaveAttribute('href', '/vue')
  await expect(footer.getByRole('link', { name: 'Supported by Negar Holdings' })).toHaveAttribute('href', 'https://negarholdings.com/')
  await footer.getByRole('link', brand).click()
  await expect(page).toHaveURL(/\/vue\/?$/)
  await expect(page.locator('[data-hero]').getByRole('slider')).toBeVisible()
})

test('mobile menu, theme persistence and documentation navigation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/vue/docs/tabs')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await page.getByRole('dialog').getByRole('link', { name: 'Installation' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Installation')
  await page.getByRole('button', { name: 'Toggle theme' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('main')).toContainText('nuxt-vue-liquid-glass/style.css')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await page.getByRole('button', { name: 'Menu', exact: true }).click()
  await page.getByRole('dialog').getByRole('link', brand).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page).toHaveURL(/\/vue\/?$/)
})

test('the install command follows the package manager, by click and by arrow key, and the choice is kept', async ({ page }) => {
  await page.goto('/vue/docs/tabs')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const command = page.locator('article [role="tabpanel"] code').filter({ hasText: 'shadcn-vue' })
  const tab = (name: string) => page.getByRole('tab', { name, exact: true })
  await expect(command).toHaveText(/^npx shadcn-vue@[\d.]+ add https:\/\/\S+\/r\/tabs\.json$/)
  await tab('pnpm').click()
  await expect(command).toHaveText(/^pnpm dlx shadcn-vue@/)
  await tab('pnpm').press('ArrowLeft')
  await expect(tab('bun')).toBeFocused()
  await expect(command).toHaveText(/^bunx --bun shadcn-vue@/)
  await page.goto('/')
  const start = page.locator('#start')
  await expect(start.getByRole('button', { name: /^Copy: bunx --bun .*\/r\/liquid-glass\.json$/ })).toBeVisible()
  await start.getByRole('button', { name: 'Claude', exact: true }).click()
  await expect(start.getByRole('button', { name: /^Copy: Add Liquid Glass .*\/llms\.txt .*bunx --bun / })).toBeVisible()
  await start.getByRole('button', { name: 'pnpm', exact: true }).click()
  await expect(start.getByRole('button', { name: /^Copy: pnpm dlx / })).toBeVisible()
})

test('only the docs sidebar and the mobile menu link to the React version', async ({ page }) => {
  const react = page.locator('a[href*="onemorethink.dev"], a[href*="bilalgursen"], a[href*="onurgultekin"]')
  for (const path of ['/', '/vue/changelog', '/vue/docs/sweep']) {
    await page.goto(path)
    await expect(page.locator('main a, footer a').first()).toBeAttached()
    await expect(react).toHaveCount(path === '/' ? 0 : 1)
  }
  await expect(page.getByRole('complementary').getByRole('link', { name: /React/ })).toHaveAttribute('href', 'https://liquidglass.onemorethink.dev/docs')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('style#glass-critical')).toHaveCount(0) // hydrated: a click before is lost
  await page.getByRole('button', { name: 'Menu' }).click()
  await expect(page.getByRole('dialog').getByRole('link', { name: /React/ })).toHaveAttribute('href', 'https://liquidglass.onemorethink.dev/docs')
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'RealMrHex', includeHidden: true })).toHaveAttribute('href', 'https://github.com/RealMrHex')
})

test('only the page turns make a sound', async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { sounds: number }
    w.sounds = 0
    for (const node of [AudioBufferSourceNode, OscillatorNode]) {
      const start = node.prototype.start
      node.prototype.start = function (...args) { w.sounds++; return start.apply(this, args) }
    }
  })
  const sounds = () => page.evaluate(() => (window as unknown as { sounds: number }).sounds)
  await page.goto('/vue/docs/tabs')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  await page.locator('main').getByText('pnpm', { exact: true }).first().click()
  await page.getByRole('complementary').getByRole('link', { name: /^Card/ }).click({ timeout: 5000 })
  await expect(page).toHaveURL(/\/docs\/card/)
  await page.waitForTimeout(300)
  expect(await sounds()).toBe(0)
  await page.getByRole('banner').getByRole('button', { name: 'Toggle theme' }).click()
  await expect.poll(sounds, { timeout: 8000 }).toBeGreaterThan(0)
})

test('the footer lens rests on the name, follows the pointer and stays out of the way of the keyboard', async ({ page }) => {
  await page.goto('/vue/docs/ai')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const area = page.locator('footer [data-glass-magnifier]')
  const lens = area.locator('[data-magnifier-lens]')
  await area.scrollIntoViewIfNeeded()
  await expect(lens).toHaveAttribute('data-glass-ready', '')
  await expect(area).toHaveAttribute('aria-hidden', 'true')
  await expect(area).not.toHaveAttribute('tabindex')
  const box = (await area.boundingBox())!
  const middle = async () => { const b = (await lens.boundingBox())!; return b.x + b.width / 2 - box.x }
  expect(await middle()).toBeGreaterThan(box.width / 2)
  await page.mouse.move(box.x + box.width * .25, box.y + box.height / 2, { steps: 5 })
  await expect.poll(async () => Math.abs(await middle() - box.width * .25)).toBeLessThan(3)
  await page.getByRole('contentinfo').getByRole('button', { name: 'Back to top' }).click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
})

test('source registry, Markdown and package download match the local build', async ({ page, request }) => {
  await page.goto('/vue/docs/installation')
  const link = page.locator('main a[download]')
  if (await link.count()) {
    const pending = page.waitForEvent('download')
    await link.click()
    const download = await pending
    expect(readFileSync(await download.path())).toEqual(readFileSync('public/' + download.suggestedFilename()))
  } else {
    await expect(page.locator('main')).toContainText('npm pack')
  }
  const source = (await (await request.get('/vue/r/button.json')).json()).files
  expect(source.find((file: { path: string }) => file.path.endsWith('/glass-button.ts')).content)
    .toEqual(readFileSync('src/components/liquid-glass/glass-button.ts', 'utf8'))
  const index = await (await request.get('/vue/llms.txt')).text()
  for (const p of pages) expect(index).toContain('/vue/docs/' + p.slug + '.md')
})

test('all detail pages hydrate on a narrow screen without script errors or horizontal page scroll', async ({ page }) => {
  test.setTimeout(180_000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const p of catalog) {
    await test.step(p.slug, async () => {
      const response = await page.goto(docsPath(p.slug))
      expect(await response?.text()).toContain('data-demo="' + p.hero + '"')
      await expect(page.locator('style#glass-critical')).toHaveCount(0)
      await expect(page.locator('[data-demo="' + p.hero + '"]')).toBeVisible()
      await expect(page.locator('article [data-demo]')).toHaveCount(blocksOf(p).filter(block => block.type === 'demo').length + 1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth), p.slug).toBeLessThanOrEqual(390)
      expect(issues.get(page), p.slug).toEqual([])
    })
  }
})

test('copying the install command turns the title and hands back to plain text', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const start = page.locator('#start'), title = start.getByRole('heading')
  await expect(title).toHaveText('Ready when you are.')
  await start.getByRole('button', { name: 'Cursor', exact: true }).click()
  await start.getByRole('button', { name: /^Copy: / }).click()
  await expect(title).toHaveAccessibleName('Now ask Cursor.')
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('/llms.txt')
  // The letters that turn are gone once they have arrived, and the first words come back.
  await expect(title.locator('[aria-hidden]')).toHaveCount(0)
  await expect(title).toHaveAccessibleName('Ready when you are.', { timeout: 8000 })
})

test('the cards under the museum do what they say', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const card = (title: string) => page.locator('section').filter({ has: page.getByRole('heading', { name: title, exact: true }) }).last()
  const keyboard = card('It knows the keyboard.')
  await keyboard.getByRole('radio', { name: 'Day' }).click()
  await keyboard.getByRole('button', { name: 'Right arrow key' }).click()
  await expect(keyboard.getByRole('radio', { name: 'Week' })).toBeChecked()
  // The bead swings, the page draws, and then it draws nothing at all.
  const rest = card('It rests when you do.')
  await rest.evaluate(el => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
  await page.mouse.move(2, 2)
  await expect(rest.getByText('At rest')).toBeVisible({ timeout: 12_000 })
  await expect(rest.locator('b')).toHaveText('0')
  await rest.getByRole('button', { name: 'Flick the bead' }).press('Enter')
  await expect(rest.getByText('Drawing')).toBeVisible()
  await expect(rest.locator('b')).not.toHaveText('0')
  await expect(rest.getByText('At rest')).toBeVisible({ timeout: 12_000 })
  const plain = card('It is never a blank box.')
  const button = plain.getByRole('button', { name: 'Play' })
  await expect(button.locator('canvas').first()).toBeVisible()
  await plain.getByRole('switch', { name: 'WebGL2' }).click()
  await expect(button.locator('canvas').first()).toBeHidden()
  await expect(button).toBeVisible()
})

test('the landing museum goes round without an end, and its components work', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const row = page.locator('[data-museum]')
  const stands = row.locator('[data-demo]')
  const count = await stands.count()
  expect(new Set(await stands.evaluateAll(all => all.map(el => el.getAttribute('data-demo')))).size).toBe(count)
  await row.scrollIntoViewIfNeeded()
  await row.hover({ position: { x: 5, y: 5 } })
  /** What stands in the middle of the row, and whether the row is filled from edge to edge with mounted components. */
  const look = () => row.evaluate((el) => {
    const all = [...el.querySelectorAll('[data-demo]')], width = el.clientWidth
    const boxes = all.map((s, i) => ({ i, left: s.getBoundingClientRect().left, right: s.getBoundingClientRect().right, empty: !s.childElementCount }))
      .filter(b => b.right > 0 && b.left < width).sort((a, b) => a.left - b.left)
    return {
      middle: boxes.find(b => b.right > width / 2 - 11)!.i,
      full: boxes[0]!.left <= 21 && boxes.at(-1)!.right >= width - 21 && boxes.every((b, n) => !n || Math.abs(b.left - boxes[n - 1]!.right - 20) < 1),
      empty: boxes.some(b => b.empty),
    }
  })
  const first = await look()
  const lap = await row.evaluate(el => (el.querySelectorAll('li')[1]!.offsetLeft - el.querySelector('li')!.offsetLeft) * el.querySelectorAll('li').length)
  for (const way of [1, -1]) {
    for (let n = 0; n < 11; n++) {
      await row.evaluate((el, by) => { el.scrollLeft += by }, way * lap / 8)
      await expect.poll(look).toMatchObject({ full: true, empty: false })
    }
  }
  expect((await look()).middle).toBe(first.middle)
  // Held while pointed at, and on its way again afterwards.
  const at = () => row.evaluate(el => el.scrollLeft)
  const held = await at()
  await page.waitForTimeout(1600)
  expect(await at()).toBe(held)
  await page.mouse.move(2, 80)
  await expect.poll(at).toBeGreaterThan(held + 5)
  // Carried by a stand with the mouse.
  const box = (await row.boundingBox())!
  await page.mouse.move(box.x + 700, box.y + 12)
  const from = await at()
  await page.mouse.down()
  await page.mouse.move(box.x + 400, box.y + 12, { steps: 6 })
  expect(await at()).toBeGreaterThan(from + 200)
  await page.mouse.up()
})

test('dragging the landing slide opens the gallery with motion enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  const slider = page.locator('[data-hero] [data-glass-host][data-state]')
  await expect(slider).toHaveAttribute('data-state', 'idle')
  await page.waitForFunction(() => !document.querySelector('[data-sweep-keep]')?.parentElement?.getAnimations().some(a => a.playState === 'running'))
  const rect = await slider.boundingBox()
  if (!rect) throw new Error('Missing landing slider')
  const y = rect.y + rect.height / 2
  await page.mouse.move(rect.x + rect.height / 2, y)
  await page.mouse.down()
  await page.mouse.move(rect.x + rect.width - 5, y, { steps: 10 })
  await page.mouse.up()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Introduction', { timeout: 20_000 })
  await expect(page.locator('#components [data-demo="glass-button-clear"] button')).toBeVisible()
  await page.locator('#components a[href="/vue/docs/tabs"]').click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tabs')
})

test.describe('a browser in another language', () => {
  test.use({ locale: 'tr-TR', reducedMotion: 'reduce' })
  test('opens the English site and keeps the section across a reload', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('style#glass-critical')).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.locator('header').first()).toBeInViewport()
    await expect(page.locator('a[href*="/sponsors"], a[href*="ihh.org.tr"]')).toHaveCount(0)
    await page.goto('/vue/docs/tabs/?sample=1#preview')
    await expect(page.locator('style#glass-critical')).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await page.reload()
    await expect(page.locator('style#glass-critical')).toHaveCount(0)
    await expect(page).toHaveURL(/\/docs\/tabs\/?\?sample=1#preview$/)
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })
})

test('Docs opens on hover, the highlight follows its neighbours and keyboard navigation returns to the trigger', async ({ page }) => {
  await page.goto('/vue/docs/ai')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const nav = page.getByRole('navigation', { name: 'Primary' })
  const trigger = nav.getByRole('button', { name: 'Docs' })
  const highlight = nav.locator('.dock-highlight')
  const menu = page.locator('#docs-panel')
  const installation = nav.getByRole('link', { name: 'Installation', exact: true })
  await trigger.hover()
  await expect(menu).toBeVisible()
  await expect(highlight).toHaveCSS('opacity', '1')
  const initialX = (await highlight.boundingBox())!.x
  await installation.hover()
  await expect(menu).toBeHidden()
  await expect.poll(async () => (await highlight.boundingBox())!.x).toBeGreaterThan(initialX + 30)
  await trigger.focus()
  await trigger.press('ArrowDown')
  await expect(menu.getByRole('link').first()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(menu.getByRole('link').nth(1)).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(menu).toBeHidden()
  await trigger.press('ArrowRight')
  await expect(installation).toBeFocused()
  await installation.press('Enter')
  await expect(page).toHaveURL(/\/docs\/installation\/?$/)
})

test('a live example keeps its selection when opening and closing the Vue code', async ({ page }) => {
  await page.goto('/vue/docs/tabs')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const preview = page.locator('#preview')
  const month = preview.getByRole('radio', { name: 'Month' })
  await month.click()
  await expect(month).toBeChecked()
  await preview.getByRole('tab', { name: 'Preview' }).press('ArrowRight')
  await expect(preview.locator('pre')).toContainText('<GlassTabs')
  await page.keyboard.press('ArrowLeft')
  await expect(month).toBeChecked()
})

test('desktop table of contents tracks scrolling, including with reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('/vue/docs/tabs')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const list = page.getByRole('navigation', { name: 'On this page' })
  const marker = list.locator('span[aria-hidden]')
  const usage = list.getByRole('link', { name: 'Usage' })
  await expect(marker).toBeVisible()
  await expect(list.locator('[aria-current="location"]')).toHaveText('Installation')
  const y = (await marker.boundingBox())!.y
  await usage.click()
  await expect(usage).toHaveAttribute('aria-current', 'location')
  await expect.poll(async () => (await marker.boundingBox())!.y).toBeGreaterThan(y)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(marker).toHaveCSS('transition-property', 'none')
  await page.locator('#api-reference').evaluate(el => el.scrollIntoView())
  await expect(list.getByRole('link', { name: 'API reference' })).toHaveAttribute('aria-current', 'location')
})

test('a component page opens its changes, and all of them lead to the changelog for that component', async ({ page }) => {
  await page.goto('/vue/docs/date-reel')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const news = page.locator('details[data-news]')
  await news.locator('summary').click()
  await news.getByRole('link', { name: /All changes/ }).click()
  await expect(page).toHaveURL(/\/changelog\/?\?c=date-reel$/)
  await expect(page.getByRole('combobox', { name: 'Component' })).toHaveValue('date-reel')
  const main = page.locator('main article')
  await expect(main).toContainText('With reduced motion on, the mouse wheel')
  await expect(main).not.toContainText('Tab Bar holds the main sections')
})

test('the card playground writes the code of what it shows', async ({ page }) => {
  await page.goto('/vue/docs/card')
  await expect(page.locator('style#glass-critical')).toHaveCount(0)
  const playground = page.locator('[data-playground]')
  await playground.getByRole('radiogroup', { name: 'Tint' }).getByText('Tinted').click()
  await playground.getByRole('button', { name: 'Blue' }).click()
  await playground.getByRole('radiogroup', { name: 'Page' }).getByText('Dark').click()
  await expect(playground.locator('[data-glass-host]').first()).toHaveAttribute('data-glass-tone', 'dark')
  await playground.getByRole('button', { name: 'Code' }).click()
  await expect(playground.locator('pre')).toContainText('tint-amount="tinted"')
  await expect(playground.locator('pre')).toContainText('tint-color="#0088ffb3"')
})

test('the Svelte side has a landing, a logo and components of its own', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/svelte/')
  await expect(page).toHaveTitle(/^Liquid Glass for Svelte/)
  await expect(page.locator('h1')).toContainText('Svelte!')
  await expect(page.locator('main')).not.toContainText(/(?<!For )\bVue\b/)
  await expect(page.locator('header img')).toHaveAttribute('src', /logo-svelte-small/)
  await expect(page.locator('link[rel=icon][type="image/svg+xml"]')).toHaveAttribute('href', /favicon-svelte/)
  const museum = page.locator('[data-museum]')
  await museum.scrollIntoViewIfNeeded()
  await expect(museum.locator('[data-svelte-example] [data-glass-host][data-glass-ready]').first()).toBeAttached()
  await expect(page.locator('#start button[aria-label*="shadcn-svelte"]')).toHaveCount(1)
  await page.evaluate(() => scrollTo(0, 0))
  await page.locator('header').getByRole('link', { name: 'For Vue' }).click()
  await expect(page).toHaveURL(/\/vue\/?$/)
  await expect(page.locator('h1')).toContainText('Vue!')
  await expect(page.locator('header img')).toHaveAttribute('src', /logo-small/)
  await expect(page.locator('link[rel=icon][type="image/svg+xml"]')).toHaveCount(1)
  await expect(page.locator('link[rel=icon][type="image/svg+xml"]')).toHaveAttribute('href', /favicon\.svg/)
  expect(errors).toEqual([])
})

test('the addresses Vue had before /vue lead on', async ({ page }) => {
  for (const [from, to] of [['/docs/tabs/', '/vue/docs/tabs'], ['/docs/', '/vue/docs'], ['/changelog/', '/vue/changelog']]) {
    await page.goto(from!)
    await expect(page).toHaveURL(new RegExp(to + '/?$'))
    await expect(page.locator('h1')).toBeVisible()
  }
})

test('both frameworks mark the same components as new or updated', async ({ page }) => {
  const marks = async (path: string) => {
    await page.goto(path)
    await expect(page.locator('[data-news]')).toHaveCount(1)
    return (await page.locator('aside nav').allInnerTexts()).find(text => text.includes('Dialog'))
  }
  const vue = await marks('/vue/docs/dialog')
  expect(vue).toMatch(/\b(new|updated)\b/i)
  expect(await marks('/svelte/docs/dialog')).toBe(vue)
})
