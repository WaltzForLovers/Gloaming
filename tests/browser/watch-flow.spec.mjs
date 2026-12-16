import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('search, queue, plan, watch and undo update the profile', async ({ page }) => {
  const username = 'viewer_' + randomUUID().slice(0, 8);
  const credentials = { username, password: 'LocalBrowserTest42' };
  const registration = await page.request.post('/api/register', { data: credentials });
  expect(registration.status()).toBe(201);

  await page.goto('/login.html');
  await page.getByLabel('Login').fill(username);
  await page.getByLabel('Password').fill(credentials.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/queue\.html$/);

  await page.getByRole('link', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search titles' }).fill('Evening Signal');
  await page.getByRole('button', { name: /Evening Signal/ }).click();
  await page.getByRole('button', { name: 'Whole series' }).click();
  await expect(page.getByText('In the queue', { exact: true })).toBeVisible();

  await page.getByRole('link', { name: 'Queue', exact: true }).click();
  await expect(page.getByText('3 of 3 episodes left')).toBeVisible();
  await page.getByText('Edit schedule', { exact: true }).click();
  await page.getByRole('group', { name: 'Monday', exact: true }).getByLabel('Minutes').fill('40');
  await page.getByRole('group', { name: 'Saturday', exact: true }).getByLabel('Hours').fill('2');
  await page.getByRole('button', { name: 'Save schedule' }).click();
  await expect(page.getByText('Schedule saved.')).toBeVisible();
  await expect(page.locator('.schedule-summary li').nth(0)).toContainText('40 min');
  await expect(page.locator('.schedule-summary li').nth(1)).toContainText('Off');
  await page.getByRole('button', { name: 'View next 7 days' }).click();
  await expect(page.locator('.week-day')).toHaveCount(7);
  await expect(page.getByText('Day off', { exact: true })).not.toHaveCount(0);

  const free = page.locator('form.time');
  await free.getByLabel('Hours').fill('1');
  await free.getByLabel('Minutes').fill('0');
  await page.getByRole('button', { name: 'Use this time in today’s forecast' }).click();
  await expect(page.locator('.today-budget')).toContainText('Today’s exception');
  await page.getByRole('button', { name: 'Restore today’s schedule' }).click();
  await expect(page.getByRole('button', { name: 'Restore today’s schedule' })).toBeHidden();
  await free.getByLabel('Hours').fill('1');
  await free.getByLabel('Minutes').fill('0');
  await free.getByRole('button', { name: 'Build plan' }).click();
  const markWatched = page.getByRole('button', { name: 'Mark as watched', exact: true });
  await expect(markWatched).toBeVisible();
  await expect(page.getByText('1 episode · 40 min')).toBeVisible();

  await free.getByLabel('Hours').fill('0');
  await expect(markWatched).toBeHidden();
  await free.getByLabel('Hours').fill('1');
  await expect(markWatched).toBeVisible();
  await markWatched.click();
  await expect(page.getByText('2 of 3 episodes left')).toBeVisible();

  await page.goto('/profile.html');
  await expect(page.locator('.tile-total')).toContainText('40 min');
  await page.getByRole('tab', { name: 'Activity' }).click();
  const recent = page.locator('.recent').getByRole('link', { name: 'Evening Signal', exact: true });
  await expect(recent).toBeVisible();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(recent).toHaveCount(0);
  await page.getByRole('tab', { name: 'Overview' }).click();
  await expect(page.locator('.tile-total')).toContainText('0 min');
  await page.getByRole('link', { name: 'Queue', exact: true }).click();
  await expect(page.getByText('3 of 3 episodes left')).toBeVisible();
});
