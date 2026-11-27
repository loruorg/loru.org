export type ProjectId = "mossflux" | "mcpd" | "micaforge" | "turmite";

export interface Project {
  id: ProjectId;
  name: string;
  /** One fact, shown in the index. */
  role: string;
  /** One sentence, shown on the plate. */
  summary: string;
  facts: readonly (readonly [label: string, value: string])[];
  site: string;
  repo: string;
  licence: string;
  /** What the specimen shows, for screen readers. */
  specimen: string;
}

export const projects: readonly Project[] = [
  {
    id: "mossflux",
    name: "mossflux",
    role: "Exact molecular search",
    summary: "Similarity and substructure search over molecules. Every answer matches a brute-force scan.",
    facts: [
      ["Similarity", "Tanimoto, threshold and kNN"],
      ["Substructure", "SMARTS with a VF2 matcher"],
      ["Speed", "up to 1.45 B fingerprints/s per thread"],
    ],
    site: "https://mossflux.com",
    repo: "https://github.com/loruorg/mossflux",
    licence: "MIT or Apache-2.0",
    specimen: "A tryptophan molecule turns while a substructure search matches its indole ring, atom by atom.",
  },
  {
    id: "mcpd",
    name: "mcpd",
    role: "Agent observability",
    summary: "Records every model call, tool call and retrieval of any agent, in any framework or language.",
    facts: [
      ["Input", "OpenTelemetry or six SDKs"],
      ["Records", "prompts, completions, latency, cost"],
      ["Ships as", "one static Rust binary"],
    ],
    site: "https://mcpd.sh",
    repo: "https://github.com/loruorg/mcpd",
    licence: "Apache-2.0",
    specimen: "An agent run is recorded as a trace: its spans grow in a waterfall while the open span is marked.",
  },
  {
    id: "micaforge",
    name: "Micaforge",
    role: "Analytics for people and AI agents",
    summary: "Cookieless web analytics that counts AI crawlers and answer-engine visitors next to people.",
    facts: [
      ["Tracker", "under 3 KB gzipped, no cookies"],
      ["Agents", "classified by operator and purpose"],
      ["Status", "pre-release"],
    ],
    site: "https://micaforge.com",
    repo: "https://github.com/loruorg/micaforge",
    licence: "AGPL-3.0",
    specimen: "Many AI agents fetch a page and leave, while a few people arrive and stay.",
  },
  {
    id: "turmite",
    name: "Turmite",
    role: "Self-hosted crypto payments",
    summary: "A payment gateway on your own server. Coins go to wallets that your keys control.",
    facts: [
      ["Chains", "9, with USDT and USDC"],
      ["Checkout", "works without JavaScript"],
      ["Clients", "TypeScript SDK, WooCommerce"],
    ],
    site: "https://turmite.com",
    repo: "https://github.com/loruorg/turmite",
    licence: "MIT",
    specimen: "A turmite walks a grid and turns cells black, then the cells form the Turmite T.",
  },
];

export const host = (url: string): string => new URL(url).host;
