import { expect, test, type Page } from '@playwright/test'

/** The page as the docs have it, with nothing on it but what a test mounts. */
async function visit(page: Page, component: string) {
  await page.goto('vue/docs/' + component + '/')
  await expect(page.locator('style[data-glass-style="liquid-glass"]')).toHaveCount(1)
}

// https://github.com/bilalgursen/liquid-glass/issues/191
test('glass never waits for a shader that is still compiling, and keeps its CSS look meanwhile', async ({ page }) => {
  await page.addInitScript(() => {
    const COMPLETION_STATUS = 0x91b1
    const proto = WebGL2RenderingContext.prototype
    const get = proto.getProgramParameter
    const ext = proto.getExtension
    const state = { compiling: true, early: 0 }
    Object.assign(window, { shaders: state })
    // (Software GPUs may lack it: without it nothing can be known without waiting.)
    proto.getExtension = function (this: WebGL2RenderingContext, name: string) {
      return name === 'KHR_parallel_shader_compile' ? { COMPLETION_STATUS_KHR: COMPLETION_STATUS } : Reflect.apply(ext, this, [name])
    } as typeof ext
    proto.getProgramParameter = function (program, name) {
      if (name === COMPLETION_STATUS) return !state.compiling
      if (name === this.LINK_STATUS && state.compiling) state.early++
      return get.call(this, program, name)
    }
  })
  await visit(page, 'dialog')
  const shaders = () => page.evaluate(() => (window as unknown as { shaders: { early: number } }).shaders.early)
  const trigger = page.locator('[data-demo="glass-dialog-basic"]').getByRole('button').first()
  await trigger.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await page.waitForTimeout(500)
  await expect(dialog).not.toHaveAttribute('data-glass-ready')
  expect(await shaders()).toBe(0)
  await page.evaluate(() => { (window as unknown as { shaders: { compiling: boolean } }).shaders.compiling = false })
  await expect(dialog).toHaveAttribute('data-glass-ready', '')
})
