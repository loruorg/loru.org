import data from "./activity.json";

export interface Project {
  name: string;
  description: string;
  site: string;
  source: string;
  /** Tag of the latest release, if there is one. */
  release: string | null;
  commits: number;
  stars: number;
}

export interface Activity {
  /** Oldest repository first. */
  projects: readonly Project[];
  /** The latest commits of all projects, newest first. Each one is the index of its project. */
  latest: readonly number[];
}

export const activity: Activity = data;

export const org = "https://github.com/loruorg";
export const tagline = "Open-source software you can run yourself.";
