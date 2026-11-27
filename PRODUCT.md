# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Astro, static output. Private repo `loruorg/loru.org`. A push to `main` deploys to Cloudflare Workers static assets on `loru.org`.

## Users

Developers and technical buyers who meet one loru project (a README, a link, a search result) and check who is behind it before they adopt it.

## Product Purpose

loru.org is the home of the Library of Open Reusable Utilities (GitHub `loruorg`). It makes a visitor trust the org, then sends them to one of its projects. Success: the visitor understands in seconds that loru ships serious open-source infrastructure and clicks through to a project site.

## Positioning

Each loru project is a self-hostable server with a Rust core, an open-source licence and its own site. Every project states measured facts, not adjectives.

## Capabilities and Constraints

Projects (name, site, one-line truth, licence):

- mossflux, mossflux.com: exact molecular similarity and SMARTS substructure search; up to 1.45 B fingerprints/s per thread; every result matches a brute-force scan. MIT OR Apache-2.0.
- mcpd, mcpd.sh: the unopinionated agent observatory; one static Rust binary; OpenTelemetry or six SDKs. Apache-2.0.
- Micaforge, micaforge.com: cookieless web analytics that counts AI agents and answer-engine referrals; the Citation Gap. Pre-release. AGPL-3.0.
- Turmite, turmite.com: self-hosted crypto payment gateway; coins go to the merchant's own wallets. MIT.

## Brand Commitments

- Minimal copy. Few words, each one a fact.
- Never say or imply how many people are behind the org (no "solo", no invented team size).
- Each project keeps its own name and mark; Turmite's mark is black and white only.

## Evidence on Hand

READMEs and live sites of the four projects. No customers, testimonials, star counts or adoption numbers. Do not invent any.

Facts the site states, each from the project's README (checked 2026-11-28):

- mossflux: Tanimoto threshold and kNN search; SMARTS with a VF2 matcher; 0.93 to 1.45 B molecules/s per thread (AVX2 znver3, synthetic 50M 256-bit rows).
- mcpd: OpenTelemetry or six SDKs; records exact prompt, completion, latency and cost; one static Rust binary.
- Micaforge: tracker under 3 KB gzipped, no cookies; agent traffic classified by operator and purpose; pre-release.
- Turmite: 9 chains (Bitcoin, Monero, Ethereum, Base, Polygon, BNB Smart Chain, Tron, Solana, TON) with USDT and USDC where the chain has them; hosted checkout works without JavaScript; TypeScript SDK and WooCommerce plugin.

## Product Principles

- Proof over claims: show what each project does, in its own numbers.
- One click to a project.
- Quiet confidence: no sales words.
