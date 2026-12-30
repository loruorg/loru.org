import type { Figure } from "./figures";

export interface Project {
  id: string;
  name: string;
  /** What it is, in a few words. */
  role: string;
  summary: string;
  site: string;
  repo: string;
  licence: string;
  /** Commands that install or start it, if it has them. */
  start?: string;
  figure: Figure;
}

export const org = "https://github.com/loruorg";

export const projects: readonly Project[] = [
  {
    id: "mcpd",
    name: "mcpd",
    role: "Observability for AI agents",
    summary: "Traces, evaluation and durable workflows for AI agents, in one Rust binary.",
    site: "https://mcpd.sh",
    repo: `${org}/mcpd`,
    licence: "Apache-2.0",
    start: "docker run --rm -p 4317:4317 ghcr.io/loruorg/mcpd demo",
    // The spans of a trace. Each one starts after the last.
    figure: [
      [3.36, 3.36, "se"],
      [0, 0, "se"],
      [1.12, 1.12, "se"],
      [2.24, 2.24, "se"],
    ],
  },
  {
    id: "micaforge",
    name: "Micaforge",
    role: "Web analytics",
    summary: "Web analytics with no cookies. It also counts AI crawlers and the readers that AI answers send you.",
    site: "https://micaforge.com",
    repo: `${org}/micaforge`,
    licence: "AGPL-3.0",
    start: "git clone https://github.com/loruorg/micaforge\ncd micaforge\n./install.sh",
    // A line chart.
    figure: [
      [0, 2, "se"],
      [1, 1, "sw"],
      [3, 1, "nw"],
      [4, 0, "sw"],
    ],
  },
  {
    id: "mossflux",
    name: "mossflux",
    role: "Molecular search",
    summary: "Similarity and substructure search over molecules. Every answer matches a brute-force scan.",
    site: "https://mossflux.com",
    repo: `${org}/mossflux`,
    licence: "MIT or Apache-2.0",
    start: "cargo install mossflux-cli",
    // A ring of atoms.
    figure: [
      [0, 2, "ne"],
      [0, 0, "se"],
      [2, 0, "sw"],
      [2, 2, "nw"],
    ],
  },
  {
    id: "turmite",
    name: "Turmite",
    role: "Crypto payments",
    summary: "A payment gateway on your own server. The coins go to your own wallets.",
    site: "https://turmite.com",
    repo: `${org}/turmite`,
    licence: "MIT",
    start: "curl -fsSL https://turmite.com/install.sh | sudo sh -s -- --site-url https://pay.example.com",
    // The Turmite T.
    figure: [
      [1, 2, "nw"],
      [0, 0, "se"],
      [2, 0, "sw"],
      [1, 1, "se"],
    ],
  },
  {
    id: "looptake",
    name: "Looptake",
    role: "AI video studio",
    summary: "Clips, ads, music videos and whole series with the same cast in every shot.",
    site: "https://looptake.com",
    repo: `${org}/looptake`,
    licence: "AGPL-3.0",
    start: "curl -O https://raw.githubusercontent.com/loruorg/looptake/main/docker-compose.yml\ndocker compose up -d",
    // A play button.
    figure: [
      [0, 2, "ne"],
      [0, 0, "ne"],
      [1, 2, "sw"],
      [0, 4, "se"],
    ],
  },
  {
    id: "emufleet",
    name: "EmuFleet",
    role: "Android emulator",
    summary: "Android apps and games on macOS, Windows and Linux, in Google's own emulator. Many devices at once.",
    site: "https://emufleet.com",
    repo: `${org}/emufleet`,
    licence: "MIT",
    start: "brew tap loruorg/tap\nbrew trust loruorg/tap\nbrew install --cask loruorg/tap/emufleet",
    // Two phones.
    figure: [
      [0, 1, "nw"],
      [0, 0, "se"],
      [2.3, 1, "se"],
      [2.3, 2, "nw"],
    ],
  },
  {
    id: "cogore",
    name: "Cogore",
    role: "Language model course",
    summary: "Free lessons and labs on how to pretrain, tune and serve a language model. It runs in the browser.",
    site: "https://cogore.com",
    repo: `${org}/cogore`,
    licence: "MIT",
    // Four workers that pass data around a ring.
    figure: [
      [0, 1, "se"],
      [1, 0, "sw"],
      [2, 1, "nw"],
      [1, 2, "ne"],
    ],
  },
  {
    id: "comply-wiki",
    name: "comply.wiki",
    role: "Compliance reference",
    summary: "The compliance frameworks SaaS companies get asked for: who each one binds, the checklist and the cost.",
    site: "https://comply.wiki",
    repo: `${org}/comply-wiki`,
    licence: "AGPL-3.0",
    // A check mark.
    figure: [
      [0, 2, "ne"],
      [1, 3, "nw"],
      [3, 2, "se"],
      [4, 0, "nw"],
    ],
  },
  {
    id: "bareapk",
    name: "BareAPK",
    role: "Android runtime",
    summary: "Runs Android apps as normal programs, with no emulator. In development, with no release yet.",
    site: "https://bareapk.com",
    repo: `${org}/bareapk`,
    licence: "Apache-2.0",
    // A phone that comes out of its shell.
    figure: [
      [0, 2.3, "ne"],
      [1.45, 0, "se"],
      [1.45, 1, "nw"],
      [2.9, 2.3, "nw"],
    ],
  },
];

const NUMBERS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];

/** The number of projects as a word, for the start of a sentence. */
export const count: string = NUMBERS[projects.length] ?? String(projects.length);

export const host = (url: string): string => new URL(url).host;
