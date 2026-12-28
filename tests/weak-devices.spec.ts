import { expect, test, type Page } from '@playwright/test'

/** Notes every shader the page makes and every WebGL draw. */
const watch = (page: Page, { beside = true, caveat = false } = {}) => page.addInitScript(({ beside, caveat }) => {
  const w = window as unknown as { shaders: string[]; draws: number }
  w.shaders = []
  w.draws = 0
  const P = WebGL2RenderingContext.prototype
  const { shaderSource, drawArrays, getExtension } = P
  P.shaderSource = function (s, text) {
    if (text.includes('uFrostPic')) w.shaders.push([...text.matchAll(/^#define ([A-Z]+)$/gm)].map(it => it[1]).join(' '))
    return shaderSource.call(this, s, text)
  }
  P.drawArrays = function (...a) { w.draws++; return drawArrays.apply(this, a) }
  if (!beside) P.getExtension = function (name: string) { return name === 'KHR_parallel_shader_compile' ? null : getExtension.call(this, name) } as typeof P.getExtension
  if (caveat) {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, how?: { failIfMajorPerformanceCaveat?: boolean }) {
      return type === 'webgl2' && how?.failIfMajorPerformanceCaveat ? null : get.call(this, type, how)
    } as typeof get
  }
}, { beside, caveat })
const seen = (page: Page) => page.evaluate(() => { const w = window as unknown as { shaders: string[]; draws: number }; return { shaders: w.shaders, draws: w.draws } })

test('a browser that cannot compile beside the page makes only the parts its glass needs', async ({ page }) => {
  await watch(page, { beside: false })
  await page.goto('/docs/button')
  await expect.poll(async () => (await seen(page)).draws).toBeGreaterThan(0)
  await page.waitForTimeout(1500)
  const { shaders } = await seen(page)
  expect(shaders.length).toBeGreaterThan(0)
  for (const parts of shaders) expect(parts.split(' ').length, parts).toBeLessThan(8)
})

test('without a graphics chip the glass has its plain CSS look, and works', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await watch(page, { caveat: true })
  await page.goto('/docs/tabs')
  const tab = page.locator('[role=tab]').nth(1)
  await tab.click()
  await expect(tab).toHaveAttribute('aria-selected', 'true')
  expect((await seen(page)).shaders).toEqual([])
  expect(errors).toEqual([])
})

test('on a phone the landing draws nothing once the light has risen', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await watch(page)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-lite', '')
  await expect.poll(async () => { const a = (await seen(page)).draws; await page.waitForTimeout(1000); return (await seen(page)).draws - a }, { timeout: 25_000 }).toBeLessThan(8)
  expect(await page.evaluate(() => document.getAnimations().filter(it => it.playState === 'running' && (it as CSSAnimation).animationName === 'glass-spin').length)).toBe(0)
  await context.close()
})

test('a phone that cannot compile beside the page gets no shader at all, and everything works', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await watch(page, { beside: false })
  await page.goto('/')
  // The hero has its picture: not a blank canvas.
  await expect.poll(() => page.locator('.hero-light').evaluate((c: HTMLCanvasElement) => {
    const pixels = c.getContext('2d')?.getImageData(0, 0, c.width, c.height).data
    return pixels ? new Set(pixels).size : 0
  })).toBeGreaterThan(50)
  await page.evaluate(() => scrollTo(0, 2000))
  await page.waitForTimeout(1500)
  await page.goto('/docs/tabs')
  await page.locator('[role=tab]').nth(1).tap()
  await expect(page.locator('[role=tab]').nth(1)).toHaveAttribute('aria-selected', 'true')
  await page.goto('/docs/dialog')
  await page.locator('[data-glass-host][aria-haspopup=dialog]').first().tap()
  await expect(page.getByRole('dialog').first()).toBeVisible()
  await page.goto('/docs/switch')
  const toggle = page.getByRole('switch').last()
  const was = await toggle.getAttribute('aria-checked')
  await toggle.tap()
  await expect(toggle).not.toHaveAttribute('aria-checked', was!)
  const now = await seen(page)
  expect(now.shaders).toEqual([])
  expect(now.draws).toBe(0)
  expect(errors).toEqual([])
  await context.close()
})

test('glass is not drawn while a phone scrolls the page, and goes on afterwards', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await watch(page)
  await page.goto('/docs/button')
  await expect.poll(async () => (await seen(page)).draws).toBeGreaterThan(0)
  await page.waitForTimeout(1500)
  const during = await page.evaluate(async () => {
    const w = window as unknown as { draws: number }
    const frame = () => new Promise(done => requestAnimationFrame(done))
    scrollBy(0, 20)
    await frame()
    await frame()
    const before = w.draws
    for (let i = 0; i < 60; i++) { scrollBy(0, 20); await frame() }
    return w.draws - before
  })
  expect(during).toBe(0)
  await expect(page.locator('[data-glass-ready]').first()).toBeAttached()
  await context.close()
})
