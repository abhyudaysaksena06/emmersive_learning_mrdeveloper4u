import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

for (const theme of ['light', 'dark']) {
  test(`no accessibility problems in the ${theme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' })
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

    await page.getByRole('button', { name: 'Continue' }).click()
    await expect(page.getByLabel('Email')).toHaveAccessibleDescription(/Enter an email address/)
    await page.getByRole('button', { name: 'Delete project' }).click()
    await expect(page.getByRole('dialog')).toHaveCSS('opacity', '1')
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
  })
}

test('the theme choice survives a reload', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  await page.getByRole('switch', { name: 'Dark theme' }).press('Space')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('switch', { name: 'Dark theme' })).toBeChecked()
})

test('tabs work with the arrow keys', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('tab', { name: 'Profile' }).press('ArrowRight')
  await expect(page.getByRole('tab', { name: 'Billing' })).toBeFocused()
  await expect(page.getByRole('tabpanel')).toHaveText('Your plan and receipts.')
  await page.getByRole('tab', { name: 'Billing' }).press('End')
  await expect(page.getByRole('tab', { name: 'Team' })).toBeFocused()
})

test('the dialog closes with Escape and gives the focus back', async ({ page }) => {
  await page.goto('/')
  const opener = page.getByRole('button', { name: 'Delete project' })
  await opener.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Delete this project?' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(opener).toBeFocused()
})

test('nothing sticks out on a phone 360 pixels wide', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'UI kit' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})
