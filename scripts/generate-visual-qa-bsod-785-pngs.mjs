/**
 * BSOD-785 — capture the dashboard masthead before and after the height
 * trim, and measure the header's box in each state.
 *
 * Usage:
 *
 *   node scripts/generate-visual-qa-bsod-785-pngs.mjs
 *
 * The script starts the dev server with the MSW fixtures
 * (`VITE_USE_MOCKS=1`), walks the first-run flow to reach a populated
 * dashboard, and captures the masthead twice:
 *
 *   - `after`  — the masthead as the app ships it (the BSOD-785 trim);
 *   - `before` — the same page with the spacing BSOD-785 replaced, so
 *     the pair shows what the trim bought.
 *
 * Both captures are taken from the REAL dashboard in Chromium: the
 * masthead's height is a layout outcome, and jsdom lays nothing out,
 * so a unit test cannot speak about it (DESIGN.md › The Masthead Rule
 * is a visual contract).
 */
import { spawn } from "node:child_process";
import { resolve } from "node:path";

import { chromium } from "@playwright/test";

const root = process.cwd();
const port = Number(process.env.VISUAL_QA_PORT ?? 5199);
const baseUrl = `http://127.0.0.1:${port}/`;
const outputDir = resolve(root, "docs/visual-qa");
const chromiumPath =
  process.env.VISUAL_QA_CHROMIUM_PATH ?? chromium.executablePath();

/**
 * The masthead spacing BSOD-785 replaced: the row gap and the masthead's
 * bottom margin, the freshness row's own top margin, and the refresh
 * controls' trailing margin (the pre-masthead layout's spacing). The
 * override is applied on top of the app's own stylesheet, so the
 * `before` capture is the same page with the old spacing.
 */
const BEFORE_TRIM_CSS = `
.td-dashboard__masthead {
  gap: var(--td-space-3);
  margin-bottom: var(--td-space-4);
}
.td-dashboard__freshness {
  margin-top: var(--td-space-3);
}
.td-dashboard__freshness .td-refresh-controls {
  margin-bottom: var(--td-space-5);
}
`;

/** The fixture token the first-run flow is walked with. */
const FIXTURE_TOKEN = "0/1234567890abcdef1234567890abcdef";

/* -------------------------------------------------------------------------- */
/* The dev server                                                             */
/* -------------------------------------------------------------------------- */

/**
 * Starts the dev server with the MSW fixtures and resolves once it
 * answers. The server is stopped when the capture finishes, whether it
 * succeeded or not.
 */
async function startDevServer() {
  const server = spawn(
    "npm",
    [
      "run",
      "dev",
      "--",
      "--port",
      String(port),
      "--host",
      "127.0.0.1",
      "--strictPort",
    ],
    {
      cwd: root,
      env: { ...process.env, VITE_USE_MOCKS: "1" },
      stdio: ["ignore", "pipe", "pipe"],
      // Its own process group, so the whole tree (npm → vite) can be
      // stopped when the capture finishes.
      detached: true,
    },
  );
  let serverOutput = "";
  let serverFailure;
  const captureOutput = (chunk) => {
    serverOutput = `${serverOutput}${chunk}`.slice(-8_000);
  };
  server.stdout.on("data", captureOutput);
  server.stderr.on("data", captureOutput);
  server.on("error", (error) => {
    serverFailure = error;
  });

  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline) {
    if (serverFailure || server.exitCode !== null) {
      throw new Error(
        `Dev server exited before becoming ready: ${serverFailure ?? server.exitCode}\n${serverOutput}`,
      );
    }
    try {
      const response = await fetch(baseUrl);
      if (response.ok) {
        return server;
      }
    } catch {
      // The server is not up yet.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  stopDevServer(server);
  throw new Error(
    `The dev server did not start on ${baseUrl}\n${serverOutput}`,
  );
}

/** Stops the dev server's process group. */
function stopDevServer(server) {
  try {
    process.kill(-server.pid, "SIGTERM");
  } catch {
    // The group is already gone.
  }
}

/* -------------------------------------------------------------------------- */
/* The capture                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Walks the first-run flow to a populated dashboard: the token, the
 * storage mode, the workspace, then the refresh that commits the
 * cache — so the masthead carries a freshness label.
 */
async function openTheDashboard(page) {
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.getByLabel(/^token$/i).fill(FIXTURE_TOKEN);
  await page.getByRole("button", { name: /test token/i }).click();
  await page.getByTestId("storage-mode-selector").waitFor();
  await page.getByRole("radio", { name: /session[- ]only/i }).click();
  await page.getByTestId("workspace-selector").waitFor();
  const workspaceField = page.getByRole("combobox", { name: /workspace/i });
  const options = await workspaceField.locator("option").all();
  await workspaceField.selectOption(await options[1].getAttribute("value"));
  await page.getByRole("button", { name: /select workspace/i }).click();
  await page.getByTestId("empty-dashboard-refresh-button").waitFor();
  await page.getByTestId("empty-dashboard-refresh-button").click();
  await page.getByTestId("filter-pill-bar").waitFor({ timeout: 30_000 });
  await page.getByTestId("freshness-banner").waitFor({ timeout: 30_000 });
}

/** The masthead's box, and the space it takes before the report. */
async function measureMasthead(page) {
  return page.evaluate(() => {
    const masthead = document.querySelector(".td-dashboard__masthead");
    if (!masthead) {
      throw new Error("The dashboard masthead is missing");
    }
    const rect = masthead.getBoundingClientRect();
    const style = getComputedStyle(masthead);
    return {
      height: Math.round(rect.height),
      marginBottom: style.marginBottom,
      scope: document
        .querySelector(".td-dashboard__scope")
        ?.textContent?.trim(),
      hasFreshness: document.querySelector(".td-dashboard__freshness") !== null,
      hasSettings:
        document.querySelector('[data-testid="nav-settings"]') !== null,
      // The masthead's own box: the header must not push the page
      // sideways at a narrow viewport (the task table's own width is
      // a separate matter).
      mastheadOverflow: masthead.scrollWidth > masthead.clientWidth + 1,
    };
  });
}

/** The viewports the masthead is captured at. */
const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 720 },
  { name: "narrow", width: 390, height: 760 },
];

const server = await startDevServer();
let browser;
try {
  browser = await chromium.launch({
    headless: true,
    executablePath: chromiumPath,
  });
  for (const viewport of VIEWPORTS) {
    for (const state of ["before", "after"]) {
      const context = await browser.newContext({
        viewport: { width: viewport.width, height: viewport.height },
        deviceScaleFactor: 1,
        colorScheme: "light",
      });
      try {
        const page = await context.newPage();
        if (state === "before") {
          // The app's CSP is `style-src 'self'`, so the override cannot
          // be an inline <style>: the app's own stylesheet is rewritten
          // on its way to the browser instead.
          await context.route("**/global.css*", async (route) => {
            const response = await route.fetch();
            const body = await response.text();
            await route.fulfill({
              response,
              body: `${body}\n${BEFORE_TRIM_CSS}`,
            });
          });
        }
        await openTheDashboard(page);
        const measurement = await measureMasthead(page);
        if (measurement.mastheadOverflow) {
          throw new Error(`The masthead overflows its box at ${viewport.name}`);
        }
        const output = resolve(
          outputDir,
          `bsod-785-masthead-${state}-${viewport.name}.png`,
        );
        await page
          .locator(".td-dashboard__masthead")
          .screenshot({ path: output });
        process.stdout.write(
          `${state} ${viewport.name}: ${JSON.stringify(measurement)}\n`,
        );
      } finally {
        await context.close();
      }
    }
  }
} finally {
  await browser?.close();
  stopDevServer(server);
}
