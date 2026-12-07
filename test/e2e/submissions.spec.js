import { expect, test } from '@playwright/test'

test('a failed newsletter request keeps the address and allows retry', async ({ page }) => {
  let attempts = 0
  await page.route('**/api/newsletter', (route) => {
    attempts += 1
    expect(route.request().postDataJSON()).toEqual({ email: 'visitor@example.com' })
    return route.fulfill({ status: attempts === 1 ? 502 : 204 })
  })
  await page.goto('/')
  const email = page.getByRole('textbox', { name: 'E-mail do boletim' })
  const submit = page.getByRole('button', { name: 'Inscrever-se' })

  await email.fill('visitor@example.com')
  await submit.click()
  await expect(page.getByRole('alert')).toContainText('Tente novamente')
  await expect(email).toBeEditable()
  await expect(email).toHaveValue('visitor@example.com')
  await submit.click()
  await expect(page.getByRole('status')).toContainText('foi recebido')
  await expect(submit).toHaveCount(0)
})
