# loru.org

The site of the Library of Open Reusable Utilities: [loru.org](https://loru.org). Astro, static.

```sh
pnpm install
pnpm dev
```

A push to `main` deploys to Cloudflare (`.github/workflows/deploy.yml`).

## Add a project

1. Add it to `src/projects.ts`. Its figure is four L pieces, and the first one is grey.
2. Run `pnpm assets` for the icons and the share image.
3. Run `pnpm assets <path to a clone of loruorg/.github>` for the GitHub profile, then commit there.
