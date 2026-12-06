import { expect, test } from '@playwright/test'

test('renders the desktop landing page and previews a reservation and newsletter signup', async ({
  page,
}) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page).toHaveTitle('Foundry Barbell Club')
  await page.getByRole('button', { name: 'en', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Build grit that outlasts the clock.',
  )
  await page.getByRole('link', { name: 'Apply for Private' }).click()
  await expect(page.getByRole('combobox', { name: /Membership plan/ })).toHaveValue('0')
  await page
    .getByRole('combobox', { name: /Training track/ })
    .selectOption({ label: 'Classic Iron Hypertrophy' })
  await page.getByLabel('Preferred coach').selectOption({ label: 'Clara Lindqvist' })
  await page.getByLabel('Full name').fill('Mateo Test')
  await page.getByLabel('Email', { exact: true }).fill('mateo@example.com')
  await page.getByRole('button', { name: 'Reserve my spot' }).click()
  await expect(page.getByRole('heading', { name: 'Welcome to the floor, Mateo.' })).toBeVisible()
  await expect(page.locator('.confirmation')).toBeFocused()
  await expect(page.getByText(/Ref #FBC-1984-/)).toBeVisible()
  await page.getByRole('button', { name: 'Edit request' }).click()
  await expect(page.getByLabel('Full name')).toHaveValue('Mateo Test')
  await page.getByRole('textbox', { name: 'Newsletter email' }).fill('mateo@example.com')
  await page.getByRole('button', { name: 'Subscribe' }).click()
  await expect(page.getByRole('status')).toContainText('Subscription preview saved')
  expect(errors).toEqual([])
})

test('opens the mobile menu, changes language, and closes with Escape', async ({ page }) => {
  const translationWarnings = []
  page.on('console', (message) => {
    if (message.text().includes('[intlify]')) translationWarnings.push(message.text())
  })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Forje fibra que resiste ao tempo.',
  )
  await page.getByRole('button', { name: 'Abrir menu' }).click()
  await expect(page.getByRole('button', { name: 'pt', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(page.getByRole('link', { name: 'Treinadores', exact: true }).first()).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Fundamentos de powerlifting' })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Nome completo' })).toBeVisible()
  await page.getByRole('button', { name: 'es', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Forja temple que supera al reloj.',
  )
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeFocused()
  await expect(page.locator('html')).toHaveAttribute('lang', 'es')
  await page.getByRole('button', { name: 'Abrir menú' }).click()
  await page.getByRole('button', { name: 'pt', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  const pageWidth = await page.locator('body').evaluate((body) => body.scrollWidth)
  expect(pageWidth).toBe(390)
  expect(translationWarnings).toEqual([])
})
