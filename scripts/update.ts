// Reads the public repositories of the organization and writes src/activity.json.
// It uses the GitHub CLI, so it needs no token of its own.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import type { Activity, Project } from "../src/activity";

const ORG = "loruorg";
const HOME = "loru.org";
/** The flower stays readable up to this number of dots. */
const DOTS = 3000;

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

function all<T>(read: (after: string | null) => Page<T>, limit = Infinity): T[] {
  const items: T[] = [];
  let after: string | null = null;
  do {
    const page: Page<T> = read(after);
    items.push(...page.nodes);
    after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (after !== null && items.length < limit);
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

const commitTimes = (repo: string): number[] =>
  all(
    (after) =>
      query<{ repository: { defaultBranchRef: { target: { history: Page<{ committedDate: string }> } } } }>(
        `query($org: String!, $repo: String!, $after: String) { repository(owner: $org, name: $repo) {
          defaultBranchRef { target { ... on Commit { history(first: 100, after: $after) { ${PAGE} nodes { committedDate } } } } } } }`,
        { org: ORG, repo, after },
      ).repository.defaultBranchRef.target.history,
    DOTS,
  ).map((commit) => Date.parse(commit.committedDate));

const sites = repos.flatMap((repo) => {
  if (!repo.homepageUrl || !repo.defaultBranchRef) return [];
  const { host, pathname, origin } = new URL(repo.homepageUrl);
  return host === HOME ? [] : [{ repo, host, origin, main: pathname === "/", commits: repo.defaultBranchRef.target.history.totalCount }];
});

// The website of a project is a domain. A repository that links to a page of that domain is a part of the project.
const projects = sites.filter(({ main }) => main).map((project) => ({ ...project, parts: sites.filter(({ host }) => host === project.host) }));
if (projects.length === 0) throw new Error(`No repository of ${ORG} has a website. Set the website of each project on GitHub.`);

const activity: Activity = {
  projects: projects.map(
    ({ repo, origin, parts }): Project => ({
      name: repo.name,
      description: repo.description ?? "",
      site: origin,
      source: repo.url,
      release: repo.latestRelease?.tagName ?? null,
      commits: parts.reduce((sum, { commits }) => sum + commits, 0),
      stars: parts.reduce((sum, part) => sum + part.repo.stargazerCount, 0),
    }),
  ),
  latest: projects
    .flatMap(({ parts }, project) => parts.flatMap(({ repo }) => commitTimes(repo.name)).map((time) => ({ project, time })))
    .sort((a, b) => b.time - a.time)
    .slice(0, DOTS)
    .map(({ project }) => project),
};

writeFileSync(new URL("../src/activity.json", import.meta.url), `${JSON.stringify(activity)}\n`);
console.log(`${activity.projects.length} projects, ${activity.latest.length} commits`);
