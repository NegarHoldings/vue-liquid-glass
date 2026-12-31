import { expect, test, type Page } from '@playwright/test'

/** Notes every shader the page makes and every WebGL draw. */
const watch = (page: Page, { beside = true, caveat = false } = {}) => page.addInitScript(({ beside, caveat }) => {
  const w = window as unknown as { shaders: string[]; small: string[]; draws: number }
  w.shaders = []
  w.small = []
  w.draws = 0
  const P = WebGL2RenderingContext.prototype
  const { shaderSource, drawArrays, getExtension } = P
  P.shaderSource = function (s, text) {
    if (text.includes('uFrostPic')) w.shaders.push([...text.matchAll(/^#define ([A-Z]+)$/gm)].map(it => it[1]).join(' '))
    else if (text.includes('void main') && !text.includes('gl_Position')) w.small.push(text.includes('uFaceBend') ? 'glass' : 'other')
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
const seen = (page: Page) => page.evaluate(() => { const w = window as unknown as { shaders: string[]; small: string[]; draws: number }; return { shaders: w.shaders, small: w.small, draws: w.draws } })

test('a browser that cannot compile beside the page makes only the parts its glass needs', async ({ page }) => {
  await watch(page, { beside: false })
  await page.goto('/vue/docs/button')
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
  await page.goto('/vue/docs/tabs')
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

test('a phone that cannot compile beside the page draws real glass with small shaders only, and everything works', async ({ browser, baseURL }) => {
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
  // (Nothing but the engine's own: no effect or control brings a program along.)
  expect((await seen(page)).small.filter(it => it !== 'glass')).toEqual([])
  expect((await seen(page)).small.length).toBeLessThan(5)
  await page.goto('/vue/docs/tabs')
  await expect(page.locator('[data-glass-ready]').first()).toBeAttached()
  await page.locator('[role=tab]').nth(1).tap()
  await expect(page.locator('[role=tab]').nth(1)).toHaveAttribute('aria-selected', 'true')
  await page.goto('/vue/docs/dialog')
  await page.locator('[data-glass-host][aria-haspopup=dialog]').first().tap()
  await expect(page.getByRole('dialog').first()).toBeVisible()
  await page.goto('/vue/docs/switch')
  const toggle = page.getByRole('switch').last()
  const was = await toggle.getAttribute('aria-checked')
  await toggle.tap()
  await expect(toggle).not.toHaveAttribute('aria-checked', was!)
  expect((await seen(page)).shaders).toEqual([])
  expect(errors).toEqual([])
  await context.close()
})

for (const beside of [true, false]) test(`glass is not drawn while a phone scrolls the page, and goes on afterwards (${beside ? 'full' : 'small'} shader)`, async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await watch(page, { beside })
  await page.goto('/vue/docs/button')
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

test('with the small shader, clear glass takes nothing from the frosted glass drawn before it', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true })
  const page = await context.newPage()
  await watch(page, { beside: false })
  // How wide the bezel of the face is (`uFaceBend`), for every draw: 0 = glass without a face.
  await page.addInitScript(() => {
    const w = window as unknown as { faces: number[] }
    w.faces = []
    const P = WebGL2RenderingContext.prototype
    const { getUniformLocation, uniform4f, drawArrays } = P
    const at = new WeakSet<WebGLUniformLocation>()
    let bezel = 0
    P.getUniformLocation = function (program, name) { const it = getUniformLocation.call(this, program, name); if (it && name === 'uFaceBend') at.add(it); return it }
    P.uniform4f = function (it, ...v) { if (it && at.has(it)) bezel = v[0]; return uniform4f.call(this, it, ...v) }
    P.drawArrays = function (...a) { w.faces.push(bezel); return drawArrays.apply(this, a) }
  })
  await page.goto('/vue/docs/tabs')
  await expect(page.locator('[data-glass-ready]').first()).toBeAttached()
  await page.waitForTimeout(1000)
  await page.getByText('Year', { exact: true }).first().tap()
  await page.waitForTimeout(800)
  const faces = await page.evaluate(() => (window as unknown as { faces: number[] }).faces)
  expect(faces.filter(it => it > 0).length, 'the bar').toBeGreaterThan(0)
  expect(faces.filter(it => it === 0).length, 'its lens').toBeGreaterThan(0)
  await context.close()
})
