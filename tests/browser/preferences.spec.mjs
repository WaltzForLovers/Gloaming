import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';

test('language and theme can be chosen before sign in', async ({ page }) => {
  await page.goto('/login.html');
  await page.getByLabel('Language').selectOption('ru');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('heading', { name: 'Войти' })).toBeVisible();
  await page.getByLabel('Тема').selectOption('light');
  await page.locator('.switch a[href="register.html"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await expect(page.getByRole('heading', { name: 'Создать аккаунт' })).toBeVisible();
  await page.getByLabel('Язык').selectOption('ko');
  await expect(page.getByRole('heading', { name: '계정 만들기' })).toBeVisible();
  await page.getByLabel('언어').selectOption('ja');
  await expect(page.getByRole('heading', { name: 'アカウントを作成' })).toBeVisible();
});

test('theme and all interface languages persist across pages', async ({ page }) => {
  const username = 'viewer_' + randomUUID().slice(0, 8);
  const password = 'LocalBrowserTest42';
  const registration = await page.request.post('/api/register', { data: { username, password } });
  expect(registration.status()).toBe(201);
  await page.goto('/login.html');
  await page.getByLabel('Login').fill(username);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/queue\.html$/);
  await page.goto('/settings.html');
  await page.getByRole('tab', { name: 'Appearance & language' }).click();
  await page.getByLabel('Theme').selectOption('light');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const samples = [
    ['ru', 'Настройки', 'Поиск'],
    ['fr', 'Paramètres', 'Recherche'],
    ['de', 'Einstellungen', 'Suche'],
    ['it', 'Impostazioni', 'Cerca'],
    ['es', 'Ajustes', 'Buscar'],
    ['pl', 'Ustawienia', 'Szukaj'],
    ['ko', '설정', '검색'],
    ['ja', '設定', '検索'],
    ['en', 'Settings', 'Search'],
  ];
  for (const [code, heading, search] of samples) {
    await page.locator('.settings-link[data-tab="appearance"]').click();
    await page.locator('#language-choice').selectOption(code);
    await expect(page.locator('html')).toHaveAttribute('lang', code);
    await expect(page.locator('.settings-title')).toHaveText(heading);
    await page.locator('.nav a[href="search.html"]').click();
    await expect(page.locator('.search-hero h1')).toBeVisible();
    await expect(page.locator('.nav a[href="search.html"]')).toHaveText(search);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.goto('/settings.html');
  }
  await page.getByRole('tab', { name: 'Appearance & language' }).click();
  await page.getByLabel('Theme').selectOption('dark');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

for (const language of [
  { code: 'ru', login: 'Логин', password: 'Пароль', signIn: 'Войти', search: 'Поиск названий', seasons: 'Сезоны', add: 'Добавить в очередь', queued: 'В очереди', title: 'название', edit: 'Изменить расписание', minutes: 'Минуты', save: 'Сохранить расписание', saved: 'Расписание сохранено.', week: 'На этой неделе' },
  { code: 'ko', login: '로그인 ID', password: '비밀번호', signIn: '로그인', search: '제목 검색', seasons: '시즌', add: '대기 목록에 추가', queued: '대기 목록에 있음', title: '작품', edit: '일정 편집', minutes: '분', save: '일정 저장', saved: '일정이 저장되었습니다.', week: '이번 주' },
  { code: 'ja', login: 'ログインID', password: 'パスワード', signIn: 'ログイン', search: '作品を検索', seasons: 'シーズン', add: 'リストに追加', queued: 'リストに追加済み', title: '作品', edit: '予定を編集', minutes: '分', save: '予定を保存', saved: '予定を保存しました。', week: '今週' },
]) test(`${language.code} search, queue, schedule and profile stay usable`, async ({ page }) => {
  const username = 'viewer_' + randomUUID().slice(0, 8);
  const password = 'LocalBrowserTest42';
  const registration = await page.request.post('/api/register', { data: { username, password } });
  expect(registration.status()).toBe(201);
  await page.addInitScript(({ code }) => {
    localStorage.setItem('gloaming.locale', code);
    localStorage.setItem('gloaming.theme', 'light');
  }, language);
  await page.goto('/login.html');
  await page.getByLabel(language.login).fill(username);
  await page.getByLabel(language.password).fill(password);
  await page.getByRole('button', { name: language.signIn }).click();
  await expect(page).toHaveURL(/queue\.html$/);
  await page.locator('.nav a[href="search.html"]').click();
  await page.getByRole('textbox', { name: language.search }).fill('Evening Signal');
  await page.getByRole('button', { name: /Evening Signal/ }).click();
  await page.getByRole('link', { name: language.seasons }).click();
  await page.getByRole('button', { name: language.add }).click();
  await expect(page.getByText(language.queued, { exact: true })).toBeVisible();
  await page.locator('.nav a[href="queue.html"]').click();
  await expect(page.locator('.hero .summary')).toContainText(language.title);
  await page.getByText(language.edit, { exact: true }).click();
  const editor = page.locator('.schedule-editor');
  await editor.getByLabel(language.minutes, { exact: true }).fill('40');
  await editor.getByRole('button', { name: language.save }).click();
  await expect(page.locator('.schedule-status')).toHaveText(language.saved);
  await page.goto('/profile.html');
  await expect(page.locator('.tile-label').first()).toHaveText(language.week);
  await expect(page.locator('.forecast-row')).toHaveCount(2);
  await expect(page.locator('.alert.show')).toHaveCount(0);
});
