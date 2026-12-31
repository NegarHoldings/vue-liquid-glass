import { expect, webkit } from '@playwright/test'

// Optional WebKit smoke test. Run against a local static build with Playwright WebKit installed.
const baseURL = process.env.PLAYWRIGHT_BASE_URL || 'http://127.0.0.1:3434'
const browser = await webkit.launch()
try {
  const page = await browser.newPage({
    baseURL, isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 }, deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(10000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', entry => {
    if (/hydration.*mismatch|Unhandled error during execution/i.test(entry.text())) errors.push(entry.text().slice(0, 240))
  })
  const example = id => page.locator('[data-demo="glass-' + id + '"]')
  const button = (scope, name) => scope.getByRole('button', { name, exact: true })
  const loaded = new Set()
  async function visit(slug, demo = slug + '-basic', style = 'liquid-glass') {
    const url = new URL('/vue/docs/' + slug, baseURL).href
    const response = await page.goto(url)
    expect(response.url()).toBe(url)
    // WebKit can report a 304 when the second viewport revalidates a page.
    // Require a successful navigation and a hydrated demo before trusting its cache.
    const revalidated = response.status() === 304 && loaded.has(url)
    expect(response.ok() || revalidated, slug + ' at ' + page.viewportSize().width + 'px returned HTTP ' + response.status()).toBe(true)
    const stage = example(demo)
    await expect(stage).toBeVisible()
    await expect(page.locator('#glass-critical')).toHaveCount(0)
    await expect(page.locator('style[data-glass-style="' + style + '"]')).toHaveCount(1)
    await checkBounds(slug)
    loaded.add(url)
    return stage
  }
  async function checkBounds(slug) {
    // Background grids deliberately bleed past the stage. Check usable controls.
    const controls = page.locator('article [data-demo] :is(button, a, input, [role="toolbar"])')
    await expect.poll(() => controls.evaluateAll(nodes => nodes.flatMap(control => {
      const box = control.getBoundingClientRect()
      const stage = control.closest('[data-demo]')
      const bounds = stage.getBoundingClientRect()
      return box.width > 1 && (box.left < bounds.left - 1 || box.right > bounds.right + 1)
        ? [stage.dataset.demo + ' ' + (control.getAttribute('aria-label') || control.tagName)] : []
    })), { message: slug + ' controls clipped' }).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width)
  }
  const input = await visit('input')
  const submit = input.getByRole('button', { name: 'Subscribe' })
  await submit.tap()
  await expect(input.getByRole('textbox')).toBeFocused()
  await expect(input.locator('[aria-hidden="true"]').getByText('Enter your email address.').first()).toBeVisible()
  await input.getByRole('textbox').fill('name@example.org')
  await submit.tap()
  await expect(input.getByRole('button', { name: 'Subscribed' })).toBeVisible()

  const dialog = await visit('dialog')
  await dialog.getByRole('button', { name: 'Spring launch' }).tap()
  const sheet = page.getByRole('dialog', { name: 'Rename Board' })
  await expect(sheet).toBeVisible()
  await sheet.getByRole('button', { name: 'Cancel' }).tap()
  await expect(sheet).toBeHidden()

  const menu = await visit('menu')
  const more = menu.getByRole('button', { name: 'More' })
  await more.tap()
  await page.getByRole('menuitem', { name: 'Move to' }).tap()
  await page.getByRole('menuitem', { name: 'Favourites' }).tap()
  await expect(more).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByRole('menu')).toHaveCount(0)
  await more.tap()
  await page.getByRole('menuitem', { name: 'Download' }).tap()
  await expect(more).toHaveAttribute('aria-expanded', 'false')

  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 })
    const bar = await visit('tab-bar')
    await bar.getByRole('tab', { name: 'Library' }).tap()
    await expect(bar.getByRole('tab', { name: 'Library' })).toHaveAttribute('aria-selected', 'true')
    // (The Tabs and Accordion pages have examples wider than a 320 px screen.)
    for (const slug of ['button-group', 'search', ...(width > 320 ? ['tabs', 'accordion'] : [])]) await visit(slug)
  }
  await page.setViewportSize({ width: 390, height: 844 })

  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind.startsWith('webgl') ? null : Reflect.apply(original, this, [kind, ...args])
    }
  })
  const select = await visit('select')
  const trigger = select.locator('button[aria-expanded]')
  await trigger.tap()
  await expect(page.locator('[data-glass-popup][data-glass-off]')).toBeVisible()
  await page.getByRole('option', { name: 'Express' }).tap()
  await expect(trigger).toContainText('Express')
  expect(errors).toEqual([])
  console.log('Mobile WebKit passed input, dialog, nested menu, tab bar, select fallback, touch and hydration checks.')
} finally {
  await browser.close()
}
