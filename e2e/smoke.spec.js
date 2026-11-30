// Smoke tests: the page loads and the core pieces are there. Run first in CI (npm run test:smoke).
const { test, expect } = require('./fixtures');
const { map, openMap } = require('./helpers');

test.describe('smoke @smoke', () => {
  test('page loads with the world map, summary and race cards', async ({ page }) => {
    await openMap(page);
    const m = map(page);
    await expect(page).toHaveTitle('Sport Event Map');
    await expect(m.crumbs).toHaveText('World');
    await expect(m.summary).toHaveText('13 races · 5 countries & regions · 2025');
    await expect(page.locator('.rm-svg path.rm-prov').first()).toBeAttached();
    await expect(m.cards).toHaveCount(13);
    await expect(m.count).toHaveText('13 races');
  });

  test('falls back to the sample dataset when data/races.json is missing', async ({ page }) => {
    await openMap(page);
    await expect(page.locator('.rm-intro')).toContainText('Sample data');
  });

  test('legend and place list are shown', async ({ page }) => {
    await openMap(page);
    const m = map(page);
    await expect(page.locator('.rm-legend')).toContainText('Races');
    await expect(m.place('Europe')).toContainText('9');
    await expect(m.place('China')).toContainText('4');
  });
});
