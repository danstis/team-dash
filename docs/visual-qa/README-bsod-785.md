# BSOD-785 dashboard masthead — Visual QA evidence

These captures show the dashboard's masthead before and after the
BSOD-785 trim, and the height the header takes in each state. The
issue asked for a header that takes less room on the page, so more of
the report sits above the fold — with nothing removed from what the
header states (DESIGN.md › The Masthead Rule: workspace, scope, date
range and freshness).

| File                                   | State  | View    | Masthead height | Bottom margin | Contract shown                                                                           |
| -------------------------------------- | ------ | ------- | --------------- | ------------- | ---------------------------------------------------------------------------------------- |
| `bsod-785-masthead-before-desktop.png` | Before | 1280 px | 240 px          | 16 px         | The masthead as it was: the title, the scope line, the Settings link, the freshness row. |
| `bsod-785-masthead-after-desktop.png`  | After  | 1280 px | 200 px          | 12 px         | The same masthead, 40 px shorter, stating the same things.                               |
| `bsod-785-masthead-before-narrow.png`  | Before | 390 px  | 334 px          | 16 px         | The masthead wrapped at phone width, before the trim.                                    |
| `bsod-785-masthead-after-narrow.png`   | After  | 390 px  | 290 px          | 12 px         | The same wrapped masthead, 44 px shorter.                                                |

The captures are of the REAL dashboard in Chromium: the dev server
with the MSW fixtures, walked through the first-run flow (token →
storage mode → workspace) and then a refresh, so the masthead carries
a freshness label and the report below it is populated.

## What the trim is

Three spacing adjustments in `src/styles/global.css` use tokens for nonzero values:

- the masthead's row gap (`--td-space-3` → `--td-space-2`) now owns the
  separation from the freshness row; its own top margin (`--td-space-3`
  → `0`) is removed so the two spacings no longer stack;
- the refresh controls' trailing margin inside the freshness row
  (`--td-space-5` → `0`) — spacing the pre-masthead layout
  needed, where the masthead's own bottom margin is that separation
  now;
- the masthead's bottom margin (`--td-space-4` → `--td-space-3`).

The page title stays on the Display scale (`--td-font-size-3xl`), so
the heading hierarchy DESIGN.md sets out is unchanged: the h1 is still
larger than the freshness banner's h2.

## How the artefacts were generated

```bash
node scripts/generate-visual-qa-bsod-785-pngs.mjs
```

The script starts the dev server with the MSW fixtures
(`VITE_USE_MOCKS=1`), drives Chromium through the first-run flow, and
captures the masthead at 1280 × 720 and 390 × 760. The `before`
captures are the same page with the pre-trim spacing rewritten onto the
app's stylesheet on its way to the browser (the app's CSP is
`style-src 'self'`, so the override cannot be an inline `<style>`).
The script prints the measurement it took for each capture and fails
if the masthead overflows its own box at either viewport.
It uses Playwright's installed Chromium unless `VISUAL_QA_CHROMIUM_PATH`
points to another browser executable.

## What the captures do NOT pin

The height is a layout outcome, so jsdom cannot assert it: the
behaviour behind the masthead is pinned by
`tests/integration/dashboard/dashboard-shell.test.tsx` (BSOD-785),
which asserts that the masthead carries the title, the scope line
(workspace, scope and reporting period), the Settings link and the
freshness row.
