// Shared test setup.
//  - Third-party libraries (D3, topojson-client, Leaflet) are served from node_modules instead of the CDN,
//    so tests are fast, deterministic and work offline. The versions are pinned in package.json to match index.html.
//  - OpenStreetMap tiles are replaced by a blank image, so the test suite never loads tiles from the OSM servers
//    (their tile policy forbids automated bulk use).
//  - Every test fails if the page logs a JavaScript error.
const base = require('@playwright/test');
const path = require('path');

const NM = path.join(__dirname, '..', 'node_modules');
const LIBS = {
  'd3.min.js': path.join(NM, 'd3/dist/d3.min.js'),
  'topojson-client.min.js': path.join(NM, 'topojson-client/dist/topojson-client.min.js'),
  'leaflet.js': path.join(NM, 'leaflet/dist/leaflet.js'),
  'leaflet.css': path.join(NM, 'leaflet/dist/leaflet.css'),
};
// 1x1 transparent PNG
const BLANK_PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64');

const test = base.test.extend({
  page: async ({ page }, use) => {
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    // Against a deployed site (BASE_URL set) the real CDN is used, to check the page exactly as visitors get it.
    if (!process.env.BASE_URL) {
      await page.route(/cdn\.jsdelivr\.net|unpkg\.com/, (route) => {
        const file = Object.keys(LIBS).find((k) => route.request().url().endsWith(k));
        return file ? route.fulfill({ path: LIBS[file] }) : route.abort();
      });
    }
    await page.route(/tile\.openstreetmap\.org/, (route) =>
      route.fulfill({ status: 200, contentType: 'image/png', body: BLANK_PNG }));
    await use(page);
    base.expect(errors, 'JavaScript errors on the page').toEqual([]);
  },
});

module.exports = { test, expect: base.expect };
