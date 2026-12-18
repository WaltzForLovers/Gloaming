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
  await expect(page.getByRole('heading', { name: 'Start with something you want to watch' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Find a film or a series' })).toBeVisible();

  await page.getByRole('link', { name: 'Search', exact: true }).click();
  await page.getByRole('textbox', { name: 'Search titles' }).fill('Evening Signal');
  await page.getByRole('button', { name: /Evening Signal/ }).click();
  await page.getByRole('link', { name: 'Seasons' }).click();
  await page.getByRole('button', { name: 'Add to queue' }).click();
  await expect(page.getByText('In the queue', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Go to episode 1' }).click();
  await expect(page.getByRole('checkbox', { name: 'Mark episode 1 as watched' })).toBeFocused();

  await page.getByRole('link', { name: 'Queue', exact: true }).click();
  await expect(page.getByText('3 of 3 episodes left')).toBeVisible();
  await page.getByText('Edit multiple days', { exact: true }).click();
  const editor = page.locator('.schedule-editor');
  await editor.getByRole('button', { name: 'Monday', exact: true }).click();
  await editor.getByLabel('Minutes', { exact: true }).fill('40');
  await editor.getByRole('button', { name: 'Save schedule' }).click();
  await expect(page.getByText('Schedule saved.')).toBeVisible();
  await editor.getByRole('button', { name: 'Saturday', exact: true }).click();
  await editor.getByLabel('Hours', { exact: true }).fill('1');
  await editor.getByLabel('Minutes', { exact: true }).fill('20');
  await editor.getByRole('button', { name: 'Save schedule' }).click();
  await expect(page.getByText('Schedule saved.')).toBeVisible();
  const calendar = page.getByRole('list', { name: 'Next seven days' });
  await expect(calendar.getByRole('button')).toHaveCount(7);
  await expect(calendar.getByRole('button', { name: /Saturday, .*1 hr 20 min available/ })).toBeVisible();
  const monday = calendar.getByRole('button', { name: /Monday, .*40 min available/ });
  await monday.click();
  await expect(monday).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('list', { name: 'Selected day' })).toContainText('40 min');
  await calendar.getByRole('button', { name: /Tuesday, .*day off/ }).click();
  await expect(page.getByRole('list', { name: 'Selected day' })).toContainText('Day off');
  await page.getByRole('button', { name: 'Edit selected day' }).click();
  await expect(editor.getByRole('button', { name: 'Tuesday', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.planning-main .week')).toHaveCount(0);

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
  await expect(page.locator('.forecast-row')).toHaveCount(2);
  await expect(page.locator('.alert.show')).toHaveCount(0);
  await page.getByRole('tab', { name: 'Activity' }).click();
  const recent = page.locator('.recent').getByRole('link', { name: 'Evening Signal', exact: true });
  await expect(recent).toBeVisible();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(recent).toHaveCount(0);
  await page.getByRole('tab', { name: 'Overview' }).click();
  await expect(page.locator('.tile-total')).toContainText('0 min');
  await page.route(/\/api\/queue$/, async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    data.suggestions = Array.from({ length: 20 }, (_, i) => ({
      id: 1000 + i, name: "Fixture title " + (i + 1), kind: i < 18 ? "film" : "series",
      genres: i === 19 ? ["Anime"] : [],
    }));
    await route.fulfill({ response, json: data });
  });
  await page.getByRole('link', { name: 'Queue', exact: true }).click();
  await expect(page.getByText('3 of 3 episodes left')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Recommendations' })).toHaveCount(0);
  const queueHeader = await page.locator('.top').boundingBox();
  await page.getByRole('link', { name: 'Search', exact: true }).click();
  const searchHeader = await page.locator('.top').boundingBox();
  expect(searchHeader?.width).toBe(queueHeader?.width);
  const shelf = page.getByRole('region', { name: 'Recommendations' });
  const picks = shelf.locator('.pick');
  await expect(picks).toHaveCount(6);
  await shelf.getByRole('button', { name: 'Show more' }).click();
  await expect(picks).toHaveCount(18);
  await expect(picks.first()).toContainText('Fixture title 1');
  await shelf.getByRole('button', { name: 'Show more' }).click();
  await expect(picks).toHaveCount(20);
  await expect(shelf.getByRole('button', { name: 'Show more' })).toBeHidden();
  await shelf.getByRole('button', { name: 'Anime', exact: true }).click();
  await expect(picks).toHaveCount(1);
  await expect(picks.first()).toContainText('Fixture title 20');
  await shelf.getByRole('button', { name: 'Series', exact: true }).click();
  await expect(picks).toHaveCount(1);
  await expect(picks.first()).toContainText('Fixture title 19');
  await shelf.getByRole('button', { name: 'Films', exact: true }).click();
  await expect(picks).toHaveCount(6);
});
