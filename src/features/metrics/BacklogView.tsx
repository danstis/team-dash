/**
 * BSOD-325 (T083) — `BacklogView`, the P1 "backlog size & direction"
 * view (US5).
 *
 * Spec / contract references
 * --------------------------
 * - FR-063 (spec.md): the current count of incomplete tasks and the
 *   current total estimated effort of incomplete tasks, deduplicated
 *   across projects, as a point-in-time state.
 * - FR-064 (spec.md): whether the incomplete count and the incomplete
 *   effort are growing, shrinking or stable over time, reconstructed
 *   from the in-scope tasks' own creation / completion dates — so the
 *   history is available from the FIRST successful refresh, with no
 *   snapshot cache and no days of accumulated refreshes.
 * - FR-065 (spec.md): workspace, reporting-team, Asana-team, project,
 *   portfolio and assignee views of the backlog, with the reporting
 *   team's view always using the CURRENT team mapping (FR-046).
 * - FR-066 (spec.md): the unestimated incomplete count is shown
 *   SEPARATELY from the estimated effort, so a missing estimate can
 *   never make the backlog look smaller than it is, and the historical
 *   effort's retroactive-estimate limitation is disclosed.
 * - FR-067 (spec.md): every backlog figure, historical points included,
 *   is drillable to its exact contributing incomplete-task list.
 * - FR-061 (spec.md): the item-count view and the estimated-effort view
 *   are two separate views, never one blended number.
 * - FR-088 (spec.md): the chart carries a programmatic label and is
 *   paired with a tabular alternative, and every drill-down is
 *   reachable from the keyboard.
 * - Constitution Principle II (reporting correctness): the figures are
 *   the metric's own, the population behind them is disclosed, and the
 *   scope in force is named.
 *
 * What this module owns
 * ---------------------
 * The backlog section: the scope in force, the current state's three
 * figures (count, effort, unestimated count), the reconstructed trend
 * over the reporting period, and the drill-down each figure opens.
 *
 * What this module deliberately does NOT own
 * ------------------------------------------
 * - The metric. `calculateBacklogCurrent` and `calculateBacklogDirection`
 *   (T082 / BSOD-322) own the reconstruction predicate, the figures
 *   and the drill-down sets. This view renders their output and never
 *   counts a task of its own.
 * - The drill-down surface. `BacklogDrillDown` (T087 / BSOD-324) renders
 *   the contributing list and the task detail; this view emits the
 *   figure the user drilled into, together with the metric results it
 *   came from.
 * - The reporting period. The caller owns the window the trend
 *   reconstructs; the metric is asked for that range.
 * - Any I/O. The view renders the tasks it is handed; the caller owns
 *   the cache read.
 *
 * The scope
 * ---------
 * FR-065 asks for six views of the same backlog. The scope control
 * offers them as one list of (dimension, value) choices, and each
 * choice narrows the population the metric measures:
 *
 * - workspace — no narrowing.
 * - project / assignee — the shared domain predicates (`matchesProject`,
 *   `matchesAssignee`), so the rule lives in ONE place.
 * - Asana team / portfolio — the projects of that Asana team or
 *   portfolio, narrowed with the same `matchesProject` predicate.
 * - reporting team — the METRIC's own reporting-team scope
 *   (`reportingTeamIds` + the current team mapping), because the
 *   attribution rule belongs to the metric, not to this view.
 *
 * The report's own filters (the dashboard's filter bar) apply on top of
 * the scope, so the two narrowings compose rather than overwrite each
 * other.
 *
 * Reuse
 * -----
 * The count↔effort switch is the shared `CountEffortToggle` (T080),
 * which the chart controls row names as the control the backlog view
 * reuses; the drill-down is the shared `BacklogDrillDown` (T087).
 *
 * Boundary
 * --------
 * `src/features/metrics/**` is the plan-documented home for the
 * metrics React UI. This module imports the domain's metric and
 * filter contracts, the cached lookup rows it names the scope by, and
 * the shared controls. It performs no I/O and makes no network call.
 */
import {
  useEffect,
  useId,
  useMemo,
  useState,
  type CSSProperties,
  type ReactElement,
} from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipValueType,
} from "recharts";

import type { AsanaTeam, Portfolio, Project, User } from "../../data/db/schema";
import {
  matchesAssignee,
  matchesProject,
  type FilterableTask,
  type TaskPredicate,
} from "../../domain/filtering/filters";
import {
  BACKLOG_RETROACTIVE_ESTIMATE_DISCLOSURE,
  calculateBacklogCurrent,
  calculateBacklogDirection,
  type BacklogCurrentValue,
  type BacklogPointSeries,
  type BacklogTrend,
} from "../../domain/metrics/backlog";
import type {
  FilterCriteria,
  ISODate,
  MetricContext,
  MetricResult,
  TeamMappingOverride,
} from "../../domain/types";
import { formatDate, formatDuration } from "../../shared/format";
import type { BacklogDrillDownFigure } from "./BacklogDrillDown";
import { CountEffortToggle, type ChartView } from "./ChartControls";

/* -------------------------------------------------------------------------- */
/* Types                                                                       */
/* -------------------------------------------------------------------------- */

/**
 * The dimension the backlog is scoped by (FR-065): the workspace, a
 * reporting team, an Asana team, a project, a portfolio or a team
 * member.
 */
export type BacklogScopeDimension =
  | "workspace"
  | "reportingTeam"
  | "asanaTeam"
  | "project"
  | "portfolio"
  | "assignee";

/**
 * The scope the backlog is measured over: a dimension and the value
 * chosen in it. The workspace view carries no value.
 */
export interface BacklogScope {
  /** The dimension the backlog is scoped by. */
  readonly dimension: BacklogScopeDimension;
  /** The chosen value's `gid`; `null` for the workspace view. */
  readonly gid: string | null;
}

/**
 * One choice the scope control offers: a dimension, the value chosen
 * in it, and the words shown for it.
 */
export interface BacklogScopeOption {
  /** The dimension the choice scopes by. */
  readonly dimension: BacklogScopeDimension;
  /** The value's `gid`; `null` for the workspace view. */
  readonly gid: string | null;
  /** The words shown for the choice. */
  readonly label: string;
  /**
   * Whether the label is a raw identifier. The summary sets a raw
   * label in monospace (DESIGN.md › The Raw Means Raw Rule).
   */
  readonly raw: boolean;
}

/**
 * The drill-down a backlog figure opens (FR-067): the figure the user
 * drilled into, together with the metric results it came from — so the
 * drill-down shows the very list behind the very figure.
 */
export interface BacklogDrillDownSelection {
  /** The figure the user drilled into. */
  readonly figure: BacklogDrillDownFigure;
  /** The current backlog state the figure belongs to. */
  readonly current: MetricResult<BacklogCurrentValue>;
  /** The reconstructed series the historical figures belong to. */
  readonly series: MetricResult<BacklogPointSeries>;
}

/**
 * The props `<BacklogView />` consumes. Every field is `readonly` and
 * consumed via `Readonly<Props>` per the project-wide convention.
 */
export interface BacklogViewProps {
  /**
   * The in-scope task rows the metric reads, already reduced to the
   * fields it needs.
   */
  readonly metricTasks: readonly FilterableTask[];
  /**
   * The workspace's projects — the project scope's choices, and the
   * project → Asana-team and project → portfolio maps the other scopes
   * narrow by.
   */
  readonly projects: readonly Project[];
  /** The workspace's people — the assignee scope's choices. */
  readonly users: readonly User[];
  /** The workspace's portfolios — the portfolio scope's choices. */
  readonly portfolios: readonly Portfolio[];
  /** The workspace's Asana teams — the Asana-team scope's choices. */
  readonly teams: readonly AsanaTeam[];
  /**
   * The report's own filters (FR-047/FR-048). They apply on top of the
   * scope: the two narrowings compose.
   */
  readonly criteria: FilterCriteria;
  /**
   * The period the trend reconstructs, inclusive of both ends. The
   * current state is NOT scoped by it (FR-063: it is a point-in-time
   * state, not an activity-in-range count).
   */
  readonly range: { readonly start: ISODate; readonly end: ISODate };
  /**
   * The metric's context: the injected clock, the timezone basis and
   * the CURRENT project → reporting-team mapping (FR-046).
   */
  readonly context: MetricContext;
  /**
   * Called when the user drills into a backlog figure (FR-067). It
   * carries the metric results, so the drill-down shows the figure's
   * own task list.
   */
  readonly onDrillDown: (selection: BacklogDrillDownSelection) => void;
  /**
   * Called with the scope in force, whenever it changes.
   *
   * A drill-down shows the scope that was in force when it was opened,
   * so the caller needs to hear about the scope to retire that
   * drill-down rather than leave it showing another scope's figures
   * (Constitution Principle VII, DESIGN.md › The State Is One Source
   * Rule).
   */
  readonly onScopeChange?: (scope: BacklogScope) => void;
}

/**
 * One row of the trend: the reconstructed date, the axis label and the
 * figure of the view in force.
 */
interface TrendRow {
  /** The reconstructed calendar date. */
  readonly date: ISODate;
  /** The compact label the axis shows. */
  readonly label: string;
  /** The figure of the view in force. */
  readonly value: number;
}

/* -------------------------------------------------------------------------- */
/* Constants                                                                   */
/* -------------------------------------------------------------------------- */

/** The heading of the section. */
const HEADING = "Backlog";

/** The label of the scope control. */
const SCOPE_LABEL = "Scope";

/** The choice that scopes the backlog by nothing — the workspace. */
const WORKSPACE_LABEL = "Whole workspace";

/** The label of the item-count figure of the current state. */
const COUNT_LABEL = "Incomplete tasks";

/** The label of the estimated-effort figure of the current state. */
const EFFORT_LABEL = "Incomplete estimated effort";

/** The heading of the trend. */
const TREND_HEADING = "Backlog over the period";

/**
 * The legend of the trend's count↔effort switch. It names the trend
 * rather than repeating the filter bar's "Show", so the two radio
 * groups on the page are told apart by their legends (FR-088).
 */
const TREND_LEGEND = "Backlog trend";

/**
 * What the view says when the scope in force holds no incomplete task
 * at all — today or at any point of the period. A flat zero line and a
 * table of empty drill-downs would say less than this does.
 */
const EMPTY_SCOPE_MESSAGE =
  "There are no incomplete tasks in this scope, so there is no backlog trend to show.";

/** The height of the chart surface, in pixels. */
const CHART_HEIGHT = 320;

/**
 * The size the chart is drawn at before the browser has measured the
 * container — the same fallback the US4 chart uses.
 */
const INITIAL_DIMENSION = { width: 720, height: 320 };

/** The margin around the plot area. */
const CHART_MARGIN = { top: 8, right: 8, bottom: 8, left: 8 };

/** The width of the value axis, in pixels. */
const VALUE_AXIS_WIDTH = 56;

/** The compact date the axis shows. */
const AXIS_DATE_FORMAT = new Intl.DateTimeFormat("en-AU", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

/** The scope the view starts on: the whole workspace. */
const WORKSPACE_SCOPE: BacklogScope = { dimension: "workspace", gid: null };

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */
/* -------------------------------------------------------------------------- */

/**
 * The scope choice's control value: the dimension and the value's gid,
 * so one control carries every dimension.
 */
function scopeValue(scope: BacklogScope): string {
  return `${scope.dimension}:${scope.gid ?? ""}`;
}

/**
 * The scope a control value names. A value the control does not offer
 * names no scope, so the scope in force is left untouched.
 */
function scopeFromValue(value: string): BacklogScope | null {
  const separator = value.indexOf(":");
  if (separator < 0) {
    return null;
  }
  const dimension = value.slice(0, separator);
  const gid = value.slice(separator + 1);
  const known: readonly BacklogScopeDimension[] = [
    "workspace",
    "reportingTeam",
    "asanaTeam",
    "project",
    "portfolio",
    "assignee",
  ];
  if (!known.includes(dimension as BacklogScopeDimension)) {
    return null;
  }
  return {
    dimension: dimension as BacklogScopeDimension,
    gid: gid === "" ? null : gid,
  };
}

/**
 * The scope choices the control offers (FR-065): the workspace, then
 * one choice per reporting team, Asana team, project, portfolio and
 * team member.
 *
 * The reporting teams are the ones the CURRENT mapping names — the
 * metric's own scope — so a team that only exists as a local override
 * is offered too. A team with no name is shown as its raw gid, and the
 * summary sets that raw gid in monospace (The Raw Means Raw Rule).
 */
function scopeOptions(
  projects: readonly Project[],
  users: readonly User[],
  portfolios: readonly Portfolio[],
  teams: readonly AsanaTeam[],
  teamMapping: readonly TeamMappingOverride[],
): readonly BacklogScopeOption[] {
  const teamNames = new Map(teams.map((team) => [team.gid, team.name]));
  const reportingTeamGids = [
    ...new Set(teamMapping.map((mapping) => mapping.reportingTeamGid)),
  ];

  return [
    {
      dimension: "workspace",
      gid: null,
      label: WORKSPACE_LABEL,
      raw: false,
    },
    ...reportingTeamGids.map((gid) => {
      const name = teamNames.get(gid);
      return {
        dimension: "reportingTeam" as const,
        gid,
        label: name === undefined ? gid : `Reporting team: ${name}`,
        raw: name === undefined,
      };
    }),
    ...teams.map((team) => ({
      dimension: "asanaTeam" as const,
      gid: team.gid,
      label: `Asana team: ${team.name}`,
      raw: false,
    })),
    ...projects.map((project) => ({
      dimension: "project" as const,
      gid: project.gid,
      label: `Project: ${project.name}`,
      raw: false,
    })),
    ...portfolios.map((portfolio) => ({
      dimension: "portfolio" as const,
      gid: portfolio.gid,
      label: `Portfolio: ${portfolio.name}`,
      raw: false,
    })),
    ...users.map((user) => ({
      dimension: "assignee" as const,
      gid: user.gid,
      label: `Team member: ${user.name}`,
      raw: false,
    })),
  ];
}

/**
 * The predicate that narrows the population to a set of projects.
 *
 * An EMPTY project list means the scope covers no project at all — not
 * "no project filter". `matchesProject([])` is the "no project filter"
 * case and would widen the scope back to the whole workspace, so a
 * scope that resolves to no project matches nothing instead
 * (FR-065, Constitution Principle II: the figures must be the ones the
 * scope in force describes).
 */
function matchProjects(projectGids: readonly string[]): TaskPredicate {
  if (projectGids.length === 0) {
    return () => false;
  }
  return matchesProject([...projectGids]);
}

/**
 * The gids of the projects a portfolio covers — the union of the two
 * sides of the portfolio↔project edge.
 *
 * The cache keeps the edge on `Portfolio.projectGids`, because that is
 * the row the refresh writes the membership into; a project row names
 * its portfolios in `portfolioGids`, which the ingested project rows
 * leave empty. Reading only one side would resolve a real portfolio to
 * no projects at all, so both sides are read and unioned.
 */
function portfolioProjectGids(
  portfolioGid: string,
  projects: readonly Project[],
  portfolios: readonly Portfolio[],
): readonly string[] {
  const own = portfolios.find(
    (portfolio) => portfolio.gid === portfolioGid,
  )?.projectGids;
  const named = projects
    .filter((project) => project.portfolioGids.includes(portfolioGid))
    .map((project) => project.gid);
  return [...new Set([...(own ?? []), ...named])];
}

/**
 * The population the scope narrows the metric's tasks to.
 *
 * The project and assignee scopes use the shared domain predicates, so
 * the rule lives in one place; the Asana-team and portfolio scopes
 * narrow by the PROJECTS those dimensions cover, with the same
 * predicate. The reporting-team scope narrows nothing here — the
 * metric resolves that attribution itself, from the current team
 * mapping (FR-046).
 */
function scopePredicate(
  scope: BacklogScope,
  projects: readonly Project[],
  portfolios: readonly Portfolio[],
  criteria: FilterCriteria,
): TaskPredicate | null {
  if (scope.gid === null) {
    return null;
  }
  switch (scope.dimension) {
    case "workspace":
      return null;
    case "reportingTeam": {
      // The scope and the report's own reporting-team filter COMPOSE: the
      // scope names one team, the filter may name several. A filter that
      // names only OTHER teams leaves nothing in scope — and it must NOT
      // fall back to "no filter", which would show the whole workspace's
      // backlog under a narrowed label (FR-065, Constitution Principle
      // II).
      const selected = criteria.reportingTeamIds;
      const disjoint =
        selected !== null &&
        selected !== undefined &&
        selected.length > 0 &&
        !selected.includes(scope.gid);
      return disjoint ? () => false : null;
    }
    case "project":
      return matchesProject([scope.gid]);
    case "assignee":
      return matchesAssignee([scope.gid]);
    case "asanaTeam":
      return matchProjects(
        projects
          .filter((project) => project.asanaTeamGid === scope.gid)
          .map((project) => project.gid),
      );
    case "portfolio":
      return matchProjects(
        portfolioProjectGids(scope.gid, projects, portfolios),
      );
  }
}

/**
 * The criteria the scope adds to the report's own filters.
 *
 * The reporting-team scope is the metric's own scope: it is passed as
 * `reportingTeamIds`, which the metric resolves against the current
 * team mapping for every point — historical points included (FR-046).
 *
 * The scope and the report's own reporting-team filter COMPOSE rather
 * than overwrite each other: the scope names the team, the filter
 * narrows it, and the team in force is the one both admit.
 */
function scopeCriteria(
  scope: BacklogScope,
  criteria: FilterCriteria,
): FilterCriteria {
  if (scope.dimension !== "reportingTeam" || scope.gid === null) {
    return criteria;
  }
  const selected = criteria.reportingTeamIds;
  const reportingTeamIds =
    selected === null || selected === undefined || selected.length === 0
      ? [scope.gid]
      : selected.filter((gid) => gid === scope.gid);
  return { ...criteria, reportingTeamIds };
}

/**
 * The figure of one point in the view in force.
 */
function figureOf(
  point: BacklogPointSeries["points"][number],
  view: ChartView,
): number {
  return view === "count"
    ? point.incompleteCount
    : point.incompleteEffortMinutes;
}

/**
 * The figure as the reader sees it: a count, or a duration.
 */
function formatFigure(view: ChartView, value: number): string {
  return view === "count" ? String(value) : formatDuration(value);
}

/**
 * The name of the figure the view shows, in the reader's words.
 */
function figureName(view: ChartView): string {
  return view === "count" ? COUNT_LABEL : EFFORT_LABEL;
}

/**
 * The wording of one trend: which way the figure travelled over the
 * period, and from what to what. The count and the effort are reported
 * separately — a backlog can grow in items while its effort stays flat
 * (FR-064, FR-061).
 */
function trendSentence(
  name: string,
  trend: BacklogTrend,
  first: number,
  last: number,
  format: (value: number) => string,
): string {
  if (trend === "up") {
    return `The ${name} grew from ${format(first)} to ${format(last)} over the period.`;
  }
  if (trend === "down") {
    return `The ${name} shrank from ${format(first)} to ${format(last)} over the period.`;
  }
  return `The ${name} was ${format(first)} at the start of the period and ${format(last)} at the end.`;
}

/**
 * The wording of the disclosure of the tasks left out of the effort
 * total (FR-066). The count is shown separately, so a missing
 * estimate can never make the backlog look smaller than it is.
 */
function unestimatedSentence(unestimated: number, incomplete: number): string {
  if (incomplete === 0) {
    return "There are no incomplete tasks.";
  }
  if (unestimated === 0) {
    return incomplete === 1
      ? "The 1 incomplete task carries an estimate."
      : `Every one of the ${incomplete} incomplete tasks carries an estimate.`;
  }
  const noun = incomplete === 1 ? "task" : "tasks";
  const verb = unestimated === 1 ? "carries" : "carry";
  const auxiliary = unestimated === 1 ? "is" : "are";
  return `${unestimated} of the ${incomplete} incomplete ${noun} ${verb} no estimate and ${auxiliary} left out of the effort figure.`;
}

/**
 * The wording of the drill-down action of one figure: it names the
 * figure it belongs to, so the reader never has to guess which number
 * the list belongs to.
 */
function drillDownLabel(view: ChartView, value: number): string {
  if (view === "count") {
    return `Show the ${value} incomplete ${value === 1 ? "task" : "tasks"}`;
  }
  return `Show the tasks behind the ${formatDuration(value)} of incomplete effort`;
}

/**
 * The tooltip's value, which Recharts hands over as a number, a string
 * or an array of them.
 */
function toNumber(value: TooltipValueType | undefined): number {
  if (typeof value === "number") {
    return value;
  }
  if (typeof value === "string") {
    return Number(value);
  }
  return Array.isArray(value) ? Number(value[0]) : 0;
}

/**
 * The props the trend's plotted point is drawn with.
 */
interface TrendPointProps {
  /** The horizontal position of the point, in pixels. */
  readonly cx?: number;
  /** The vertical position of the point, in pixels. */
  readonly cy?: number;
  /** The row the point stands for. */
  readonly payload?: TrendRow;
  /** The test id the point carries. */
  readonly testId?: string;
  /** The inline style the point is drawn with. */
  readonly style?: CSSProperties;
  /** Called when the point is clicked. */
  readonly onSelect?: (row: TrendRow) => void;
}

/**
 * One plotted point of the trend. It is clickable — the point opens the
 * drill-down of the day it stands for (FR-067) — and the table below
 * the chart is the same drill-down without a pointer (FR-088).
 */
function TrendPoint({
  cx,
  cy,
  payload,
  testId,
  style,
  onSelect,
}: Readonly<TrendPointProps>): ReactElement | null {
  if (cx === undefined || cy === undefined) {
    return null;
  }
  return (
    <circle
      className="td-backlog__point td-backlog__point--drillable"
      data-testid={testId}
      data-date={payload?.date}
      cx={cx}
      cy={cy}
      r={4}
      style={style}
      onClick={() => {
        if (payload === undefined || onSelect === undefined) {
          return;
        }
        onSelect(payload);
      }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Component                                                                   */
/* -------------------------------------------------------------------------- */

/**
 * The backlog view: the current state, the reconstructed trend and the
 * scope in force.
 */
export function BacklogView({
  metricTasks,
  projects,
  users,
  portfolios,
  teams,
  criteria,
  range,
  context,
  onDrillDown,
  onScopeChange,
}: Readonly<BacklogViewProps>): ReactElement {
  /** The scope the backlog is measured over (FR-065). */
  const [scope, setScope] = useState<BacklogScope>(WORKSPACE_SCOPE);

  /** The view the trend shows: the item count or the estimated effort. */
  const [view, setView] = useState<ChartView>("count");

  /** The id of the scope control, unique to this instance. */
  const scopeControlId = useId();

  /** The scope choices the control offers. */
  const options = useMemo(
    () => scopeOptions(projects, users, portfolios, teams, context.teamMapping),
    [projects, users, portfolios, teams, context.teamMapping],
  );

  /**
   * The choice the scope in force names. A scope the control no longer
   * offers — a project the last refresh archived, say — falls back to
   * the workspace choice, so the control, the summary and the figures
   * always describe the same scope (FR-065).
   */
  const scopeOption = useMemo(
    () =>
      options.find(
        (option) =>
          option.dimension === scope.dimension && option.gid === scope.gid,
      ) ?? options[0],
    [options, scope],
  );

  /**
   * The scope the figures are measured over: the choice's own scope.
   * Every figure below is computed from it, so a scope the control no
   * longer offers falls back to the workspace in the figures too — not
   * only in the label.
   */
  const effectiveScope = useMemo<BacklogScope>(
    () => ({
      dimension: scopeOption.dimension,
      gid: scopeOption.gid,
    }),
    [scopeOption],
  );

  /**
   * The scope in force, reported to the caller — so it can retire a
   * drill-down that was opened under another scope rather than leave it
   * showing another scope's figures (Constitution Principle VII).
   */
  useEffect(() => {
    onScopeChange?.(effectiveScope);
  }, [effectiveScope, onScopeChange]);

  /** The report's own filters with the scope's criteria added. */
  const scopedCriteria = useMemo(
    () => scopeCriteria(effectiveScope, criteria),
    [effectiveScope, criteria],
  );

  /**
   * The population the scope narrows the metric's tasks to.
   */
  const population = useMemo(() => {
    const predicate = scopePredicate(
      effectiveScope,
      projects,
      portfolios,
      criteria,
    );
    return predicate === null ? metricTasks : metricTasks.filter(predicate);
  }, [effectiveScope, projects, portfolios, criteria, metricTasks]);

  /** The current backlog state (FR-063). */
  const current = useMemo(
    () => calculateBacklogCurrent(population, scopedCriteria, context),
    [population, scopedCriteria, context],
  );

  /** The reconstructed backlog series (FR-064). */
  const series = useMemo(
    () =>
      calculateBacklogDirection(population, scopedCriteria, context, {
        start: range.start,
        end: range.end,
      }),
    [population, scopedCriteria, context, range.start, range.end],
  );

  /**
   * The drill-down a figure opens (FR-067): the figure itself, with the
   * metric results it came from.
   */
  const drillDown = (figure: BacklogDrillDownFigure): void => {
    onDrillDown({ figure, current, series });
  };

  /** The drill-down a plotted point opens. */
  const drillDownPoint = (row: TrendRow): void => {
    drillDown({ kind: "historical", view, date: row.date });
  };

  const points = series.series.points;
  const first = points[0];
  const last = points.at(-1);

  /** The rows the chart draws. */
  const rows: readonly TrendRow[] = points.map((point) => ({
    date: point.date,
    label: AXIS_DATE_FORMAT.format(new Date(`${point.date}T00:00:00.000Z`)),
    value: figureOf(point, view),
  }));

  const scopeName =
    scopeOption.dimension === "workspace"
      ? "the whole workspace"
      : scopeOption.label;

  /**
   * Whether the scope holds an incomplete task at all — today or at any
   * point of the period. A scope with none has no trend to show, so
   * the view says so instead of drawing a flat zero line and a table
   * of empty drill-downs.
   */
  const hasIncomplete =
    current.series.incompleteCount > 0 ||
    points.some((point) => point.incompleteCount > 0);

  const countTrend = trendSentence(
    "incomplete task count",
    series.series.trend,
    first?.incompleteCount ?? 0,
    last?.incompleteCount ?? 0,
    String,
  );
  const effortTrend = trendSentence(
    "incomplete estimated effort",
    series.series.effortTrend,
    first?.incompleteEffortMinutes ?? 0,
    last?.incompleteEffortMinutes ?? 0,
    formatDuration,
  );

  const chartLabel =
    view === "count"
      ? "Line chart of the number of incomplete tasks per day."
      : "Line chart of the estimated effort of the incomplete tasks per day.";

  return (
    <section
      className="td-backlog"
      data-testid="backlog-view"
      aria-label={HEADING}
    >
      <h2 className="td-backlog__heading">{HEADING}</h2>
      <p className="td-backlog__summary" data-testid="backlog-summary">
        Incomplete work for{" "}
        {scopeOption.raw === true ? (
          <code data-testid="backlog-scope-raw">{scopeName}</code>
        ) : (
          scopeName
        )}
        , {formatDate(range.start)} – {formatDate(range.end)}.
      </p>

      <div className="td-backlog__scope">
        <label htmlFor={scopeControlId}>{SCOPE_LABEL}</label>
        <select
          id={scopeControlId}
          className="td-backlog__scope-select"
          data-testid="backlog-scope"
          value={scopeValue(scopeOption)}
          onChange={(event): void => {
            const chosen = scopeFromValue(event.target.value);
            if (chosen === null) {
              return;
            }
            setScope(chosen);
          }}
        >
          {options.map((option) => (
            <option
              key={scopeValue(option)}
              value={scopeValue(option)}
              data-dimension={option.dimension}
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="td-backlog__cards">
        <button
          type="button"
          className="td-backlog__card"
          data-testid="backlog-current-count"
          aria-label={`Show the ${current.series.incompleteCount} incomplete ${
            current.series.incompleteCount === 1 ? "task" : "tasks"
          }`}
          onClick={() => {
            drillDown({ kind: "current", view: "count" });
          }}
        >
          <span className="td-backlog__card-label">{COUNT_LABEL}</span>
          <span
            className="td-backlog__card-value"
            data-testid="backlog-current-count-value"
          >
            {current.series.incompleteCount}
          </span>
        </button>

        <button
          type="button"
          className="td-backlog__card"
          data-testid="backlog-current-effort"
          aria-label={`Show the tasks behind the ${formatDuration(
            current.series.incompleteEffortMinutes,
          )} of incomplete effort`}
          onClick={() => {
            drillDown({ kind: "current", view: "effort" });
          }}
        >
          <span className="td-backlog__card-label">{EFFORT_LABEL}</span>
          <span
            className="td-backlog__card-value"
            data-testid="backlog-current-effort-value"
          >
            {formatDuration(current.series.incompleteEffortMinutes)}
          </span>
        </button>
      </div>

      <p className="td-backlog__unestimated" data-testid="backlog-unestimated">
        {unestimatedSentence(
          current.series.unestimatedIncompleteCount,
          current.series.incompleteCount,
        )}
      </p>

      {hasIncomplete ? (
        <>
          <h3 className="td-backlog__trend-heading">{TREND_HEADING}</h3>

          <CountEffortToggle
            value={view}
            onChange={setView}
            legend={TREND_LEGEND}
            countLabel={COUNT_LABEL}
            effortLabel={EFFORT_LABEL}
          />

          <p
            className="td-backlog__trend-summary"
            data-testid="backlog-trend-summary"
          >
            {countTrend} {effortTrend}
          </p>

          <div className="td-backlog__figure" data-testid="backlog-trend-chart">
            <ResponsiveContainer
              width="100%"
              height={CHART_HEIGHT}
              initialDimension={INITIAL_DIMENSION}
            >
              <AreaChart
                data={rows}
                margin={CHART_MARGIN}
                accessibilityLayer={false}
                role="img"
                aria-label={chartLabel}
              >
                <CartesianGrid className="td-backlog__grid" vertical={false} />
                <XAxis
                  className="td-backlog__axis"
                  dataKey="label"
                  tickLine={false}
                />
                <YAxis
                  className="td-backlog__axis"
                  tickLine={false}
                  width={VALUE_AXIS_WIDTH}
                  allowDecimals={false}
                  tickFormatter={(value: number) => formatFigure(view, value)}
                />
                <Tooltip
                  formatter={(value) => formatFigure(view, toNumber(value))}
                  contentStyle={{
                    backgroundColor: "var(--td-chart-surface)",
                    borderColor: "var(--td-color-border)",
                    color: "var(--td-color-text-primary)",
                  }}
                  itemStyle={{ color: "var(--td-color-text-primary)" }}
                  labelStyle={{ color: "var(--td-color-text-secondary)" }}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  name={figureName(view)}
                  className="td-backlog__area"
                  strokeWidth={2}
                  isAnimationActive={false}
                  dot={
                    <TrendPoint
                      testId="backlog-trend-point"
                      onSelect={drillDownPoint}
                    />
                  }
                  activeDot={
                    <TrendPoint
                      style={{ pointerEvents: "none" }}
                      onSelect={drillDownPoint}
                    />
                  }
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <table
            className="td-backlog__table"
            data-testid="backlog-trend-table"
          >
            <caption>{figureName(view)} per day</caption>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">{figureName(view)}</th>
                <th scope="col">
                  <span className="td-visually-hidden">Drill down</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {points.map((point) => {
                const value = figureOf(point, view);
                return (
                  <tr
                    key={point.date}
                    data-testid="backlog-trend-row"
                    data-date={point.date}
                  >
                    <th scope="row">{formatDate(point.date)}</th>
                    <td data-testid="backlog-trend-value">
                      {formatFigure(view, value)}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="td-backlog__drill-down"
                        data-testid="backlog-trend-drill-down"
                        data-date={point.date}
                        onClick={() => {
                          drillDown({
                            kind: "historical",
                            view,
                            date: point.date,
                          });
                        }}
                      >
                        {drillDownLabel(view, value)}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </>
      ) : (
        <p className="td-backlog__empty" data-testid="backlog-empty">
          {EMPTY_SCOPE_MESSAGE}
        </p>
      )}

      {/* FR-066 — a historical effort figure uses each task's CURRENT
          estimate, applied to the days the task was incomplete, and the
          reader is told so. */}
      <p
        className="td-backlog__disclosure"
        data-testid="backlog-retroactive-disclosure"
      >
        {BACKLOG_RETROACTIVE_ESTIMATE_DISCLOSURE}
      </p>
    </section>
  );
}
