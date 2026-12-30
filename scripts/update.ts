// Reads the public repositories of the organization and writes src/activity.json.
// It uses the GitHub CLI, so it needs no token of its own.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import type { Activity, Project } from "../src/activity";

const ORG = "loruorg";
const HOME = "https://loru.org";
const WEEK = 7 * 24 * 60 * 60 * 1000;
const MAX_WEEKS = 53;

interface Page<T> {
  nodes: T[];
  pageInfo: { hasNextPage: boolean; endCursor: string | null };
}

interface Repo {
  name: string;
  description: string | null;
  homepageUrl: string | null;
  url: string;
  stargazerCount: number;
  latestRelease: { tagName: string } | null;
  defaultBranchRef: { target: { history: { totalCount: number } } } | null;
}

function query<T>(text: string, variables: Record<string, string | null> = {}): T {
  const fields = Object.entries(variables).flatMap(([key, value]) => (value === null ? [] : ["-f", `${key}=${value}`]));
  const answer = execFileSync("gh", ["api", "graphql", "-f", `query=${text}`, ...fields], { encoding: "utf8", maxBuffer: 1 << 26 });
  return (JSON.parse(answer) as { data: T }).data;
}

function all<T>(read: (after: string | null) => Page<T>): T[] {
  const items: T[] = [];
  let after: string | null = null;
  do {
    const page: Page<T> = read(after);
    items.push(...page.nodes);
    after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (after !== null);
  return items;
}

const PAGE = "pageInfo { hasNextPage endCursor }";

const repos = all(
  (after) =>
    query<{ organization: { repositories: Page<Repo> } }>(
      `query($org: String!, $after: String) { organization(login: $org) {
        repositories(first: 50, after: $after, privacy: PUBLIC, isFork: false, isArchived: false, orderBy: { field: CREATED_AT, direction: ASC }) {
          ${PAGE} nodes { name description homepageUrl url stargazerCount latestRelease { tagName }
            defaultBranchRef { target { ... on Commit { history { totalCount } } } } } } } }`,
      { org: ORG, after },
    ).organization.repositories,
);

const now = Date.now();
const since = new Date(now - MAX_WEEKS * WEEK).toISOString();

const commitTimes = (repo: string): number[] =>
  all(
    (after) =>
      query<{ repository: { defaultBranchRef: { target: { history: Page<{ committedDate: string }> } } } }>(
        `query($org: String!, $repo: String!, $since: GitTimestamp!, $after: String) { repository(owner: $org, name: $repo) {
          defaultBranchRef { target { ... on Commit { history(first: 100, since: $since, after: $after) { ${PAGE} nodes { committedDate } } } } } } }`,
        { org: ORG, repo, since, after },
      ).repository.defaultBranchRef.target.history,
  ).map((commit) => Date.parse(commit.committedDate));

/** For each repository, the days when its star count changed. GitHub tells the workflow the count, but not the dates. */
const starsFile = new URL("../src/stars.json", import.meta.url);
const starLog = JSON.parse(readFileSync(starsFile, "utf8")) as Record<string, Record<string, number>>;

function starCounts(repo: string, count: number): [time: number, count: number][] {
  const days = (starLog[repo] ??= {});
  if ((Object.values(days).at(-1) ?? 0) !== count) days[new Date(now).toISOString().slice(0, 10)] = count;
  return Object.entries(days).map(([date, total]) => [Date.parse(date), total]);
}

// A project is a repository with a site of its own. Taps, buckets and this repository point to loru.org.
const sources = repos.flatMap((repo) => {
  const site = repo.homepageUrl?.replace(/\/$/, "");
  if (!site || site === HOME || !repo.defaultBranchRef) return [];
  return [{ repo, site, branch: repo.defaultBranchRef, commits: commitTimes(repo.name), stars: starCounts(repo.name, repo.stargazerCount) }];
});
if (sources.length === 0) throw new Error(`No repository of ${ORG} has a homepage. Set the homepage of each project on GitHub.`);

const first = sources.reduce((time, { commits }) => commits.reduce((a, b) => Math.min(a, b), time), now);
const count = Math.min(MAX_WEEKS, Math.max(2, Math.ceil((now - first) / WEEK)));
const ends = Array.from({ length: count }, (_, week) => now - (count - 1 - week) * WEEK);

const activity: Activity = {
  weeks: ends.map((end) => new Date(end).toISOString().slice(0, 10)),
  projects: sources.map(
    ({ repo, site, branch, commits, stars }): Project => ({
      name: repo.name,
      description: repo.description ?? "",
      site,
      source: repo.url,
      release: repo.latestRelease?.tagName ?? null,
      total: { commits: branch.target.history.totalCount, stars: repo.stargazerCount },
      weekly: {
        commits: ends.map((end) => commits.filter((time) => time > end - WEEK && time <= end).length),
        stars: ends.map((end) => stars.findLast(([time]) => time <= end)?.[1] ?? 0),
      },
    }),
  ),
};

writeFileSync(new URL("../src/activity.json", import.meta.url), `${JSON.stringify(activity, null, 1)}\n`);
writeFileSync(starsFile, `${JSON.stringify(starLog, null, 1)}\n`);
console.log(`${sources.length} projects, ${count} weeks`);
