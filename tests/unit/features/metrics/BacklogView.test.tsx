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
 *    the CURRENT team mapping. A scope that resolves to no project
 *    matches NO task, rather than falling back to the whole workspace.
 *
 * 4. The drill-down each figure opens (FR-067): the figure itself and
 *    the metric results behind it, so the list cannot drift from the
 *    figure.
 *
 * 5. The retroactive-estimate disclosure of the historical effort
 *    (FR-066).
 *
 * 6. The scope in force is reported to the caller and falls back to
 *    the workspace when the control stops offering it — so the figures,
 *    the label and the caller's drill-down can never disagree.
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
  type BacklogScope,
} from "../../../../src/features/metrics/BacklogView";

/* -------------------------------------------------------------------------- */
/* Fixtures                                                                   */
/* -------------------------------------------------------------------------- */

const day = (value: string): ISODate => value as ISODate;
const at = (value: string): ISODateTime => value as ISODateTime;

/**
 * The task rows the metric reads. Three projects, two people and one
 * unestimated task, so every figure below has a hand-computed answer.
 *
 * The tasks sit in TWO Asana teams on purpose: a scope that narrows to
 * one team has to leave the other team's tasks out, and a scope that
 * resolves to no team at all has to match nothing — never the whole
 * workspace.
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
  {
    gid: "task-6",
    assigneeGid: "user-alice",
    projectGids: ["project-cassiopeia"],
    createdAt: at("2026-03-04T09:00:00.000Z"),
    dueAt: null,
    completedAt: null,
    priorityOptionId: null,
    estimatedMinutes: 45,
  },
];

/**
 * A workspace whose only task was completed before the reporting
 * period opens: the backlog is empty, today and throughout the
 * period.
 */
const FINISHED_TASKS: readonly FilterableTask[] = [
  {
    gid: "task-done",
    assigneeGid: "user-alice",
    projectGids: ["project-apollo"],
    createdAt: at("2026-02-01T09:00:00.000Z"),
    dueAt: null,
    completedAt: at("2026-02-05T09:00:00.000Z"),
    priorityOptionId: null,
    estimatedMinutes: 60,
  },
];

/**
 * The workspace's projects.
 *
 * `portfolioGids` is empty on the Apollo row, exactly as
 * `normaliseProject` leaves every ingested project: the portfolio→project
 * edge lives on the portfolio's own row. The Borealis row carries the
 * other side of the edge, so both sides have to be read for a portfolio
 * to resolve to its projects.
 */
const PROJECTS: readonly Project[] = [
  {
    gid: "project-apollo",
    name: "Apollo",
    workspaceGid: "workspace-1",
    asanaTeamGid: "team-platform",
    portfolioGids: [],
    archived: false,
  },
  {
    gid: "project-borealis",
    name: "Borealis",
    workspaceGid: "workspace-1",
    asanaTeamGid: "team-platform",
    portfolioGids: ["portfolio-legacy"],
    archived: false,
  },
  {
    gid: "project-cassiopeia",
    name: "Cassiopeia",
    workspaceGid: "workspace-1",
    asanaTeamGid: "team-product",
    portfolioGids: [],
    archived: false,
  },
];

/** The workspace's projects after Borealis has been archived. */
const PROJECTS_WITHOUT_BOREALIS: readonly Project[] = PROJECTS.filter(
  (project) => project.gid !== "project-borealis",
);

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

/**
 * The workspace's Asana teams: the two that own projects, and one that
 * owns none — the empty scope that must show no tasks at all.
 */
const TEAMS: readonly AsanaTeam[] = [
  { gid: "team-platform", name: "Platform", workspaceGid: "workspace-1" },
  { gid: "team-product", name: "Product", workspaceGid: "workspace-1" },
  { gid: "team-unstaffed", name: "Unstaffed", workspaceGid: "workspace-1" },
];

/**
 * The workspace's portfolios: one that owns its projects on its own
 * row, one whose projects name it, and one that owns none.
 */
const PORTFOLIOS: readonly Portfolio[] = [
  {
    gid: "portfolio-growth",
    name: "Growth",
    workspaceGid: "workspace-1",
    projectGids: ["project-apollo"],
  },
  {
    gid: "portfolio-legacy",
    name: "Legacy",
    workspaceGid: "workspace-1",
    projectGids: [],
  },
  {
    gid: "portfolio-empty",
    name: "Empty",
    workspaceGid: "workspace-1",
    projectGids: [],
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

/** The scope the view last reported, if any. */
let reportedScope: BacklogScope | null = null;

/** The props the view is rendered with, so a test can vary one of them. */
interface ViewOptions {
  readonly range?: { readonly start: ISODate; readonly end: ISODate };
  readonly teamMapping?: MetricContext["teamMapping"];
  readonly tasks?: readonly FilterableTask[];
  readonly projects?: readonly Project[];
  readonly criteria?: FilterCriteria;
}

/**
 * Renders the view over the fixture data.
 *
 * @returns The render result, so a test can re-render the view with
 * different data — the way a refresh that archives a project does.
 */
function renderView(options: ViewOptions = {}): {
  rerender: (next: ViewOptions) => void;
} {
  emitted = null;
  reportedScope = null;

  const view = (next: ViewOptions): React.ReactElement => (
    <BacklogView
      metricTasks={next.tasks ?? TASKS}
      projects={next.projects ?? PROJECTS}
      users={USERS}
      portfolios={PORTFOLIOS}
      teams={TEAMS}
      criteria={next.criteria ?? CRITERIA}
      range={next.range ?? RANGE}
      context={{
        ...CONTEXT,
        teamMapping: next.teamMapping ?? CONTEXT.teamMapping,
      }}
      onDrillDown={(selection): void => {
        emitted = selection;
      }}
      onScopeChange={(scope): void => {
        reportedScope = scope;
      }}
    />
  );

  const result = render(view(options));

  return {
    rerender: (next: ViewOptions): void => {
      result.rerender(view(next));
    },
  };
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
    expect(currentCount()).toBe("5");
    expect(currentEffort()).toBe("4 h 15 min");

    // FR-066 — the unestimated task is counted separately, so a missing
    // estimate can never make the backlog look smaller than it is.
    expect(screen.getByTestId("backlog-unestimated")).toHaveTextContent(
      "1 of the 5 incomplete tasks carries no estimate",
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
    expect(rows.at(-1)).toHaveTextContent("5");

    // The count and the effort are reported separately: both grew here.
    expect(screen.getByTestId("backlog-trend-summary")).toHaveTextContent(
      "The incomplete task count grew from 1 to 5 over the period.",
    );
    expect(screen.getByTestId("backlog-trend-summary")).toHaveTextContent(
      "The incomplete estimated effort grew from 2 h to 4 h 15 min over the period.",
    );
  });

  it("shows the effort view of the trend when the reader switches to it", () => {
    renderView();

    fireEvent.click(
      screen.getByRole("radio", { name: /incomplete estimated effort/i }),
    );

    // FR-061 — the two views are separate, never one blended number.
    expect(screen.getByTestId("backlog-trend-summary")).toHaveTextContent(
      "The incomplete estimated effort grew from 2 h to 4 h 15 min over the period.",
    );
    const rows = screen.getAllByTestId("backlog-trend-row");
    expect(rows[0]).toHaveTextContent("2 h");
    expect(rows.at(-1)).toHaveTextContent("4 h 15 min");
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

    // The Platform team owns Apollo and Borealis, so the Product team's
    // task is out of scope: the count is below the workspace's.
    expect(currentCount()).toBe("4");
    expect(currentEffort()).toBe("3 h 30 min");
  });

  it("narrows the backlog to the tasks of the chosen Asana team", () => {
    renderView();

    chooseScope("asanaTeam", "team-product");

    // The Product team owns Cassiopeia alone.
    expect(currentCount()).toBe("1");
    expect(currentEffort()).toBe("45 min");
    expect(screen.getByTestId("backlog-summary")).toHaveTextContent(
      "Asana team: Product",
    );
  });

  it("shows no task at all for an Asana team that owns no project", () => {
    renderView();

    chooseScope("asanaTeam", "team-unstaffed");

    // FR-065 + Constitution Principle II — a scope that resolves to no
    // project measures nothing. It must NOT fall back to the whole
    // workspace's backlog.
    expect(currentCount()).toBe("0");
    expect(currentEffort()).toBe("0 min");
    expect(screen.getByTestId("backlog-empty")).toBeInTheDocument();
    expect(screen.queryByTestId("backlog-trend-chart")).not.toBeInTheDocument();
  });

  it.each([
    {
      membership: "the portfolio's edge list",
      portfolioGid: "portfolio-growth",
      projects: PROJECTS,
      count: "2",
      effort: "3 h",
      summary: "Portfolio: Growth",
    },
    {
      membership: "the union of both edge lists",
      portfolioGid: "portfolio-growth",
      projects: PROJECTS.map((project) =>
        project.gid === "project-borealis"
          ? {
              ...project,
              portfolioGids: [...project.portfolioGids, "portfolio-growth"],
            }
          : project,
      ),
      count: "4",
      effort: "3 h 30 min",
      summary: "Portfolio: Growth",
    },
    {
      membership: "the project's edge list",
      portfolioGid: "portfolio-legacy",
      projects: PROJECTS,
      count: "2",
      effort: "30 min",
      summary: "Portfolio: Legacy",
    },
  ])(
    "scopes the backlog by portfolio through $membership",
    ({ projects, portfolioGid, count, effort, summary }) => {
      renderView({ projects });
      chooseScope("portfolio", portfolioGid);
      expect(currentCount()).toBe(count);
      expect(currentEffort()).toBe(effort);
      expect(screen.getByTestId("backlog-summary")).toHaveTextContent(summary);
    },
  );

  it("shows no task at all for a portfolio that owns no project", () => {
    renderView();

    chooseScope("portfolio", "portfolio-empty");

    // FR-065 + Constitution Principle II — a portfolio with no project
    // measures nothing, not the whole workspace.
    expect(currentCount()).toBe("0");
    expect(screen.getByTestId("backlog-empty")).toBeInTheDocument();
  });

  it("scopes the backlog by team member", () => {
    renderView();

    chooseScope("assignee", "user-alice");

    // Alice holds task-1, task-5 and task-6 today; task-3 is
    // completed.
    expect(currentCount()).toBe("3");
    expect(currentEffort()).toBe("2 h 45 min");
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

  it("composes the scope with the report's own filters", () => {
    // The report's own filter alone keeps Bo's two tasks.
    renderView({ criteria: { assigneeGids: ["user-bo"] } });
    expect(currentCount()).toBe("2");

    cleanup();

    // The scope alone keeps Borealis's two tasks…
    renderView();
    chooseScope("project", "project-borealis");
    expect(currentCount()).toBe("2");

    cleanup();

    // …and the two narrowings together keep the one task both of them
    // admit: the scope's project AND Bo's tasks.
    renderView({ criteria: { assigneeGids: ["user-bo"] } });
    chooseScope("project", "project-borealis");
    expect(currentCount()).toBe("1");
    expect(currentEffort()).toBe("30 min");
  });

  it("composes the reporting-team scope with the report's own reporting-team filter", () => {
    // The filter and the scope name the same team, so the scope's
    // team is in force.
    renderView({ criteria: { reportingTeamIds: ["team-platform"] } });
    chooseScope("reportingTeam", "team-platform");
    expect(currentCount()).toBe("2");

    cleanup();

    // A filter that names only OTHER teams leaves nothing in scope — it
    // must NOT fall back to the whole workspace's backlog.
    renderView({ criteria: { reportingTeamIds: ["team-other"] } });
    chooseScope("reportingTeam", "team-platform");
    expect(currentCount()).toBe("0");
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
    expect(emitted?.current.series.incompleteCount).toBe(5);
    expect(emitted?.series.series.points).toHaveLength(8);
  });

  it("opens the drill-down of the current effort", () => {
    renderView();

    fireEvent.click(screen.getByTestId("backlog-current-effort"));

    expect(emitted?.figure).toEqual({ kind: "current", view: "effort" });
    expect(emitted?.current.series.incompleteEffortMinutes).toBe(255);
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

    expect(currentCount()).toBe("5");
  });

  it("reports the scope in force to the caller", () => {
    renderView();

    chooseScope("project", "project-borealis");

    // The caller has to hear about the scope, so it can retire a
    // drill-down that was opened under another one.
    expect(reportedScope).toEqual({
      dimension: "project",
      gid: "project-borealis",
    });
  });

  it("falls back to the workspace when the scope in force is no longer offered", () => {
    const { rerender } = renderView();

    chooseScope("project", "project-borealis");
    expect(currentCount()).toBe("2");

    // A refresh archives the project: the control stops offering it.
    rerender({ projects: PROJECTS_WITHOUT_BOREALIS });

    // The figures, the label and the reported scope all fall back to
    // the workspace together — the view must not keep measuring the
    // vanished project under a "Whole workspace" label.
    expect(currentCount()).toBe("5");
    expect(
      (screen.getByTestId("backlog-scope") as HTMLSelectElement).value,
    ).toBe("workspace:");
    expect(screen.getByTestId("backlog-summary")).toHaveTextContent(
      "the whole workspace",
    );
    expect(reportedScope).toEqual({ dimension: "workspace", gid: null });
  });

  it("states a shrinking and a steady trend in the reader's words", () => {
    // 5 March held five open tasks and 6 March four: the backlog
    // shrank over that window.
    renderView({ range: { start: day("2026-03-05"), end: day("2026-03-06") } });
    expect(screen.getByTestId("backlog-trend-summary")).toHaveTextContent(
      "The incomplete task count shrank from 5 to 4 over the period.",
    );

    cleanup();

    // 7 and 8 March held the same five tasks: the backlog was steady.
    renderView({ range: { start: day("2026-03-07"), end: day("2026-03-08") } });
    expect(screen.getByTestId("backlog-trend-summary")).toHaveTextContent(
      "The incomplete task count was 5 at the start of the period and 5 at the end.",
    );
  });

  it("states that there is no backlog when no task is incomplete", () => {
    renderView({ tasks: FINISHED_TASKS });

    // FR-063 — an empty backlog is zero tasks, and the view says so
    // rather than drawing a flat zero line and a table of empty
    // drill-downs.
    expect(currentCount()).toBe("0");
    expect(currentEffort()).toBe("0 min");
    expect(screen.getByTestId("backlog-unestimated")).toHaveTextContent(
      "There are no incomplete tasks.",
    );
    expect(screen.getByTestId("backlog-empty")).toBeInTheDocument();
    expect(screen.queryByTestId("backlog-trend-table")).not.toBeInTheDocument();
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

    // And it is set in monospace where the scope is named, so a raw id
    // never reads as a human name.
    chooseScope("reportingTeam", "team-unnamed");
    expect(screen.getByTestId("backlog-scope-raw")).toHaveTextContent(
      "team-unnamed",
    );
  });
});
