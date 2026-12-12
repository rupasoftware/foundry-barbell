import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 360, height: 800 },
]) {
  test('WCAG AA and page reflow at ' + viewport.width + 'px', async ({ page }) => {
    await page.setViewportSize(viewport)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await page.locator('html').evaluate((html) => html.scrollWidth)).toBeLessThanOrEqual(
      viewport.width,
    )
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Ir para o conteúdo' })).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('main')).toBeFocused()

    const menu = page.getByRole('button', { name: 'Abrir menu' })
    if (viewport.width === 360) await menu.click()
    const report = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(
      report.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) })),
    ).toEqual([])
    expect(errors).toEqual([])
  })
}

test('Pages serves real 404s, routes only known APIs and keeps response security headers', async ({
  request,
}) => {
  const home = await request.get('/')
  expect(home.ok()).toBeTruthy()
  expect(home.headers()['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(home.headers()['x-content-type-options']).toBe('nosniff')
  const missing = await request.get('/missing-page')
  expect(missing.status()).toBe(404)
  expect(await missing.text()).toContain('Página não encontrada')
  expect((await request.get('/api/unknown')).status()).toBe(404)
  for (const endpoint of ['reservation', 'newsletter']) {
    const result = await request.get('/api/' + endpoint)
    expect(result.status()).toBe(405)
    expect(result.headers().allow).toBe('POST')
    expect(result.headers()['cache-control']).toBe('no-store')
  }
  const unconfigured = await request.post('/api/newsletter', {
    data: { email: 'info@example.com' },
  })
  expect(unconfigured.status()).toBe(503)
})
