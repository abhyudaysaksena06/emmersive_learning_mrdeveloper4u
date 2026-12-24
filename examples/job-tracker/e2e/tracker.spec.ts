import { expect, test } from '@playwright/test'

test('add, find, edit and delete an application with the keyboard', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('status')).toHaveText('Showing 4 of 4 applications')

  // add
  await page.getByRole('button', { name: 'Add application' }).press('Enter')
  await page.getByLabel('Company', { exact: true }).fill('Acme <b>Ltd</b>')
  await page.getByLabel('Company', { exact: true }).press('Enter')
  await expect(page.getByText('Enter the job title.')).toBeVisible()
  await expect(page.getByLabel('Job title')).toBeFocused()
  await page.getByLabel('Job title').fill('Frontend Developer')
  await page.getByLabel('Job title').press('Enter')
  await expect(page.getByText('Acme <b>Ltd</b>')).toBeVisible()

  // find: the search is in the URL and survives a reload
  await page.getByLabel('Search').fill('acme')
  await expect(page.getByRole('status')).toHaveText('Showing 1 of 5 applications')
  await page.reload()
  await expect(page.getByLabel('Search')).toHaveValue('acme')
  await expect(page.getByRole('listitem')).toHaveCount(1)

  // edit
  const edit = page.getByRole('button', { name: 'Edit Frontend Developer at Acme' })
  await edit.press('Enter')
  await page.getByLabel('Status', { exact: true }).last().selectOption('interview')
  await page.getByRole('button', { name: 'Save' }).press('Enter')
  await expect(page.getByRole('listitem')).toContainText('Interview')
  await expect(edit).toBeFocused()

  // delete
  page.on('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Delete Frontend Developer at Acme' }).press('Enter')
  await expect(page.getByRole('status')).toHaveText('No applications match your filters.')
})

test('shows an error and recovers when loading fails', async ({ page }) => {
  await page.route('**/applications.json', (route) => route.fulfill({ status: 500 }))
  await page.goto('/')
  await expect(page.getByRole('status')).toContainText('Could not load applications.')

  await page.unroute('**/applications.json')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(4)
})
