import data from "./activity.json";

export type Metric = "commits" | "stars";

export interface Project {
  name: string;
  description: string;
  site: string;
  source: string;
  /** Tag of the latest release, if there is one. */
  release: string | null;
  total: Record<Metric, number>;
  /** One value for each week: new commits, and all stars up to that week. */
  weekly: Record<Metric, readonly number[]>;
}

export interface Activity {
  /** The last day of each week, oldest first. */
  weeks: readonly string[];
  /** Oldest repository first. */
  projects: readonly Project[];
}

export const activity: Activity = data;

export const org = "https://github.com/loruorg";
export const tagline = "Open-source software you can run yourself.";
