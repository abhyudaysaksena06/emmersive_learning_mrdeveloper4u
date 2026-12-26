import { expect, test } from '@playwright/test'

const canvas = (page) => page.getByRole('img', { name: /^Desk lamp/ })

test('shows the lamp and hides the photo', async ({ page }) => {
  const errors = []
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()) })
  await page.goto('/')
  await expect(canvas(page)).toBeVisible()
  await expect(page.locator('#poster')).toBeHidden()
  await expect(page.getByRole('status')).toBeEmpty()
  expect(errors).toEqual([])
})

test('a choice changes the picture, the price and the address, and survives a reload', async ({ page }) => {
  await page.goto('/')
  await expect(canvas(page)).toBeVisible()
  const before = await canvas(page).screenshot()

  await page.getByRole('radio', { name: 'Sage' }).check()
  await page.getByRole('radio', { name: /^Brass/ }).check()
  await expect(page.locator('#price')).toHaveText('€109.00')
  await expect(page).toHaveURL(/shade=sage&finish=brass/)
  await expect.poll(async () => (await canvas(page).screenshot()).equals(before)).toBe(false)

  await page.reload()
  await expect(page.getByRole('radio', { name: 'Sage' })).toBeChecked()
  await expect(page.getByRole('img', { name: 'Desk lamp in sage and brass, switched off' })).toBeVisible()
})

test('works with the keyboard alone', async ({ page }) => {
  await page.goto('/')
  await expect(canvas(page)).toBeVisible()
  await page.getByRole('radio', { name: 'Coral' }).focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('radio', { name: 'Sage' })).toBeChecked()

  const before = await canvas(page).screenshot()
  await page.getByRole('button', { name: 'Turn right' }).focus()
  await page.keyboard.press('Enter')
  await expect.poll(async () => (await canvas(page).screenshot()).equals(before)).toBe(false)
})

test('a failed download can be tried again', async ({ page }) => {
  await page.route('**/lamp.glb', (route) => route.abort(), { times: 1 })
  await page.goto('/')
  await expect(page.getByRole('status')).toContainText('could not be loaded')
  await expect(page.locator('#poster')).toBeVisible()
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(canvas(page)).toBeVisible()
})

test('without 3D there is a photo, and choosing still works', async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null })
  await page.goto('/')
  await expect(page.locator('#poster')).toBeVisible()
  await expect(page.getByRole('status')).toContainText('cannot show 3D')
  await page.getByRole('radio', { name: /^Sun/ }).check()
  await expect(page.locator('#price')).toHaveText('€94.00')
})

test('nothing is cut off at the side', async ({ page }) => {
  await page.goto('/')
  await expect(canvas(page)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
})
