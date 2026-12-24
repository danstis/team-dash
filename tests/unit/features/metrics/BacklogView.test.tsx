/**
 * Unit coverage for the backlog view (BSOD-325, T083), reported to
 * SonarCloud through the `test:unit` lcov report.
 *
 * What this suite pins
 * --------------------
 *
 * 1. The current state's three figures — the incomplete count, the
 *    incomplete effort and the unestimated count, shown SEPARATELY
 *    (FR-063, FR-066).
 *
 * 2. The reconstructed trend and the direction it states, with the
 *    count and the effort reported separately (FR-064, FR-061).
 *
 * 3. The scope control: every FR-065 dimension narrows the population
 *    the metric measures — workspace, reporting team, Asana team,
 *    project, portfolio, assignee — and the reporting team's scope uses
 *    the CURRENT team mapping.
 *
 * 4. The drill-down each figure opens (FR-067): the figure itself and
 *    the metric results behind it, so the list cannot drift from the
 *    figure.
 *
 * 5. The retroactive-estimate disclosure of the historical effort
 *    (FR-066).
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import type {
  AsanaTeam,
  Portfolio,
  Project,
  User,
} from "../../../../src/data/db/schema";
import type { FilterableTask } from "../../../../src/domain/filtering/filters";
import type {
  FilterCriteria,
  ISODate,
  ISODateTime,
  MetricContext,
} from "../../../../src/domain/types";
import {
  BacklogView,
  type BacklogDrillDownSelection,
} from "../../../../src/features/metrics/BacklogView";

/* -------------------------------------------------------------------------- */
/* Fixtures                                                                   */
/* -------------------------------------------------------------------------- */

const day = (value: string): ISODate => value as ISODate;
const at = (value: string): ISODateTime => value as ISODateTime;

/**
 * The task rows the metric reads. Two projects, two people and one
 * unestimated task, so every figure below has a hand-computed answer.
 */
const TASKS: readonly FilterableTask[] = [
  {
    gid: "task-1",
    assigneeGid: "user-alice",
    projectGids: ["project-apollo"],
    createdAt: at("2026-03-02T09:00:00.000Z"),
    dueAt: null,
    completedAt: null,
    priorityOptionId: null,
    estimatedMinutes: 120,
  },
  {
    gid: "task-2",
    assigneeGid: "user-bo",
    projectGids: ["project-apollo"],
    createdAt: at("2026-03-03T09:00:00.000Z"),
    dueAt: null,
    completedAt: null,
    priorityOptionId: null,
    estimatedMinutes: 60,
  },
  {
    gid: "task-3",
    assigneeGid: "user-alice",
    projectGids: ["project-borealis"],
    createdAt: at("2026-03-04T09:00:00.000Z"),
    dueAt: null,
    completedAt: at("2026-03-06T09:00:00.000Z"),
    priorityOptionId: null,
    estimatedMinutes: null,
  },
  {
    gid: "task-4",
    assigneeGid: "user-bo",
    projectGids: ["project-borealis"],
    createdAt: at("2026-03-05T09:00:00.000Z"),
    dueAt: null,
    completedAt: null,
    priorityOptionId: null,
    estimatedMinutes: 30,
  },
  {
    gid: "task-5",
    assigneeGid: "user-alice",
    projectGids: ["project-borealis"],
    createdAt: at("2026-03-07T09:00:00.000Z"),
    dueAt: null,
    completedAt: null,
    priorityOptionId: null,
    estimatedMinutes: null,
  },
];

const PROJECTS: readonly Project[] = [
  {
    gid: "project-apollo",
    name: "Apollo",
    workspaceGid: "workspace-1",
    asanaTeamGid: "team-platform",
    portfolioGids: ["portfolio-growth"],
    archived: false,
  },
  {
    gid: "project-borealis",
    name: "Borealis",
    workspaceGid: "workspace-1",
    asanaTeamGid: "team-platform",
    portfolioGids: [],
    archived: false,
  },
];

const USERS: readonly User[] = [
  {
    gid: "user-alice",
    name: "Alice Nkemelu",
    email: null,
    workspaceGid: "workspace-1",
  },
  {
    gid: "user-bo",
    name: "Bo Chen",
    email: null,
    workspaceGid: "workspace-1",
  },
];

const TEAMS: readonly AsanaTeam[] = [
  { gid: "team-platform", name: "Platform", workspaceGid: "workspace-1" },
];

const PORTFOLIOS: readonly Portfolio[] = [
  {
    gid: "portfolio-growth",
    name: "Growth",
    workspaceGid: "workspace-1",
    projectGids: ["project-apollo"],
  },
];

const CONTEXT: MetricContext = {
  now: at("2026-03-09T00:00:00.000Z"),
  timezone: "utc",
  weekStart: "monday",
  teamMapping: [
    {
      projectGid: "project-apollo",
      reportingTeamGid: "team-platform",
      updatedAt: at("2026-03-09T00:00:00.000Z"),
    },
  ],
};

const RANGE = { start: day("2026-03-02"), end: day("2026-03-09") };
const CRITERIA: FilterCriteria = {};

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

/** The drill-down the view emitted, if any. */
let emitted: BacklogDrillDownSelection | null = null;

/** Renders the view over the fixture data. */
function renderView(
  options: {
    readonly range?: { readonly start: ISODate; readonly end: ISODate };
    readonly teamMapping?: MetricContext["teamMapping"];
  } = {},
): void {
  emitted = null;
  render(
    <BacklogView
      metricTasks={TASKS}
      projects={PROJECTS}
      users={USERS}
      portfolios={PORTFOLIOS}
      teams={TEAMS}
      criteria={CRITERIA}
      range={options.range ?? RANGE}
      context={{
        ...CONTEXT,
        teamMapping: options.teamMapping ?? CONTEXT.teamMapping,
      }}
      onDrillDown={(selection): void => {
        emitted = selection;
      }}
    />,
  );
}

/** Chooses a scope in the scope control. */
function chooseScope(dimension: string, gid: string): void {
  fireEvent.change(screen.getByTestId("backlog-scope"), {
    target: { value: `${dimension}:${gid}` },
  });
}

/** The current count the view states. */
function currentCount(): string {
  return screen.getByTestId("backlog-current-count-value").textContent ?? "";
}

/** The current effort the view states. */
function currentEffort(): string {
  return screen.getByTestId("backlog-current-effort-value").textContent ?? "";
}

/* -------------------------------------------------------------------------- */
/* Tests                                                                      */
/* -------------------------------------------------------------------------- */

describe("BacklogView", () => {
  afterEach(() => {
    cleanup();
  });

  it("states the current count, the current effort and the unestimated count separately", () => {
    renderView();

    // FR-063 — the current state is a point-in-time state: task-3 was
    // completed on the 6th, so it is out of the backlog today.
    expect(currentCount()).toBe("4");
    expect(currentEffort()).toBe("3 h 30 min");

    // FR-066 — the unestimated task is counted separately, so a missing
    // estimate can never make the backlog look smaller than it is.
    expect(screen.getByTestId("backlog-unestimated")).toHaveTextContent(
      "1 of the 4 incomplete tasks carries no estimate",
    );
  });

  it("reconstructs the trend from the tasks' own dates and states its direction", () => {
    renderView();

    // FR-064 — the history needs no snapshot cache: it is reconstructed
    // from the creation and completion dates.
    const rows = screen.getAllByTestId("backlog-trend-row");
    expect(rows).toHaveLength(8);
    expect(rows[0]).toHaveAttribute("data-date", "2026-03-02");
    expect(rows[0]).toHaveTextContent("1");
    expect(rows.at(-1)).toHaveTextContent("4");

    // The count and the effort are reported separately: both grew here.
    expect(screen.getByTestId("backlog-trend-summary")).toHaveTextContent(
      "The incomplete task count grew from 1 to 4 over the period.",
    );
    expect(screen.getByTestId("backlog-trend-summary")).toHaveTextContent(
      "The incomplete estimated effort grew from 2 h to 3 h 30 min over the period.",
    );
  });

  it("shows the effort view of the trend when the reader switches to it", () => {
    renderView();

    fireEvent.click(
      screen.getByRole("radio", { name: /incomplete estimated effort/i }),
    );

    // FR-061 — the two views are separate, never one blended number.
    expect(screen.getByTestId("backlog-trend-summary")).toHaveTextContent(
      "The incomplete estimated effort grew from 2 h to 3 h 30 min over the period.",
    );
    const rows = screen.getAllByTestId("backlog-trend-row");
    expect(rows[0]).toHaveTextContent("2 h");
    expect(rows.at(-1)).toHaveTextContent("3 h 30 min");
  });

  it("scopes the backlog by project", () => {
    renderView();

    chooseScope("project", "project-borealis");

    // task-3 is completed, so Borealis holds task-4 and task-5.
    expect(currentCount()).toBe("2");
    expect(currentEffort()).toBe("30 min");
    expect(screen.getByTestId("backlog-summary")).toHaveTextContent(
      "Project: Borealis",
    );
  });

  it("scopes the backlog by the Asana team of its projects", () => {
    renderView();

    chooseScope("asanaTeam", "team-platform");

    // Both projects belong to the Asana team, so the whole workspace is
    // in scope.
    expect(currentCount()).toBe("4");
  });

  it("scopes the backlog by portfolio", () => {
    renderView();

    chooseScope("portfolio", "portfolio-growth");

    // Only Apollo belongs to the portfolio.
    expect(currentCount()).toBe("2");
    expect(currentEffort()).toBe("3 h");
  });

  it("scopes the backlog by team member", () => {
    renderView();

    chooseScope("assignee", "user-alice");

    // Alice holds task-1 and task-5 today; task-3 is completed.
    expect(currentCount()).toBe("2");
    expect(currentEffort()).toBe("2 h");
  });

  it("scopes the backlog by the current reporting team", () => {
    renderView();

    chooseScope("reportingTeam", "team-platform");

    // The current mapping puts project-apollo in the reporting team and
    // leaves project-borealis out of it — the Asana-team scope covers
    // both, so the two scopes are not the same view.
    expect(currentCount()).toBe("2");
    expect(currentEffort()).toBe("3 h");
  });

  it("offers every scoping dimension the backlog view supports", () => {
    renderView();

    const options = [
      ...screen.getByTestId("backlog-scope").querySelectorAll("option"),
    ].map((option) => option.getAttribute("data-dimension"));

    expect(new Set(options)).toEqual(
      new Set([
        "workspace",
        "reportingTeam",
        "asanaTeam",
        "project",
        "portfolio",
        "assignee",
      ]),
    );
  });

  it("opens the drill-down of the current count with the metric's own results", () => {
    renderView();

    fireEvent.click(screen.getByTestId("backlog-current-count"));

    // FR-067 — the drill-down carries the figure and the metric results
    // behind it, so the list cannot drift from the figure.
    expect(emitted).not.toBeNull();
    expect(emitted?.figure).toEqual({ kind: "current", view: "count" });
    expect(emitted?.current.series.incompleteCount).toBe(4);
    expect(emitted?.series.series.points).toHaveLength(8);
  });

  it("opens the drill-down of the current effort", () => {
    renderView();

    fireEvent.click(screen.getByTestId("backlog-current-effort"));

    expect(emitted?.figure).toEqual({ kind: "current", view: "effort" });
    expect(emitted?.current.series.incompleteEffortMinutes).toBe(210);
  });

  it("opens the drill-down of a historical point from the trend's table", () => {
    renderView();

    const row = screen
      .getAllByTestId("backlog-trend-row")
      .find(
        (candidate) => candidate.getAttribute("data-date") === "2026-03-04",
      );
    expect(row).toBeDefined();
    const button = row?.querySelector(
      '[data-testid="backlog-trend-drill-down"]',
    );
    fireEvent.click(button as HTMLElement);

    // FR-067 — the historical point opens its own drill-down.
    expect(emitted?.figure).toEqual({
      kind: "historical",
      view: "count",
      date: day("2026-03-04"),
    });
  });

  it("opens the drill-down of a historical point from the chart", () => {
    renderView();

    const point = screen
      .getAllByTestId("backlog-trend-point")
      .find(
        (candidate) => candidate.getAttribute("data-date") === "2026-03-05",
      );
    expect(point).toBeDefined();
    fireEvent.click(point as HTMLElement);

    expect(emitted?.figure).toEqual({
      kind: "historical",
      view: "count",
      date: day("2026-03-05"),
    });
  });

  it("discloses the retroactive-estimate limitation of the historical effort", () => {
    renderView();

    expect(
      screen.getByTestId("backlog-retroactive-disclosure"),
    ).toHaveTextContent(
      "Historical effort uses each task's current estimate, applied to the days the task was incomplete",
    );
  });

  it("narrows the drill-down with the scope in force", () => {
    renderView();

    chooseScope("project", "project-borealis");
    fireEvent.click(screen.getByTestId("backlog-current-count"));

    // The drill-down shows the SCOPED population, not the workspace's.
    expect(emitted?.current.series.incompleteCount).toBe(2);
  });

  it("keeps the scope when the reader picks a scope the control does not offer", () => {
    renderView();

    fireEvent.change(screen.getByTestId("backlog-scope"), {
      target: { value: "nonsense:value" },
    });

    expect(currentCount()).toBe("4");
  });

  it("states a shrinking and a steady trend in the reader's words", () => {
    // 5 March held four open tasks and 6 March three: the backlog
    // shrank over that window.
    renderView({ range: { start: day("2026-03-05"), end: day("2026-03-06") } });
    expect(screen.getByTestId("backlog-trend-summary")).toHaveTextContent(
      "The incomplete task count shrank from 4 to 3 over the period.",
    );

    cleanup();

    // 7 and 8 March held the same four tasks: the backlog was steady.
    renderView({ range: { start: day("2026-03-07"), end: day("2026-03-08") } });
    expect(screen.getByTestId("backlog-trend-summary")).toHaveTextContent(
      "The incomplete task count was 4 at the start of the period and 4 at the end.",
    );
  });

  it("names a reporting team the workspace has no name for by its raw id", () => {
    renderView({
      teamMapping: [
        {
          projectGid: "project-apollo",
          reportingTeamGid: "team-unnamed",
          updatedAt: at("2026-03-09T00:00:00.000Z"),
        },
      ],
    });

    const option = [
      ...screen.getByTestId("backlog-scope").querySelectorAll("option"),
    ].find(
      (candidate) =>
        candidate.getAttribute("data-dimension") === "reportingTeam",
    );

    // The Raw Means Raw Rule: a raw identifier is shown as one.
    expect(option?.textContent).toBe("team-unnamed");
  });
});
