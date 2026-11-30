// Small page helpers shared by the specs.
const { expect } = require('./fixtures');

const map = (page) => ({
  crumbs: page.locator('.rm-crumbs'),
  summary: page.locator('.rm-summary'),
  places: page.locator('.rm-places'),
  place: (name) => page.locator('.rm-places').getByRole('button', { name: new RegExp('^' + name) }),
  chip: (name) => page.locator('.rm-chips').getByRole('button', { name, exact: true }),
  search: page.getByRole('searchbox'),
  count: page.locator('.rm-count'),
  cards: page.locator('.rm-cards .rm-card'),
  street: page.locator('.rm-leaflet'),
  markers: page.locator('.rm-leaflet path.leaflet-interactive'),
});

// Open the page and wait until the world map has drawn.
async function openMap(page, hash = '') {
  await page.goto('/' + hash);
  await expect(page.locator('.rm-crumbs')).not.toBeEmpty();
  await expect(page.locator('.rm-cards .rm-card').first()).toBeVisible();
}

module.exports = { map, openMap };
