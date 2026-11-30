// Filters and search update the map, the place list and the cards together.
const { test, expect } = require('./fixtures');
const { map, openMap } = require('./helpers');

test.describe('filters', () => {
  test('sport filter narrows cards, count and places', async ({ page }) => {
    await openMap(page);
    const m = map(page);
    await m.chip('Trail running').click();
    await expect(m.chip('Trail running')).toHaveAttribute('aria-pressed', 'true');
    await expect(m.count).toHaveText('1 race');
    await expect(m.cards).toHaveCount(1);
    await expect(m.cards.first()).toContainText('Kunming Trail 50K');
    await expect(m.places).toContainText('China 1');
    await expect(m.places).not.toContainText('Europe');

    await m.chip('All').click();
    await expect(m.count).toHaveText('13 races');
  });

  test('"Race series" keeps only majors and series races', async ({ page }) => {
    await openMap(page);
    const m = map(page);
    await page.locator('.rm-chips-x').getByRole('button', { name: 'Race series', exact: true }).click();
    await expect(m.cards).toHaveCount(6); // Berlin, London (WMM), Frankfurt, Amsterdam (EMC), Copenhagen (SuperHalfs), IRONMAN Frankfurt
  });

  test('search matches race names and cities, case-insensitive', async ({ page }) => {
    await openMap(page);
    const m = map(page);
    await m.search.fill('BERLIN');
    await expect(m.cards).toHaveCount(1);
    await expect(m.cards.first()).toContainText('Berlin Marathon');

    await m.search.fill('frankfurt');
    await expect(m.cards).toHaveCount(2);
  });

  test('a search with no match shows an empty state', async ({ page }) => {
    await openMap(page);
    const m = map(page);
    await m.search.fill('zzzz');
    await expect(m.cards).toHaveCount(0);
    await expect(page.locator('.rm-empty')).toHaveText('No races match.');
  });

  test('filters stay applied while drilling down', async ({ page }) => {
    await openMap(page);
    const m = map(page);
    await m.chip('Multisport').click();
    await expect(m.cards).toHaveCount(1);
    await m.place('Europe').click();
    await expect(m.cards).toHaveCount(1);
    await expect(m.cards.first()).toContainText('IRONMAN Frankfurt');
  });
});
