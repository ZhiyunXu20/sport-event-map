// Layout checks that run on every desktop, phone and tablet project.
const { test, expect } = require('./fixtures');
const { map, openMap } = require('./helpers');

for (const hash of ['', '#/EU', '#/EU/GB/GB-ENG']) {
  test(`no horizontal page scroll at ${hash || 'world'}`, async ({ page }) => {
    await openMap(page, hash);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('map and cards fit the viewport width', async ({ page }) => {
  await openMap(page);
  const vw = page.viewportSize().width;
  const stage = await page.locator('.rm-stage').boundingBox();
  expect(stage.x).toBeGreaterThanOrEqual(0);
  expect(stage.x + stage.width).toBeLessThanOrEqual(vw + 1);
  const card = await map(page).cards.first().boundingBox();
  expect(card.x + card.width).toBeLessThanOrEqual(vw + 1);
});

test('place buttons are large enough to tap on touch devices', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'touch target size only matters on touch devices');
  await openMap(page);
  const box = await map(page).place('Europe').boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(24); // WCAG 2.2 target size (minimum)
});
