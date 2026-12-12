import { expect, test } from '@playwright/test'

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the three languages and the main content are available', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/Foundry Barbell Club.*Powerlifting/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Forje fibra que resiste ao tempo.',
    )
    await page.getByRole('link', { name: /English/ }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Build grit that outlasts the clock.',
    )
    await page.getByRole('link', { name: /Español/ }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'es')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Forja temple que supera al reloj.',
    )
    await page.getByRole('link', { name: /Português/ }).click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  })
})

test('plan and track links update the local training summary', async ({
  page,
}) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await page.getByRole('link', { name: 'Escolher Foundry Private' }).click()
  await expect(page).toHaveURL(/#booking$/)

  const summary = page.getByRole('complementary', { name: 'Resumo do treino' })
  await expect(summary).toContainText('Foundry Private')
  await expect(summary).toContainText('$185 / mês')
  await expect(summary).toContainText('recuperação prioritária')

  await page
    .locator('#tracks article')
    .filter({
      has: page.getByRole('heading', { name: 'Hipertrofia clássica' }),
    })
    .getByRole('link', { name: 'Escolher ciclo' })
    .click()
  await expect(summary).toContainText('Hipertrofia clássica')

  await page
    .getByLabel('Treinador de preferência')
    .selectOption({ label: 'Clara Lindqvist' })
  await page
    .getByLabel('Horário de preferência')
    .selectOption({ label: 'Meio-dia (11h às 15h)' })
  await expect(summary).toContainText('Clara Lindqvist')
  await expect(summary).toContainText('Meio-dia (11h às 15h)')
  expect(errors).toEqual([])
})

test('mobile navigation supports keyboard focus and visible anchor targets', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 760 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')

  await page.keyboard.press('Tab')
  await expect(
    page.getByRole('link', { name: 'Ir para o conteúdo' }),
  ).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('main')).toBeFocused()

  const header = page.getByRole('banner')
  const menu = header.locator('summary')
  const plans = header.getByRole('link', { name: 'Planos', exact: true })
  await menu.focus()
  await page.keyboard.press('Enter')
  await expect(plans).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await expect(plans).toBeHidden()

  await page.keyboard.press('Enter')
  await plans.click()
  await expect(page).toHaveURL(/#plans$/)
  await expect(plans).toBeHidden()
  const sectionTop = await page
    .locator('#plans')
    .evaluate((section) => section.getBoundingClientRect().top)
  const headerBottom = await header.evaluate(
    (element) => element.getBoundingClientRect().bottom,
  )
  expect(sectionTop).toBeGreaterThanOrEqual(headerBottom)

  await menu.click()
  await expect(plans).toHaveAttribute('aria-current', 'location')
})

test('the layout fits narrow, tablet, and desktop viewports', async ({
  page,
}) => {
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await page.evaluate(() => document.fonts.ready)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const pageWidth = await page
      .locator('html')
      .evaluate((html) => html.scrollWidth)
    expect(pageWidth).toBe(width)
  }
})
