import { expect, test } from '@playwright/test'

test('add a task, move it, reload and delete it, with the keyboard', async ({ page }) => {
  await page.goto('/tasks')
  await expect(page.getByRole('status')).toHaveText('Showing 7 of 7 tasks')

  // add
  await page.getByRole('link', { name: 'New task' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'New task' })).toBeFocused()
  await page.getByLabel('Title').fill('Prepare the demo')
  await page.getByLabel('Title').press('Enter')
  await expect(page.getByRole('status')).toHaveText('Showing 8 of 8 tasks')

  // find and move it; both survive a reload
  await page.getByLabel('Search').fill('demo')
  await expect(page).toHaveURL(/search=demo/)
  await page.getByLabel('Status of Prepare the demo').selectOption('done')
  await page.waitForFunction(() => localStorage.getItem('team-dashboard')?.includes('"title":"Prepare the demo","notes":"","status":"done"'))
  await page.reload()
  await expect(page.getByLabel('Status of Prepare the demo')).toHaveValue('done')

  // delete, after changing your mind once
  await page.getByRole('link', { name: 'Prepare the demo' }).press('Enter')
  const askDelete = page.getByRole('button', { name: 'Delete task' })
  await askDelete.press('Enter')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(askDelete).toBeFocused()
  await askDelete.press('Enter')
  await page.getByRole('button', { name: 'Yes, delete' }).press('Enter')
  await expect(page.getByRole('status')).toHaveText('Showing 0 of 7 tasks')
})

test('no page scrolls sideways, even with a very long title', async ({ page }) => {
  await page.goto('/tasks/new')
  await page.getByLabel('Title').fill('x'.repeat(80))
  await page.getByRole('button', { name: 'Save' }).click()
  await expect(page.getByRole('status')).toHaveText('Showing 8 of 8 tasks')
  for (const path of ['/', '/tasks', '/tasks/1']) {
    await page.goto(path)
    await expect(page.getByText('Loading…')).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
  }
})
