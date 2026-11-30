// Drill-down: world -> macro-region -> country -> first-level area -> street map.
const { test, expect } = require('./fixtures');
const { map, openMap } = require('./helpers');

test.describe('drill-down', () => {
  test('goes from the world down to a street map, one level per click', async ({ page }) => {
    await openMap(page);
    const m = map(page);

    await m.place('Europe').click();
    await expect(m.crumbs).toHaveText('World › Europe');
    await expect(page).toHaveURL(/#\/EU$/);
    await expect(m.places).toContainText('United Kingdom 4');
    await expect(m.cards).toHaveCount(9);

    await m.place('United Kingdom').click();
    await expect(m.crumbs).toHaveText('World › Europe › United Kingdom');
    await expect(page).toHaveURL(/#\/EU\/GB$/);

    await m.place('England').click();
    await expect(m.crumbs).toHaveText('World › Europe › United Kingdom › England');
    await expect(page).toHaveURL(/#\/EU\/GB\/GB-ENG$/);
    await expect(m.street).toBeVisible();
    await expect(m.markers).toHaveCount(4); // London, Manchester, Cambridge, Liverpool: 3 or fewer per place, so plain points
    await expect(m.cards).toHaveCount(4);
  });

  test('a breadcrumb link goes back up the hierarchy', async ({ page }) => {
    await openMap(page, '#/EU/GB');
    const m = map(page);
    await m.crumbs.getByRole('link', { name: 'Europe' }).or(m.crumbs.getByRole('button', { name: 'Europe' })).click();
    await expect(m.crumbs).toHaveText('World › Europe');
    await m.crumbs.getByRole('link', { name: 'World' }).or(m.crumbs.getByRole('button', { name: 'World' })).click();
    await expect(m.crumbs).toHaveText('World');
    await expect(m.cards).toHaveCount(13);
  });

  test('browser back and forward step through map levels', async ({ page }) => {
    await openMap(page);
    const m = map(page);
    await m.place('Europe').click();
    await m.place('Germany').click();
    await expect(m.crumbs).toHaveText('World › Europe › Germany');

    await page.goBack();
    await expect(m.crumbs).toHaveText('World › Europe');
    await page.goBack();
    await expect(m.crumbs).toHaveText('World');
    await page.goForward();
    await expect(m.crumbs).toHaveText('World › Europe');
  });

  test('a single macro-region member opens the country directly', async ({ page }) => {
    await openMap(page);
    const m = map(page);
    await m.place('China').click();
    await expect(m.crumbs).toHaveText('World › China');
    await expect(m.cards).toHaveCount(4);
  });

  test('clicking or tapping a point on the street map opens the race popup', async ({ page, hasTouch }) => {
    await openMap(page, '#/EU/GB/GB-ENG');
    const m = map(page);
    await expect(m.markers).toHaveCount(4);
    // Bring the map into view first: on small phones the street map starts below the fold.
    await m.street.scrollIntoViewIfNeeded();
    const marker = m.markers.first();
    // Use the gesture a real user would: a tap on touch devices, a click elsewhere.
    if (hasTouch) await marker.tap();
    else await marker.click();
    const popup = page.locator('.leaflet-popup .rm-pop');
    await expect(popup).toBeVisible();
    await expect(popup.locator('h3')).not.toBeEmpty();
  });
});
