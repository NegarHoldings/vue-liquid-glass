import { expect } from '@playwright/test'

// Run the same public component contract against client rendering and hydrated Nuxt.
export async function checkWorkspace(page) {
  await checkControls(page, true)
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind === 'webgl2' ? null : Reflect.apply(get, this, [kind, ...args])
    }
  })
  await page.setViewportSize({ width: 1280, height: 720 })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.reload()
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
  await checkControls(page, false)
  await expect(page.locator('[data-glass-ready]')).toHaveCount(0)
}

async function checkControls(page, webgl) {
  const button = name => page.getByRole('button', { name, exact: true })
  const state = page.locator('#workspace-state')
  await expect(state).toHaveText('files / false / 0')
  const save = button('Save files')
  await save.scrollIntoViewIfNeeded()
  if (webgl) await expect(save).toHaveAttribute('data-glass-ready', '')
  else {
    await expect(save).not.toHaveAttribute('data-glass-ready')
    await expect(save).toHaveCSS('backdrop-filter', /blur/)
  }
  await save.tap()

  await page.getByRole('tab', { name: 'Files' }).press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Photos' })).toHaveAttribute('aria-selected', 'true')
  await expect(page.getByText('Photos panel')).toBeVisible()
  await page.getByRole('checkbox', { name: 'Keep in sync' }).press('Space')
  await expect(state).toHaveText('photos / true / 1')

  const options = button('Options')
  await options.press('Enter')
  const panel = page.getByRole('dialog', { name: 'Sync options' })
  await expect(panel).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(options).toBeFocused()
  await options.tap()
  await button('Stop').tap()
  await expect(state).toHaveText('photos / false / 1')
}
