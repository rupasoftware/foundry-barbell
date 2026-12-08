import { expect, test } from '@playwright/test'

for (const reducedMotion of ['no-preference', 'reduce']) {
  test(`reveals cards once on scroll with motion preference ${reducedMotion}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion })
    await page.goto('/')

    const card = page.locator('#tracks .track-card').first()
    await expect(card).not.toBeInViewport()
    await card.evaluate((element) => {
      element.dataset.revealCount = '0'
      element.addEventListener('animationend', ({ animationName }) => {
        if (animationName === 'scroll-reveal') {
          element.dataset.revealCount = String(Number(element.dataset.revealCount) + 1)
        }
      })
    })

    await card.scrollIntoViewIfNeeded()
    await expect(card).toHaveClass(/scroll-revealed/)

    if (reducedMotion === 'reduce') {
      await expect(card).toHaveCSS('animation-name', 'none')
      return
    }

    await expect(card).toHaveAttribute('data-reveal-count', '1')
    await page.locator('#club').scrollIntoViewIfNeeded()
    await expect(card).not.toBeInViewport()
    await card.scrollIntoViewIfNeeded()
    await expect(card).toBeInViewport()
    expect(await card.evaluate((element) => element.getAnimations().length)).toBe(0)
  })
}

test('renders the desktop landing page and previews a reservation and newsletter signup', async ({
  page,
}) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (/hydration|mismatch/i.test(message.text())) errors.push(message.text())
  })
  await page.route('**/api/reservation', (route) => {
    expect(route.request().postDataJSON()).toMatchObject({
      plan: 0,
      track: 5,
      coach: 3,
      email: 'mateo@example.com',
    })
    return route.fulfill({ status: 201, json: { reference: 'FBC-1984-1234ABCD' } })
  })
  await page.route('**/api/newsletter', (route) => route.fulfill({ status: 204 }))
  await page.goto('/')
  await expect(page).toHaveTitle(/Foundry Barbell Club.*Powerlifting/)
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
  await page.getByRole('button', { name: 'Edit and resend' }).click()
  await expect(page.getByLabel('Full name')).toHaveValue('Mateo Test')
  await page.getByRole('textbox', { name: 'Newsletter email' }).fill('mateo@example.com')
  await page.getByRole('button', { name: 'Subscribe' }).click()
  await expect(page.getByRole('status')).toContainText('Your newsletter request was received')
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

test('keeps the header above anchor destinations on desktop and mobile', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })

  for (const width of [1280, 390]) {
    await page.setViewportSize({ width, height: 720 })
    await page.goto('/')
    const header = page.getByRole('banner')

    if (width === 390) {
      await page.getByRole('button', { name: 'Abrir menu' }).click()
    }

    await expect(header.getByRole('link', { name: 'Clube', exact: true })).toHaveAttribute(
      'aria-current',
      'location',
    )
    await header.getByRole('link', { name: 'Planos', exact: true }).click()
    await expect(page).toHaveURL(/#plans$/)
    await expect
      .poll(() => header.evaluate((element) => element.getBoundingClientRect().top))
      .toBe(0)

    const headerBottom = await header.evaluate((element) => element.getBoundingClientRect().bottom)
    const sectionTop = await page
      .locator('#plans')
      .evaluate((element) => element.getBoundingClientRect().top)
    expect(sectionTop).toBeGreaterThanOrEqual(headerBottom)

    if (width === 390) {
      await page.getByRole('button', { name: 'Abrir menu' }).click()
    }
    await expect(header.getByRole('link', { name: 'Planos', exact: true })).toHaveAttribute(
      'aria-current',
      'location',
    )
  }
})
