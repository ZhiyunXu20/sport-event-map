# Test Plan: Sport Event Map

| | |
|---|---|
| Identifier | SEM-TP-001 |
| Version | 1.0, 2026-11-30 |
| Author | Zhiyun Xu |
| Structure | Based on IEEE 829 (test plan, test cases, incident reports) |

## 1. Introduction

Sport Event Map is a static web app: a hierarchical map of sport events that drills down from a world map to a street map. This plan covers functional, cross-browser, cross-device, accessibility and regression testing of the web interface. The data tools (`tools/validate_races.py`, `tools/publish_filter.py`) have their own unit tests in `tests/` (pytest) and are out of scope here.

## 2. Test items

- `index.html`, `assets/race-map.js`, `assets/race-map.css`, `assets/i18n.json`
- Boundary files in `assets/geo/`
- Test data: `examples/races.sample.json` (13 public races, approximate venues). Real personal data is never used in tests.

## 3. Features to be tested

| Area | What is checked |
|---|---|
| Loading | Page, map, summary and cards render; sample data fallback; no JavaScript errors |
| Drill-down | One level per click; macro-region rules; street map with points and popups |
| Navigation | Breadcrumbs; URL for every view; reload; browser back and forward; invalid URLs |
| Filters | Sport chips, special groups, search; map, place list and cards stay in sync; filters persist while drilling down |
| Interface | English and Chinese, remembered across reloads; light and dark theme, system default |
| Links | Race website links open in a new tab with `rel="noopener"` |
| Layout | No horizontal scrolling; map and cards fit the viewport; touch target size |
| Accessibility | No serious or critical axe-core violations against WCAG 2.1 A and AA |

## 4. Features not to be tested

- Map tile content (OpenStreetMap tiles are replaced by a blank image in tests, as the OSM tile policy forbids automated bulk use).
- Pixel-exact rendering of boundaries (visual regression is planned, see section 11).
- Performance and load testing.

## 5. Approach

- **Tool:** Playwright Test (JavaScript), with `@axe-core/playwright` for accessibility.
- **Levels and types:** black-box end-to-end system tests through the user interface. A tagged `@smoke` subset runs first; the full suite then runs as the regression suite on every push and pull request. A sanity check runs the smoke subset against the deployed site weekly or on demand.
- **Isolation:** third-party libraries are served from `node_modules` (pinned to the versions in `index.html`) and tiles are stubbed, so results do not depend on the network. Each test fails if the page logs a JavaScript error.
- **Selectors:** accessible roles and names first (`getByRole`), then stable class names.

## 6. Environments

| Project | Browser engine | Device |
|---|---|---|
| chromium | Chromium | Desktop Chrome |
| firefox | Firefox | Desktop Firefox |
| webkit | WebKit | Desktop Safari |
| mobile-chrome | Chromium | Pixel 7 (touch, 412×839) |
| mobile-safari | WebKit | iPhone 14 (touch, 390×664) |
| tablet | WebKit | iPad Mini (touch, 768×1024) |

CI: GitHub Actions, `ubuntu-latest`, one job per project (`.github/workflows/e2e.yml`).

## 7. Pass and fail criteria

- A test passes when all its assertions hold and the page logs no JavaScript error.
- A build passes when every test passes on all six projects. One automatic retry is allowed in CI; a test that passes only on retry is reported as flaky and investigated.
- Release criterion: no open defect of severity High or above.

## 8. Suspension and resumption

Testing is suspended if the smoke suite fails (the full matrix does not start). It resumes when the smoke suite passes again.

## 9. Test cases

| ID | Title | Spec | Type |
|---|---|---|---|
| TC-01 | Page loads with map, summary and cards | `smoke.spec.js` | Smoke |
| TC-02 | Sample data fallback when `data/races.json` is missing | `smoke.spec.js` | Smoke |
| TC-03 | Legend and place list shown | `smoke.spec.js` | Smoke |
| TC-04 | World to street map, one level per click | `drilldown.spec.js` | Functional |
| TC-05 | Breadcrumbs go back up | `drilldown.spec.js` | Functional |
| TC-06 | Browser back and forward step through levels | `drilldown.spec.js` | Functional |
| TC-07 | Single member of a macro-region opens the country | `drilldown.spec.js` | Functional |
| TC-08 | Street map point opens the race popup | `drilldown.spec.js` | Functional |
| TC-09 | Deep links open the right view (4 cases) | `deeplink.spec.js` | Functional |
| TC-10 | Unknown area in URL falls back to world | `deeplink.spec.js` | Negative |
| TC-11 | Reload keeps the view | `deeplink.spec.js` | Functional |
| TC-12 | Sport filter updates cards, count and places | `filters.spec.js` | Functional |
| TC-13 | Race series filter | `filters.spec.js` | Functional |
| TC-14 | Search by name or city, case-insensitive | `filters.spec.js` | Functional |
| TC-15 | No-match search shows empty state | `filters.spec.js` | Negative |
| TC-16 | Filters persist while drilling down | `filters.spec.js` | Functional |
| TC-17 | Chinese interface, remembered | `ui.spec.js` | Functional |
| TC-18 | Dark mode toggle, remembered | `ui.spec.js` | Functional |
| TC-19 | System dark setting on first visit | `ui.spec.js` | Functional |
| TC-20 | Website links open safely in a new tab | `ui.spec.js` | Security |
| TC-21 | No horizontal scroll (3 views) | `responsive.spec.js` | Compatibility |
| TC-22 | Map and cards fit the viewport | `responsive.spec.js` | Compatibility |
| TC-23 | Touch target size on touch devices | `responsive.spec.js` | Usability |
| TC-24 | No serious WCAG violations (3 views) | `accessibility.spec.js` | Accessibility |

Each case runs on all six projects (TC-23 on touch devices only).

## 10. Incident reports (defects found)

Found by this suite on 2026-11-30 and fixed in the same change. Each fix is covered by the test that found it.

| ID | Summary | Severity | Found by | Status | Issue |
|---|---|---|---|---|---|
| D-01 | Browser back leaves the page instead of going up one map level; the README promises back and forward work. Cause: `history.replaceState` on every navigation. | Medium | TC-06 | Fixed (use `pushState`), verified | [#3](https://github.com/ZhiyunXu20/sport-event-map/issues/3) |
| D-02 | Race count reads "1 races" for a single race. | Low | TC-12 | Fixed, verified | [#4](https://github.com/ZhiyunXu20/sport-event-map/issues/4) |
| D-03 | Summary shows "2025–2025" when all races are in one year. | Low | TC-01 | Fixed, verified | [#5](https://github.com/ZhiyunXu20/sport-event-map/issues/5) |
| D-04 | Footer source links are told apart from text by colour only (WCAG 1.4.1, axe `link-in-text-block`, serious). | Medium | TC-24 | Fixed (underline), verified | [#6](https://github.com/ZhiyunXu20/sport-event-map/issues/6) |
| D-05 | Search box has a placeholder but no accessible name. | Low | Manual review | Fixed (`aria-label`), verified | [#7](https://github.com/ZhiyunXu20/sport-event-map/issues/7) |

Each issue gives steps to reproduce, expected and actual results, severity and cause. Lifecycle: found by a test → issue opened → fixed in the pull request that adds the test → verified by the test passing on all six projects → issue closed on merge.

## 11. Risks and next steps

- Visual regression snapshots (baselines generated in CI on Linux, one set per engine).
- Edge-case fixture data (missing distance, more than 3 races in one place to trigger numbered circles, empty dataset).
- Keyboard-only navigation tests for the map.

## 12. How to run

```sh
npm ci
npx playwright install --with-deps   # first time only
npm run test:smoke                   # smoke subset, Chromium
npm run test:e2e                     # full suite, all six projects
npx playwright test --project=webkit # one project
npm run test:e2e:report              # open the HTML report
```
