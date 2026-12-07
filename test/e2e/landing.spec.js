import { expect, test } from '@playwright/test'

test('unknown URLs return a real 404', async ({ request }) => {
  const response = await request.get('/nonexistent-page')
  expect(response.status()).toBe(404)
})

test('training links update the booking form and its summary', async ({ page }) => {
  await page.goto('/')
  const track = page
    .locator('#tracks article')
    .filter({ has: page.getByRole('heading', { name: 'Hipertrofia clássica' }) })

  await track.getByRole('link', { name: 'Escolher ciclo' }).click()
  await expect(page).toHaveURL(/#booking$/)
  await expect(page.getByRole('combobox', { name: /Ciclo de treino/ })).toHaveValue('5')
  await expect(page.getByRole('complementary', { name: 'Resumo do treino' })).toContainText(
    'Hipertrofia clássica',
  )
})

test('the page works at narrow, tablet, and desktop widths', async ({ page }) => {
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeAttached()
    const pageWidth = await page.locator('html').evaluate((html) => html.scrollWidth)
    expect(pageWidth).toBe(width)
  }
})
