import type { Metric } from "./activity";

export const amount = (value: number, metric: Metric): string =>
  `${value.toLocaleString("en")} ${value === 1 ? metric.slice(0, -1) : metric}`;

export const day = (date: string): string => new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
