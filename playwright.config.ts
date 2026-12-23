import { defineConfig } from "@playwright/test";

/* SITE=pages checks the files that GitHub Pages will serve, at the same /Funded address. */
const pages = process.env.SITE === "pages", port = pages ? 3112 : 3111;
export default defineConfig({
  testDir: "tests", testMatch: "*.spec.ts", timeout: 45_000,
  use: { baseURL: `http://localhost:${port}`, launchOptions: { executablePath: process.env.CHROME_PATH } },
  webServer: {
    command: pages ? `mkdir -p test-results/site && ln -sfn ../../out test-results/site/Funded && python3 -m http.server ${port} -d test-results/site` : `npx next start -p ${port}`,
    url: `http://localhost:${port}${pages ? "/Funded/" : ""}`, reuseExistingServer: !process.env.CI,
  },
});
