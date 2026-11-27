import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://loru.org",
  trailingSlash: "never",
  build: { format: "file", inlineStylesheets: "always" },
});
