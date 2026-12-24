/**
 * BSOD-325 (T083) — the backlog view on the live `/` route.
 *
 * Spec / contract references
 * --------------------------
 * - FR-063 (spec.md): the current count of incomplete tasks and the
 *   current total estimated effort of incomplete tasks, as a
 *   point-in-time state.
 * - FR-064 (spec.md): whether the backlog is growing, shrinking or
 *   stable, reconstructed from the tasks' own creation / completion
 *   dates — available from the FIRST successful refresh, with no
 *   snapshot cache and no days of accumulated refreshes.
 * - FR-065 (spec.md): the backlog can be scoped by project, reporting
 *   team, Asana team, portfolio and team member.
 * - FR-066 (spec.md): the unestimated incomplete count is shown
 *   separately from the estimated effort, and the retroactive-estimate
 *   limitation is disclosed.
 * - FR-067 (spec.md): every backlog figure, historical points included,
 *   is drillable to its exact contributing incomplete-task list.
 * - Constitution Principle II (user-visible vertical slices): the
 *   backlog view is present and operable on the live `/` route, not
 *   merely in its own component tests.
 *
 * What this test pins
 * -------------------
 *
 * 1. A SINGLE committed refresh puts the backlog on screen: the current
 *    count, the current effort, the unestimated count shown separately,
 *    and the reconstructed trend — with no prior-day refresh and no
 *    snapshot cache behind it (FR-064).
 *
 * 2. The scope control narrows the backlog (FR-065) — the project
 *    scope is the one the task row names.
 *
 * 3. A historical point of the trend opens the backlog drill-down with
 *    THAT date's incomplete tasks, and choosing a task opens the task
 *    detail drawer (FR-067, FR-037).
 *
 * 4. The whole thing lives on the live `/` route, mounted next to the
 *    other reporting sections.
 *
 * Test-first discipline
 * ---------------------
 * Per Constitution Principle III this file lands with the failing test
 * first: the Red phase fails because the live route mounts no backlog
 * view at all, and the same file goes green once the view is
 * implemented and mounted on `/` — with no test-side change.
 *
 * Determinism
 * ------------
 * The cached rows are seeded straight into IndexedDB with synthetic
 * gids and dates relative to the test run, so the reporting period
 * always contains them. No browser, no live Asana workspace, no real
 * personal access token (Principle III, NFR-005).
 */
import { StrictMode, useEffect, type ReactElement } from "react";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { RouterProvider } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  CredentialsProvider,
  useCredentials,
  type CredentialsContextValue,
} from "../../../src/app/credentials-context";
import { createAppRouter } from "../../../src/app/router";
import {
  WorkspaceProvider,
  useWorkspace,
  type SelectedWorkspace,
  type WorkspaceContextValue,
} from "../../../src/app/workspace-context";
import { db } from "../../../src/data/db/schema";
import { smallDatasetWorkspaceGid } from "../../../fixtures/asana/small-dataset/data";

/* -------------------------------------------------------------------------- */
/* Fixtures                                                                   */
/* -------------------------------------------------------------------------- */

/** The synthetic PAT the tests drive the providers with. */
const FIXTURE_TOKEN = "fixture-backlog-view-token-1234567890";

/** The fixture workspace the tests report against. */
const SAMPLE_WORKSPACE: SelectedWorkspace = {
  gid: smallDatasetWorkspaceGid,
  name: "Team Dash Workspace",
  selectedAt:
    "2026-07-25T10:00:00.000Z" as unknown as SelectedWorkspace["selectedAt"],
};

/** The seeded project's gid. */
const PROJECT_GID = "1200000000000100";

/** The second seeded project's gid — the one the project scope leaves out. */
const OTHER_PROJECT_GID = "1200000000000101";

/** The seeded portfolio's gid. */
const PORTFOLIO_GID = "1200000000000030";

/** The seeded person's gid. */
const USER_GID = "1200000000000020";

/** The seeded Asana team's gid (the projects' default reporting team). */
const TEAM_GID = "1200000000000010";

/**
 * The gid of an Asana team that owns no project in this workspace — the
 * scope that must measure nothing at all, rather than the whole
 * workspace's backlog.
 */
const TEAM_WITHOUT_PROJECTS_GID = "1200000000000011";

/** The first open, estimated task. */
const TASK_OPEN_GID = "task-open";

/** The second open, estimated task. */
const TASK_OPEN_TWO_GID = "task-open-two";

/** The open task without an estimate — the unestimated figure's task. */
const TASK_UNESTIMATED_GID = "task-unestimated";

/** The closed task — out of the backlog, and it was closed before the period. */
const TASK_CLOSED_GID = "task-closed";

/** An ISO instant `days` days before the test run. */
function daysAgo(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

/* -------------------------------------------------------------------------- */
/* Provider handles                                                           */
/* -------------------------------------------------------------------------- */

interface CapturedHandles {
  credentials: CredentialsContextValue | null;
  workspace: WorkspaceContextValue | null;
}

type HandlesRef = { current: CapturedHandles | null };

/**
 * Publishes the providers' live actions to the test so the gate can be
 * lifted the way the first-run flow lifts it — through the providers,
 * not by writing to IndexedDB behind their backs.
 */
function DashboardProbe({
  handlesRef,
}: {
  handlesRef: HandlesRef;
}): ReactElement | null {
  const credentials = useCredentials();
  const workspace = useWorkspace();
  useEffect(() => {
    handlesRef.current = { credentials, workspace };
  });
  return null;
}

/**
 * Renders the live `/` route under the real provider tree, exactly as
 * the production shell mounts it.
 */
function renderDashboard(): HandlesRef {
  const handlesRef: HandlesRef = { current: null };
  render(
    <StrictMode>
      <CredentialsProvider>
        <WorkspaceProvider>
          <RouterProvider router={createAppRouter()} />
          <DashboardProbe handlesRef={handlesRef} />
        </WorkspaceProvider>
      </CredentialsProvider>
    </StrictMode>,
  );
  return handlesRef;
}

/**
 * Drives both providers to `'ready'` so the route guard lifts and the
 * reporting surface becomes reachable.
 */
async function openTheGate(handlesRef: HandlesRef): Promise<void> {
  await waitFor(() => {
    expect(handlesRef.current?.credentials).not.toBeNull();
  });
  await waitFor(() => {
    expect(handlesRef.current?.workspace).not.toBeNull();
  });

  await handlesRef.current?.credentials?.setSessionToken(
    FIXTURE_TOKEN,
    "…7890",
  );
  await handlesRef.current?.workspace?.selectWorkspace(SAMPLE_WORKSPACE);

  await waitFor(() => {
    expect(handlesRef.current?.credentials?.state).toBe("ready");
    expect(handlesRef.current?.workspace?.state).toBe("ready");
  });
}

/* -------------------------------------------------------------------------- */
/* Cache seeding                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Seeds the cache as ONE completed refresh would have left it: the
 * lookup rows, three in-scope tasks (two estimated, one not) and a
 * closed task, and the committed refresh session that says the data on
 * screen came from a successful refresh.
 *
 * No snapshot rows are seeded: the backlog's history is reconstructed
 * from the tasks' own dates, so the first refresh is enough (FR-064).
 */
async function seedOneCompletedRefresh(): Promise<void> {
  await db.projects.bulkPut([
    {
      gid: PROJECT_GID,
      name: "Web App",
      workspaceGid: smallDatasetWorkspaceGid,
      asanaTeamGid: TEAM_GID,
      // The ingested project rows carry no portfolio membership — the
      // portfolio→project edge lives on the portfolio's own row.
      portfolioGids: [],
      archived: false,
    },
    {
      gid: OTHER_PROJECT_GID,
      name: "Internal Tools",
      workspaceGid: smallDatasetWorkspaceGid,
      asanaTeamGid: TEAM_GID,
      portfolioGids: [],
      archived: false,
    },
  ]);
  await db.portfolios.put({
    gid: PORTFOLIO_GID,
    name: "Customer Platform",
    workspaceGid: smallDatasetWorkspaceGid,
    projectGids: [PROJECT_GID],
  });
  await db.asanaTeams.bulkPut([
    {
      gid: TEAM_GID,
      name: "Delivery",
      workspaceGid: smallDatasetWorkspaceGid,
    },
    {
      gid: TEAM_WITHOUT_PROJECTS_GID,
      name: "Unstaffed",
      workspaceGid: smallDatasetWorkspaceGid,
    },
  ]);
  await db.users.put({
    gid: USER_GID,
    name: "Alex Kim",
    email: null,
    workspaceGid: smallDatasetWorkspaceGid,
  });
  await db.tasks.bulkPut([
    {
      gid: TASK_OPEN_GID,
      name: "Ship the backlog view",
      assigneeGid: USER_GID,
      projectGids: [PROJECT_GID],
      parentTaskGid: null,
      resourceSubtype: "default_task",
      createdAt: daysAgo(3),
      modifiedAt: daysAgo(3),
      completedAt: null,
      dueAt: null,
      priorityOptionId: null,
      estimatedMinutes: 60,
      actualMinutes: null,
      dependsOnTaskGids: [],
      lastSeenInScopeAt: daysAgo(2),
      outOfScopeReason: null,
    },
    {
      gid: TASK_OPEN_TWO_GID,
      name: "Reconstruct the backlog",
      assigneeGid: USER_GID,
      projectGids: [PROJECT_GID],
      parentTaskGid: null,
      resourceSubtype: "default_task",
      createdAt: daysAgo(2),
      modifiedAt: daysAgo(2),
      completedAt: null,
      dueAt: null,
      priorityOptionId: null,
      estimatedMinutes: 90,
      actualMinutes: null,
      dependsOnTaskGids: [],
      lastSeenInScopeAt: daysAgo(2),
      outOfScopeReason: null,
    },
    {
      gid: TASK_UNESTIMATED_GID,
      name: "Estimate the backlog",
      assigneeGid: null,
      projectGids: [OTHER_PROJECT_GID],
      parentTaskGid: null,
      resourceSubtype: "default_task",
      createdAt: daysAgo(1),
      modifiedAt: daysAgo(1),
      completedAt: null,
      dueAt: null,
      priorityOptionId: null,
      estimatedMinutes: null,
      actualMinutes: null,
      dependsOnTaskGids: [],
      lastSeenInScopeAt: daysAgo(1),
      outOfScopeReason: null,
    },
    {
      gid: TASK_CLOSED_GID,
      name: "Retire the old report",
      assigneeGid: USER_GID,
      projectGids: [PROJECT_GID],
      parentTaskGid: null,
      resourceSubtype: "default_task",
      createdAt: daysAgo(20),
      modifiedAt: daysAgo(4),
      completedAt: daysAgo(4),
      dueAt: null,
      priorityOptionId: null,
      estimatedMinutes: 30,
      actualMinutes: null,
      dependsOnTaskGids: [],
      lastSeenInScopeAt: daysAgo(2),
      outOfScopeReason: null,
    },
  ]);
  await db.refreshSessions.put({
    id: "backlog-view-session",
    workspaceGid: smallDatasetWorkspaceGid,
    startedAt: daysAgo(1),
    finishedAt: daysAgo(1),
    status: "succeeded",
    itemsRetrieved: 4,
    errorDetail: null,
    syncMode: "full",
  });
}

/* -------------------------------------------------------------------------- */
/* Readers                                                                    */
/* -------------------------------------------------------------------------- */

/** The gids the drill-down lists. */
function drillDownTaskGids(): readonly string[] {
  return [...screen.queryAllByTestId("drill-down-panel-task")].map(
    (task) => task.getAttribute("data-task-gid") ?? "",
  );
}

/** The trend rows the view drew, as (date, figure) pairs. */
function trendRows(): readonly { date: string; value: string }[] {
  return [...screen.queryAllByTestId("backlog-trend-row")].map((row) => ({
    date: row.getAttribute("data-date") ?? "",
    value:
      row.querySelector('[data-testid="backlog-trend-value"]')?.textContent ??
      "",
  }));
}

/* -------------------------------------------------------------------------- */
/* Tests                                                                      */
/* -------------------------------------------------------------------------- */

describe("BSOD-325 (T083) — the backlog view on `/`", () => {
  beforeEach(async () => {
    await db.credentials.clear();
    await db.workspaces.clear();
    await db.refreshSessions.clear();
    await db.projects.clear();
    await db.portfolios.clear();
    await db.asanaTeams.clear();
    await db.teamMappingOverrides.clear();
    await db.users.clear();
    await db.tasks.clear();
    await db.snapshots.clear();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("shows the current backlog and the reconstructed trend after a single refresh", async () => {
    await seedOneCompletedRefresh();
    const handlesRef = renderDashboard();
    await openTheGate(handlesRef);

    // FR-063 — the current state: three open tasks, two of them
    // estimated. The closed task is out of the backlog.
    expect(await screen.findByTestId("backlog-view")).toBeInTheDocument();
    expect(screen.getByTestId("backlog-current-count-value")).toHaveTextContent(
      "3",
    );
    expect(
      screen.getByTestId("backlog-current-effort-value"),
    ).toHaveTextContent("2 h 30 min");

    // FR-066 — the unestimated task is counted separately, so the
    // backlog cannot look smaller than it is.
    expect(screen.getByTestId("backlog-unestimated")).toHaveTextContent(
      "1 of the 3 incomplete tasks carries no estimate",
    );

    // FR-064 — the trend is reconstructed from the tasks' own dates:
    // there is no snapshot row in the cache, and no second refresh.
    const rows = trendRows();
    expect(rows).toHaveLength(30);
    expect(rows[0]?.value).toBe("0");
    expect(rows.at(-1)?.value).toBe("3");
    expect(screen.getByTestId("backlog-trend-summary")).toHaveTextContent(
      /The incomplete task count grew from 0 to 3 over the period\./,
    );

    // FR-066 — the retroactive-estimate limitation is disclosed.
    expect(
      screen.getByTestId("backlog-retroactive-disclosure"),
    ).toHaveTextContent(
      "Historical effort uses each task's current estimate, applied to the days the task was incomplete",
    );
  });

  it("scopes the backlog by project", async () => {
    await seedOneCompletedRefresh();
    const handlesRef = renderDashboard();
    await openTheGate(handlesRef);

    await screen.findByTestId("backlog-view");

    // FR-065 — the project scope narrows the population the metric
    // measures: "Web App" holds the two estimated tasks, and the
    // unestimated task belongs to the other project.
    fireEvent.change(screen.getByTestId("backlog-scope"), {
      target: { value: `project:${PROJECT_GID}` },
    });

    await waitFor(() => {
      expect(
        screen.getByTestId("backlog-current-count-value"),
      ).toHaveTextContent("2");
    });
    expect(
      screen.getByTestId("backlog-current-effort-value"),
    ).toHaveTextContent("2 h 30 min");
    expect(screen.getByTestId("backlog-unestimated")).toHaveTextContent(
      "Every one of the 2 incomplete tasks carries an estimate.",
    );
  });

  it("opens the drill-down of a historical point and the task detail drawer", async () => {
    await seedOneCompletedRefresh();
    const handlesRef = renderDashboard();
    await openTheGate(handlesRef);

    await screen.findByTestId("backlog-view");

    // FR-067 — the point that stands for the day the two estimated
    // tasks were open opens ITS drill-down.
    const rows = trendRows();
    const bothOpen = rows.find((row) => row.value === "2");
    expect(bothOpen).toBeDefined();

    const drillDown = screen
      .getAllByTestId("backlog-trend-drill-down")
      .find((button) => button.getAttribute("data-date") === bothOpen?.date);
    fireEvent.click(drillDown as HTMLElement);

    const drillDownPanel = await screen.findByTestId("drill-down-panel");
    expect(drillDownPanel).toBeInTheDocument();
    expect(screen.getByTestId("drill-down-panel-title")).toHaveTextContent(
      /Backlog on/,
    );

    // The list behind that figure is the exact incomplete task set of
    // that date.
    expect([...drillDownTaskGids()].sort()).toEqual(
      [TASK_OPEN_GID, TASK_OPEN_TWO_GID].sort(),
    );

    // Choosing a task opens the shared task detail drawer (T067).
    fireEvent.click(
      document.querySelector(
        `[data-testid="drill-down-panel-task"][data-task-gid="${TASK_OPEN_GID}"]`,
      ) as HTMLElement,
    );
    expect(await screen.findByTestId("task-detail-drawer")).toBeInTheDocument();
    expect(screen.getByTestId("task-detail-name")).toHaveTextContent(
      "Ship the backlog view",
    );
  });

  it("scopes the backlog by portfolio", async () => {
    await seedOneCompletedRefresh();
    const handlesRef = renderDashboard();
    await openTheGate(handlesRef);

    await screen.findByTestId("backlog-view");

    // FR-065 — the portfolio's own row carries the portfolio→project
    // edge (the ingested project rows carry none), so the scope has to
    // read it from there.
    fireEvent.change(screen.getByTestId("backlog-scope"), {
      target: { value: `portfolio:${PORTFOLIO_GID}` },
    });

    await waitFor(() => {
      expect(
        screen.getByTestId("backlog-current-count-value"),
      ).toHaveTextContent("2");
    });
    expect(
      screen.getByTestId("backlog-current-effort-value"),
    ).toHaveTextContent("2 h 30 min");
  });

  it("shows no task at all for an Asana team that owns no project", async () => {
    await seedOneCompletedRefresh();
    const handlesRef = renderDashboard();
    await openTheGate(handlesRef);

    await screen.findByTestId("backlog-view");

    // FR-065 + Constitution Principle II — a scope that resolves to no
    // project measures nothing. It must NOT fall back to the whole
    // workspace's backlog.
    fireEvent.change(screen.getByTestId("backlog-scope"), {
      target: { value: `asanaTeam:${TEAM_WITHOUT_PROJECTS_GID}` },
    });

    await waitFor(() => {
      expect(
        screen.getByTestId("backlog-current-count-value"),
      ).toHaveTextContent("0");
    });
    expect(screen.getByTestId("backlog-empty")).toBeInTheDocument();
  });

  it("opens the drill-down of the current backlog from the live route", async () => {
    await seedOneCompletedRefresh();
    const handlesRef = renderDashboard();
    await openTheGate(handlesRef);

    await screen.findByTestId("backlog-view");

    // FR-067 — the current cards open the drill-down of today's
    // backlog, and the list behind the figure is today's incomplete
    // tasks.
    fireEvent.click(screen.getByTestId("backlog-current-count"));

    const drillDown = await screen.findByTestId("backlog-drill-down");
    expect(drillDown).toBeInTheDocument();
    expect(screen.getByTestId("drill-down-panel-title")).toHaveTextContent(
      /Backlog today/,
    );
    expect([...drillDownTaskGids()].sort()).toEqual(
      [TASK_OPEN_GID, TASK_OPEN_TWO_GID, TASK_UNESTIMATED_GID].sort(),
    );

    // The effort card opens the effort figure of the same list.
    fireEvent.click(screen.getByTestId("backlog-current-effort"));
    await waitFor(() => {
      expect(
        screen.getByTestId("drill-down-panel-figure-value"),
      ).toHaveTextContent("2 h 30 min");
    });
  });

  it("retires the backlog drill-down when the scope changes", async () => {
    await seedOneCompletedRefresh();
    const handlesRef = renderDashboard();
    await openTheGate(handlesRef);

    await screen.findByTestId("backlog-view");

    fireEvent.click(screen.getByTestId("backlog-current-count"));
    expect(await screen.findByTestId("backlog-drill-down")).toBeInTheDocument();

    // Constitution Principle VII + DESIGN.md › The State Is One Source
    // Rule — a drill-down that outlived its scope would show one
    // scope's task list under another scope's figures.
    fireEvent.change(screen.getByTestId("backlog-scope"), {
      target: { value: `project:${PROJECT_GID}` },
    });

    await waitFor(() => {
      expect(
        screen.queryByTestId("backlog-drill-down"),
      ).not.toBeInTheDocument();
    });
  });

  it("retires the backlog drill-down when a report filter changes", async () => {
    await seedOneCompletedRefresh();
    const handlesRef = renderDashboard();
    await openTheGate(handlesRef);

    await screen.findByTestId("backlog-view");

    fireEvent.click(screen.getByTestId("backlog-current-count"));
    expect(await screen.findByTestId("backlog-drill-down")).toBeInTheDocument();

    // The report's own filters narrow the backlog too, so a drill-down
    // opened before the change would show a list the figures above it
    // no longer describe.
    fireEvent.click(screen.getByRole("button", { name: /Add filter/ }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Overdue" }));
    fireEvent.click(screen.getByLabelText("Overdue"));

    await waitFor(() => {
      expect(
        screen.queryByTestId("backlog-drill-down"),
      ).not.toBeInTheDocument();
    });
  });

  it("mounts the backlog view next to the other reporting sections", async () => {
    await seedOneCompletedRefresh();
    const handlesRef = renderDashboard();
    await openTheGate(handlesRef);

    // The live route carries the backlog section beside the US4 chart
    // and the US3 task list.
    await screen.findByTestId("backlog-view");
    expect(
      screen.getByTestId("work-added-completed-chart"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("task-table")).toBeInTheDocument();
  });
});
