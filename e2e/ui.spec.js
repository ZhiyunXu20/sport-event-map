// Language, theme, cards and links.
const { test, expect } = require('./fixtures');
const { map, openMap } = require('./helpers');

test('switching to Chinese translates the interface and is remembered', async ({ page }) => {
  await openMap(page);
  const m = map(page);
  await page.getByRole('button', { name: '中文' }).click();
  await expect(m.crumbs).toHaveText('世界');
  await expect(m.count).toHaveText('13 场');
  await expect(m.cards.filter({ hasText: '柏林马拉松' })).toHaveCount(1);

  await page.reload();
  await expect(m.crumbs).toHaveText('世界');
  await page.getByRole('button', { name: 'EN' }).click();
  await expect(m.crumbs).toHaveText('World');
});

test('dark mode toggle switches the theme and is remembered', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await openMap(page);
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'light');
  await page.getByRole('button', { name: 'Toggle dark mode' }).click();
  await expect(html).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'dark');
});

test('follows the system dark setting on first visit', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await openMap(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('race website links open in a new tab safely', async ({ page }) => {
  await openMap(page);
  const card = map(page).cards.filter({ hasText: 'Berlin Marathon' });
  const link = card.getByRole('link', { name: 'Race website' });
  await expect(link).toHaveAttribute('href', 'https://www.bmw-berlin-marathon.com/');
  await expect(link).toHaveAttribute('target', '_blank');
  await expect(link).toHaveAttribute('rel', /noopener/);
});
