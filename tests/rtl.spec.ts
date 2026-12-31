import { expect, test, type Locator, type Page } from '@playwright/test'

const demo = (page: Page, id: string) => page.locator(`[data-demo="${id}"]`)

/** Opens a page's live example on a document that reads right to left. */
async function visit(page: Page, slug: string, id: string) {
  await page.goto('/vue/docs/' + slug)
  await expect(page.locator('#glass-critical')).toHaveCount(0)
  await page.evaluate(() => { document.documentElement.dir = 'rtl' })
  const root = demo(page, id)
  await root.scrollIntoViewIfNeeded()
  return root
}
const box = async (el: Locator) => (await el.boundingBox())!
const middle = async (el: Locator) => {
  const { x, y, width, height } = await box(el)
  return { x: x + width / 2, y: y + height / 2 }
}

test('slide to confirm starts at the right, follows a drag to the left and confirms at the left end', async ({ page }) => {
  const root = await visit(page, 'slide-to-confirm', 'glass-slide-to-confirm-compact')
  const track = root.locator('[data-glass-host][data-state]')
  const input = root.getByRole('slider')
  const thumb = track.locator('[data-glass-slide="thumb"]')
  const rect = await box(track)
  const from = await middle(thumb)
  expect(from.x).toBeGreaterThan(rect.x + rect.width / 2)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(from.x - 50, from.y, { steps: 5 })
  await expect.poll(async () => Number(await input.inputValue())).toBeGreaterThan(10)
  await expect.poll(async () => (await middle(thumb)).x).toBeLessThan(from.x - 35)
  await page.mouse.up()
  await expect(input).toHaveValue('0')
  await expect.poll(async () => Math.abs((await middle(thumb)).x - from.x)).toBeLessThan(1)
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(rect.x + 5, from.y, { steps: 8 })
  await page.mouse.up()
  await expect(track).toHaveAttribute('data-state', 'success')
})

test('slide to confirm: ArrowLeft goes forward', async ({ page }) => {
  const root = await visit(page, 'slide-to-confirm', 'glass-slide-to-confirm-compact')
  const input = root.getByRole('slider')
  await input.press('ArrowLeft')
  await expect(input).toHaveValue('10')
  await input.press('ArrowRight')
  await expect(input).toHaveValue('0')
})

test('range slider grows from the right, by pointer and by arrows', async ({ page }) => {
  const root = await visit(page, 'slider', 'range-slider')
  const slider = root.getByRole('slider').first()
  const now = async () => Number(await slider.inputValue())
  const rect = await slider.evaluate(el => {
    const r = (el.closest('[data-glass-control]') ?? el.parentElement!).querySelector('canvas')!.parentElement!.getBoundingClientRect()
    return { x: r.x, y: r.y, width: r.width, height: r.height }
  })
  const y = rect.y + rect.height / 2
  await page.mouse.click(rect.x + rect.width * 0.8, y)
  const right = await now()
  await page.mouse.click(rect.x + rect.width * 0.2, y)
  await expect.poll(now).toBeGreaterThan(right)
  const before = await now()
  await slider.press('ArrowRight')
  await expect.poll(now).toBeLessThan(before)
  await slider.press('ArrowLeft')
  await expect.poll(now).toBe(before)
})

test('range slider is drawn again when the direction changes on a live page', async ({ page }) => {
  const root = await visit(page, 'slider', 'range-slider')
  const canvas = root.locator('canvas').first()
  /** How blue the track is near its left and its right end. */
  const ends = async () => {
    const png = (await canvas.screenshot()).toString('base64')
    return page.evaluate(async src => {
      const image = await createImageBitmap(await (await fetch('data:image/png;base64,' + src)).blob())
      const ctx = new OffscreenCanvas(image.width, image.height).getContext('2d')!
      ctx.drawImage(image, 0, 0)
      const blue = (x: number) => {
        // (The whole column: the track is not in the middle of its canvas.)
        const { data } = ctx.getImageData(Math.round(image.width * x), 0, 1, image.height)
        return data.some((r, i) => i % 4 === 0 && data[i + 2]! - r > 80)
      }
      return [blue(0.2), blue(0.8)]
    }, png)
  }
  await expect.poll(ends).toEqual([false, true])
  await page.evaluate(() => { document.documentElement.dir = 'ltr' })
  await expect.poll(ends).toEqual([true, false])
})

test('a switch that is on has its thumb at the left', async ({ page }) => {
  const root = await visit(page, 'switch', 'switch')
  const control = root.getByRole('switch').first()
  const rect = await box(control)
  const on = async () => await control.getAttribute('aria-checked') === 'true' || await control.isChecked()
  const y = rect.y + rect.height / 2
  // Dragged to the left it turns on, to the right it turns off.
  for (const [from, to, want] of [[0.8, 0.1, true], [0.2, 0.9, false]] as const) {
    if (await on() === want) await control.press('Space')
    await page.waitForTimeout(400)
    await page.mouse.move(rect.x + rect.width * from, y)
    await page.mouse.down()
    await page.mouse.move(rect.x + rect.width * to, y, { steps: 6 })
    await page.mouse.up()
    await expect.poll(on).toBe(want)
  }
})

test('tab bar and tabs run from the right with arrows and drags that follow', async ({ page }) => {
  const root = await visit(page, 'tab-bar', 'glass-tab-bar-basic')
  const tab = (name: string) => root.getByRole('tab', { name })
  const [first, last] = [await middle(tab('Music')), await middle(tab('Profile'))]
  expect(first.x).toBeGreaterThan(last.x)
  await tab('Music').click()
  await page.keyboard.press('ArrowLeft')
  await expect(tab('Library')).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('ArrowRight')
  await expect(tab('Music')).toHaveAttribute('aria-selected', 'true')
  const pill = root.locator('[data-glass-highlight]')
  await expect.poll(async () => Math.abs((await middle(pill)).x - first.x)).toBeLessThan(1)
  await page.mouse.move(first.x, first.y)
  await page.mouse.down()
  await page.mouse.move(last.x, last.y, { steps: 8 })
  await page.mouse.up()
  await expect(tab('Profile')).toHaveAttribute('aria-selected', 'true')
  await expect.poll(async () => Math.abs((await middle(pill)).x - last.x)).toBeLessThan(1)
})

test('segmented tabs: ArrowLeft goes to the next option', async ({ page }) => {
  const root = await visit(page, 'tabs', 'glass-tabs-basic')
  await root.getByRole('radio', { name: 'Week' }).click()
  await page.keyboard.press('ArrowLeft')
  await expect(root.getByRole('radio', { name: 'Month' })).toBeChecked()
})

test('numbers are written in the digits of `locales`, values stay as they are', async ({ page }) => {
  const root = await visit(page, 'tab-bar', 'glass-tab-bar-rtl')
  await expect(root.locator('[role=tabpanel]:not([hidden])')).toContainText('۱٬۲۵۰')
  await root.getByRole('tab', { name: 'تنظیمات' }).click()
  // (The tab that leaves is there until it has faded.)
  const slider = root.getByRole('slider')
  await expect(slider).toHaveCount(1)
  await slider.press('ArrowLeft')
  await expect(slider).toHaveValue('41')
  await expect(root.locator('[role=tabpanel]:not([hidden])')).toContainText('۴۱')
})
