// Automated accessibility checks with axe-core against WCAG 2.1 A and AA.
const { test, expect } = require('./fixtures');
const AxeBuilder = require('@axe-core/playwright').default;
const { openMap } = require('./helpers');

for (const hash of ['', '#/EU', '#/EU/GB/GB-ENG']) {
  test(`no serious or critical WCAG violations at ${hash || 'world'}`, async ({ page }) => {
    await openMap(page, hash);
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .exclude('.leaflet-tile-pane') // blank stub tiles in tests
      .analyze();
    const serious = result.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
    expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
  });
}
