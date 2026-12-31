import { expect, test, type Page } from '@playwright/test'

const demo = (page: Page, id: string) => page.locator(`[data-demo="glass-${id}"]`)

async function visit(page: Page, path: string, id: string) {
  await page.goto(path)
  const root = demo(page, id)
  await expect(page.locator('#glass-critical')).toHaveCount(0)
  await root.scrollIntoViewIfNeeded()
  return root
}
async function center(page: Page, root: ReturnType<typeof demo>, name: string) {
  const rect = (await root.getByRole('tab', { name }).boundingBox())!
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
}

test('tab bar is on the page before scripts, each tab tied to its panel', async ({ browser, baseURL }) => {
  const page = await browser.newPage({ baseURL, javaScriptEnabled: false })
  try {
    await page.goto('/vue/docs/tab-bar')
    const root = demo(page, 'tab-bar-basic')
    await expect(root.getByRole('tablist', { name: 'Music library' })).toBeVisible()
    await expect(root.getByRole('tab')).toHaveCount(4)
    await expect(root.getByRole('tab', { name: 'Music' })).toHaveAttribute('aria-selected', 'true')
  } finally {
    await page.close()
  }
})

test('tab bar selects by press and by keyboard', async ({ page }) => {
  const root = await visit(page, '/vue/docs/tab-bar', 'tab-bar-basic')
  await expect(root.getByRole('tablist')).toHaveAttribute('data-glass-ready', '')
  await root.getByRole('tab', { name: 'Saved' }).click()
  await expect(root.getByRole('tab', { name: 'Saved' })).toHaveAttribute('aria-selected', 'true')
  await expect(root.getByRole('tabpanel')).toHaveText('Saved')
  await page.keyboard.press('ArrowRight')
  await expect(root.getByRole('tab', { name: 'Profile' })).toBeFocused()
  await expect(root.getByRole('tab', { name: 'Profile' })).toHaveAttribute('aria-selected', 'true')
  await page.keyboard.press('Home')
  await expect(root.getByRole('tab', { name: 'Music' })).toHaveAttribute('aria-selected', 'true')
})

test('dragging lifts the selection into a lens, stretches the bar and lands on a tab', async ({ page }) => {
  const root = await visit(page, '/vue/docs/tab-bar', 'tab-bar-basic')
  const bar = root.getByRole('tablist')
  await expect(bar).toHaveAttribute('data-glass-ready', '')
  const from = await center(page, root, 'Music')
  const to = await center(page, root, 'Profile')
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await page.mouse.move(to.x, to.y, { steps: 8 })
  await expect(bar).toHaveAttribute('data-glass-moving', '')
  await expect(bar.locator('canvas').last()).toHaveCSS('opacity', '1')
  await expect(root.getByRole('tab', { name: 'Music' })).toHaveAttribute('aria-selected', 'true')
  await page.mouse.move(to.x + 140, to.y, { steps: 5 })
  await expect.poll(() => bar.evaluate(el => parseFloat((el as HTMLElement).style.translate))).toBeGreaterThan(2)
  await page.mouse.up()
  await expect(root.getByRole('tab', { name: 'Profile' })).toHaveAttribute('aria-selected', 'true')
  await expect(bar).not.toHaveAttribute('data-glass-moving')
  await expect.poll(() => bar.evaluate(el => (el as HTMLElement).style.translate)).toBe('')
})

test('tab bar jumps with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const root = await visit(page, '/vue/docs/tab-bar', 'tab-bar-basic')
  const bar = root.getByRole('tablist')
  await root.getByRole('tab', { name: 'Library' }).click()
  await expect(root.getByRole('tab', { name: 'Library' })).toHaveAttribute('aria-selected', 'true')
  await expect(bar).not.toHaveAttribute('data-glass-moving')
  const gap = await bar.evaluate(el => {
    const mid = (r: DOMRect) => r.left + r.width / 2
    return Math.abs(mid(el.querySelector('[data-glass-highlight]')!.getBoundingClientRect()) - mid(el.querySelector('[aria-selected=true]')!.getBoundingClientRect()))
  })
  expect(gap).toBeLessThan(1)
})

test('select search filters by option and by group, and says when nothing matches', async ({ page }) => {
  const root = await visit(page, '/vue/docs/select', 'select-search')
  const trigger = root.getByRole('combobox', { name: 'City' })
  await expect(trigger).toContainText('İzmir')
  await trigger.click()
  const search = page.getByPlaceholder('Search cities')
  await expect(search).toBeFocused()
  await expect(page.getByRole('option')).toHaveCount(13)
  await search.fill('ank')
  await expect(page.getByRole('option', { name: 'Ankara' })).toBeVisible()
  await expect(page.getByRole('option', { name: 'Berlin' })).toHaveCount(0)
  await search.fill('japan')
  await expect(page.getByRole('option')).toHaveText(['Kyoto', 'Osaka', 'Tokyo'])
  await search.fill('zzz')
  await expect(page.getByText('No city found')).toBeVisible()
  await search.fill('osa')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(trigger).toContainText('Osaka')
})
