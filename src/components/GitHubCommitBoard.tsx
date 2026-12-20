import React, { useEffect, useState } from "react";
import { GithubLogo, ArrowUpRight, GitCommit } from "@phosphor-icons/react";
import "../styles/GitHubCommitBoard.scss";

const USERNAME = "karan26796";

/**
 * Everything comes from GitHub's contribution calendar, the one on the profile
 * page, read through /api/github-contributions (GitHub's page has no CORS, so
 * the browser can't fetch it directly).
 *
 * The public REST API was used before, but it only sees commits in public
 * repositories. Most of the work is in private ones, which the calendar counts
 * (as numbers only) and the API never will.
 */
const CONTRIBUTIONS_ENDPOINT = "/api/github-contributions";

/** Months the totals cover. */
const MAX_MONTHS = 6;

/** Days in the compact grid, which has a footer column's width to fit. */
const COMPACT_GRID_DAYS = 16;

/** The whole result, cached so repeat visits don't spend the search budget. */
const ACTIVITY_CACHE_KEY = "github-contributions-activity";
const ACTIVITY_TTL_MS = 60 * 60 * 1000;

interface MonthContribution {
  /** YYYY-MM */
  key: string;
  label: string;
  /** Undefined where no figure is known — which is not the same as zero. */
  count?: number;
  level: number;
}

/** Days, for the grids and the loader. */
export interface DayContribution {
  date: string;
  count: number;
  level: number;
}

/** How many days back the loader's grid reaches. Five weeks, so it fills a
    seven-column block exactly. */
export const LOADER_DAYS = 35;

/** Weeks in the calendar grid: about six months, matching the totals. */
export const CALENDAR_WEEKS = 26;

export interface Activity {
  months: MonthContribution[];
  days: DayContribution[];
  /** Every day of the last CALENDAR_WEEKS weeks, Sunday first, ending today.
      Drawn as a week-by-day calendar, one column a week. */
  calendar: DayContribution[];
  /** Commits authored across the months on show. */
  totalCommits: number;
  /** Commits authored in the last 30 days. */
  recentCommits: number;
}

interface GitHubCommitBoardProps {
  /** Renders just the contribution cells, without the header or stat banner. */
  compact?: boolean;
}

/* Everything about a month is decided in UTC, because the key is derived from
   an ISO string and that string is UTC. */
const monthKey = (d: Date) => d.toISOString().slice(0, 7);

/** The first instant of a month, in UTC, `offset` months back from `from`. */
const monthStart = (from: Date, offset = 0) =>
  new Date(Date.UTC(from.getUTCFullYear(), from.getUTCMonth() - offset, 1));

const monthLabel = (d: Date, options: Intl.DateTimeFormatOptions) =>
  d.toLocaleDateString(undefined, { ...options, timeZone: "UTC" });

const isoDay = (d: Date) => d.toISOString().slice(0, 10);

/** Shading for a single day, on fixed thresholds — a day's range is small
    enough that absolute numbers mean something. */
function levelForDay(count: number): number {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

/** Shading for a month, scaled to the busiest month on show. */
function levelForCount(count: number, busiest: number): number {
  if (count <= 0) return 0;
  if (busiest <= 0) return 1;
  return Math.max(1, Math.ceil((count / busiest) * 4));
}

/**
 * One fetch per page load, shared by every board on it (the footer, the
 * sidebar and the loader all ask).
 */
let activityPromise: Promise<Activity> | null = null;

/**
 * The last day-grid this browser saw, kept so the loader has something true to
 * draw the moment it mounts, before the request returns.
 */
const DAYS_CACHE_KEY = "github-activity-days";

export function readCachedDays(): DayContribution[] | null {
  try {
    const raw = localStorage.getItem(DAYS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as DayContribution[]) : null;
  } catch {
    return null;
  }
}

function cacheDays(days: DayContribution[]) {
  try {
    localStorage.setItem(DAYS_CACHE_KEY, JSON.stringify(days));
  } catch {
    /* Storage blocked or full — the loader falls back to an empty grid. */
  }
}

function readCachedActivity(): Activity | null {
  try {
    const raw = localStorage.getItem(ACTIVITY_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; activity: Activity };
    if (Date.now() - parsed.at > ACTIVITY_TTL_MS) return null;
    // A cache from before the calendar existed has nothing to draw it from.
    if (!Array.isArray(parsed.activity.calendar)) return null;
    // Only trust a cache written today, so the day grid never lags a day.
    if (parsed.activity.days[parsed.activity.days.length - 1]?.date !== isoDay(new Date())) return null;
    return parsed.activity;
  } catch {
    return null;
  }
}

function cacheActivity(activity: Activity) {
  try {
    localStorage.setItem(ACTIVITY_CACHE_KEY, JSON.stringify({ at: Date.now(), activity }));
  } catch {
    /* Nothing to do — fetched again next visit. */
  }
}

/** The shared fetch, so the loader and the boards make one request between
    them rather than one each. */
export function getActivity(): Promise<Activity> {
  if (!activityPromise) {
    activityPromise = loadActivity().catch((err) => {
      // Cleared so a later caller can try again rather than inheriting this
      // failure for the rest of the visit.
      activityPromise = null;
      throw err;
    });
  }
  return activityPromise;
}

async function loadActivity(): Promise<Activity> {
  const cached = readCachedActivity();
  if (cached) return cached;

  const response = await fetch(CONTRIBUTIONS_ENDPOINT);
  if (!response.ok) throw new Error(`GitHub contributions failed (${response.status})`);
  const body = (await response.json()) as { days?: { date: string; count: number }[] };
  if (!Array.isArray(body.days)) throw new Error("GitHub contributions came back malformed");

  const now = new Date();
  const dayCounts = new Map<string, number>();
  const monthCounts = new Map<string, number>();
  const recentCutoff = isoDay(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  let recentCommits = 0;

  body.days.forEach(({ date, count }) => {
    if (typeof date !== "string" || !count) return;
    dayCounts.set(date, count);
    const month = date.slice(0, 7);
    monthCounts.set(month, (monthCounts.get(month) || 0) + count);
    if (date > recentCutoff) recentCommits += count;
  });

  const monthKeys = Array.from({ length: MAX_MONTHS }, (_, i) =>
    monthKey(monthStart(now, MAX_MONTHS - 1 - i))
  );
  const busiest = monthKeys.reduce((max, k) => Math.max(max, monthCounts.get(k) ?? 0), 0);
  const months: MonthContribution[] = monthKeys.map((key) => {
    const count = monthCounts.get(key) ?? 0;
    return {
      key,
      label: monthLabel(new Date(key + "-01T00:00:00Z"), { month: "short" }),
      count,
      level: levelForCount(count, busiest),
    };
  });

  /* Always the full LOADER_DAYS, so the loader's grid never changes size. */
  const days: DayContribution[] = [];
  for (let i = LOADER_DAYS - 1; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const key = isoDay(d);
    const count = dayCounts.get(key) || 0;
    days.push({ date: key, count, level: levelForDay(count) });
  }

  /* The calendar starts on the Sunday CALENDAR_WEEKS - 1 weeks before this
     week's, so every column is a whole week and the last ends today. */
  const calendar: DayContribution[] = [];
  const start = new Date();
  start.setUTCDate(start.getUTCDate() - start.getUTCDay() - (CALENDAR_WEEKS - 1) * 7);
  const today = isoDay(new Date());
  for (const d = new Date(start); isoDay(d) <= today; d.setUTCDate(d.getUTCDate() + 1)) {
    const key = isoDay(d);
    const count = dayCounts.get(key) || 0;
    calendar.push({ date: key, count, level: levelForDay(count) });
  }

  const activity: Activity = {
    months,
    days,
    calendar,
    totalCommits: months.reduce((sum, m) => sum + (m.count ?? 0), 0),
    recentCommits,
  };

  cacheDays(days);
  cacheActivity(activity);
  return activity;
}

/**
 * The activity, for anything that wants to show a figure from it.
 *
 * Every caller awaits the one cached promise, so the footer's total and the
 * board's grid cost a single set of requests between them however many
 * components ask.
 */
export function useGitHubActivity() {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [failed, setFailed] = useState<boolean>(false);

  useEffect(() => {
    let alive = true;

    getActivity()
      .then((result) => {
        if (alive) setActivity(result);
      })
      .catch((err) => {
        console.error("Error fetching GitHub activity:", err);
        if (alive) setFailed(true);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  return { activity, loading, failed };
}

/**
 * The last six months as GitHub draws them: a column a week, a square a day,
 * Sunday at the top. Placeholder squares hold the grid's shape while the data
 * is on its way, so nothing moves when it lands.
 */
export const ContributionCalendar: React.FC = () => {
  const { activity, failed } = useGitHubActivity();
  const days: (DayContribution | null)[] =
    activity?.calendar ?? Array.from({ length: CALENDAR_WEEKS * 7 }, () => null);

  return (
    <div
      className="contribution-calendar"
      role="img"
      aria-label={
        activity
          ? `${activity.totalCommits} GitHub contributions in the last ${MAX_MONTHS} months`
          : "GitHub contributions, loading"
      }
    >
      {days.map((day, i) => (
        <span
          key={day?.date ?? i}
          className={`contribution-calendar__day level-${!day || failed ? 0 : day.level}`}
          title={
            day && !failed
              ? `${day.count} contribution${day.count === 1 ? "" : "s"}, ${new Date(
                  day.date + "T00:00:00Z"
                ).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" })}`
              : undefined
          }
        />
      ))}
    </div>
  );
};

/**
 * The calendar with one line saying what it means: the work gets built, not
 * just designed. The whole grid links to the GitHub profile.
 */
export const BuildProof: React.FC = () => {
  const { activity, failed } = useGitHubActivity();
  return (
    <div className="build-proof">
      <p className="build-proof__line">
        I design and build.{" "}
        {activity && !failed
          ? `${activity.totalCommits} contributions in ${MAX_MONTHS} months.`
          : `${MAX_MONTHS} months of it on GitHub.`}
      </p>
      <a
        className="build-proof__calendar"
        href={`https://github.com/${USERNAME}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub profile"
      >
        <ContributionCalendar />
      </a>
    </div>
  );
};

const GitHubCommitBoard: React.FC<GitHubCommitBoardProps> = ({ compact = false }) => {
  const { activity, loading, failed } = useGitHubActivity();

  /* A square a day, as before. The monthly figures are still fetched — the
     footer's total is built from them — but the grid itself is back to the
     day-by-day view. */
  const days = activity?.days ?? [];
  const visibleDays = compact ? days.slice(-COMPACT_GRID_DAYS) : days;

  const renderGrid = () => (
    <div className="contribution-grid">
      {visibleDays.map((day) => (
        <div className="grid-square-wrap" key={day.date}>
          <div className={`grid-square level-${failed ? 0 : day.level}`} />
          <div className="grid-tooltip">
            {failed ? "Unavailable" : `${day.count} contribution${day.count === 1 ? "" : "s"}`}
            <span className="grid-tooltip-date">
              {new Date(day.date + "T00:00:00Z").toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                timeZone: "UTC",
              })}
            </span>
          </div>
        </div>
      ))}
    </div>
  );

  if (compact) {
    return (
      <div className="github-commit-board github-commit-board--compact">
        {renderGrid()}
      </div>
    );
  }

  return (
    <div className="github-commit-board">
      <div className="board-header">
        <div className="board-title-group">
          <GithubLogo size={22} weight="bold" />
          <div className="board-titles">
            <h4>GitHub Activity</h4>
            {/* "Contributions", as GitHub's calendar counts them: commits,
                pull requests, issues and reviews, private repos included. */}
            <span className="handle">
              {loading
                ? "…"
                : failed
                  ? "Unavailable"
                  : `${activity?.totalCommits ?? 0} contributions in ${MAX_MONTHS} months`}
            </span>
          </div>
        </div>
        <a
          href={`https://github.com/${USERNAME}`}
          target="_blank"
          rel="noopener noreferrer"
          className="external-link"
          title="View GitHub Profile"
        >
          <ArrowUpRight size={18} />
        </a>
      </div>

      <div className="monthly-stat-banner">
        <div className="stat-content">
          <GitCommit size={18} weight="bold" className="stat-icon" />
          <span className="stat-number">
            {loading ? "..." : failed ? "—" : activity?.recentCommits}
          </span>
          {/* "the last month" beside a row of named months read as one of
              them; this says which 30 days it means. */}
          <span className="stat-text">contributions in the last 30 days</span>
        </div>
      </div>

      <div className="contribution-grid-wrapper">
        <div className="grid-header-label">Last {LOADER_DAYS} days</div>
        {renderGrid()}
      </div>
    </div>
  );
};

export default GitHubCommitBoard;
