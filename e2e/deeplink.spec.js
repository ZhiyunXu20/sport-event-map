// Every view has its own URL.
const { test, expect } = require('./fixtures');
const { map, openMap } = require('./helpers');

const CASES = [
  ['#/EU', 'World › Europe', 9],
  ['#/EU/DE', 'World › Europe › Germany', 3],
  ['#/EU/GB/GB-ENG', 'World › Europe › United Kingdom › England', 4],
  ['#/CN', 'World › China', 4],
];

for (const [hash, crumbs, n] of CASES) {
  test(`opening ${hash} shows "${crumbs}"`, async ({ page }) => {
    await openMap(page, hash);
    const m = map(page);
    await expect(m.crumbs).toHaveText(crumbs);
    await expect(m.cards).toHaveCount(n);
  });
}

test('an unknown area in the URL falls back to the world view', async ({ page }) => {
  await openMap(page, '#/XX/YY');
  await expect(map(page).crumbs).toHaveText('World');
});

test('reloading keeps the current view', async ({ page }) => {
  await openMap(page, '#/EU/DE');
  await page.reload();
  await expect(map(page).crumbs).toHaveText('World › Europe › Germany');
});
