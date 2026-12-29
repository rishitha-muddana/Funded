import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES_BUILD = process.env.SITE === "pages", at = (path: string) => (PAGES_BUILD ? "/Funded" : "") + path;
const PAGES = ["/", "/work", "/work/testing", "/work/recruiting", "/company/vise", "/company/doordash", "/test/records", "/test/invoices", "/test/suspicious", "/read", "/how"];
for (const path of PAGES) test(`${path} is accessible and fits every screen`, async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(at(path));
  for (const width of [320, 390, 768, 1024, 1440]) { await page.setViewportSize({ width, height: 900 }); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), `${width}px`).toBeLessThanOrEqual(0); }
  const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(violations.map((v) => [v.id, v.nodes.slice(0, 2).map((n) => n.html.slice(0, 140) + " " + (n.any[0]?.message ?? ""))])).toEqual([]);
  expect(errors).toEqual([]);
});
test("look up a company with the keyboard", async ({ page }) => { await page.goto(at("/")); await page.getByRole("combobox").fill("vis"); await page.keyboard.press("Enter"); await expect(page).toHaveURL(/company\/vise/); await expect(page.getByRole("heading", { level: 1 })).toHaveText("Vise"); });
test("a company we don't have points to the reader", async ({ page }) => { await page.goto(at("/")); await page.getByRole("combobox").fill("zzqx"); await expect(page.getByText("Nothing by that name")).toBeVisible(); });
test("the job ad comes apart and goes back together", async ({ page }) => { await page.goto(at("/")); await page.getByRole("button", { name: "Take this job apart" }).click(); await expect(page.getByText("One salary, 4 kinds of work.")).toBeVisible(); await expect(page.locator(".piles section")).toHaveCount(4); await page.getByRole("button", { name: "Put it back together" }).click(); await expect(page.locator(".flyer-lines li")).toHaveCount(5); });
test("the records test plays to the end with the right score", async ({ page }) => { await page.goto(at("/test/records")); await page.getByRole("button", { name: "Run the test" }).click(); await expect(page.getByText("All 50 answered.")).toBeVisible({ timeout: 30_000 }); await expect(page.locator(".run-score .score ul")).toHaveText("46 right4 sent to a person0 wrong"); });
test("changing an amount sends that payment to a person", async ({ page }) => { await page.goto(at("/test/records")); await page.getByLabel("Amount of P01").fill("229"); await page.getByRole("button", { name: "Show all answers" }).click(); await expect(page.locator(".run-score .score ul")).toHaveText("45 right5 sent to a person0 wrong"); await page.getByRole("button", { name: "Undo my changes" }).click(); await expect(page.locator(".run-score .score ul")).toHaveText("46 right4 sent to a person0 wrong"); });
test("the fraud test shows its mistake", async ({ page }) => { await page.goto(at("/test/suspicious")); await page.getByRole("button", { name: "Show all answers" }).click(); await expect(page.locator(".run-score .score ul")).toHaveText("18 right5 sent to a person1 wrong"); await page.locator('[data-id="A24"] button').click(); await expect(page.getByText("Wrong. This one was genuine.")).toBeVisible(); });
test("pasted ads are read in the browser and never sent", async ({ page }) => { await page.goto(at("/read")); const sent: string[] = []; page.on("request", (r) => { if (r.postData()) sent.push(r.url()); }); await page.getByRole("button", { name: "Use an example" }).click(); await expect(page.locator(".reader-out li.hiring").first()).toBeVisible(); await expect(page.locator(".reader-out li.building")).toHaveCount(1); expect(sent).toEqual([]); });
test("short bullets get an answer too", async ({ page }) => { await page.goto(at("/read")); await page.getByLabel("Job ad").fill("• Pay invoices\n• Answer support tickets\n• Reconcile accounts\n• Book meetings"); await page.getByRole("button", { name: "Read this ad" }).click(); await expect(page.locator(".reader-out")).toHaveText("4 lines were too short to read: “Pay invoices”, “Answer support tickets”, “Reconcile accounts” and more. The reader needs full sentences."); });
test("every internal link leads somewhere", async ({ page, request }) => { const seen = new Set<string>(); for (const from of PAGES) { await page.goto(at(from)); for (const h of await page.locator("a[href^='/']").evaluateAll((l) => l.map((a) => a.getAttribute("href")!.split("#")[0]))) if (h) seen.add(h); } for (const h of seen) { expect(h.startsWith(at("/")), h).toBe(true); expect((await request.get(h)).status(), h).toBe(200); } expect(seen.size).toBeGreaterThan(50); });
test("live runs are refused politely without a key", async ({ page, request }) => { if (PAGES_BUILD) { await page.goto(at("/test/records")); await expect(page.getByRole("button", { name: "Run the test" })).toBeVisible(); await expect(page.getByRole("button", { name: "Run it live" })).toHaveCount(0); return; } const r = await request.post("/api/live", { data: { test: "records" } }); expect(r.status()).toBe(503); expect((await r.json()).error).toContain("off"); });
test("the film loads", async ({ page, request }) => {
  await page.goto(at("/"));
  // The open-source Chromium that Playwright downloads can't play H.264, so there we only check that the file is served.
  if (!(await page.evaluate(() => document.createElement("video").canPlayType('video/mp4; codecs="avc1.640028"')))) { expect((await request.head(at("/funded.mp4"))).status()).toBe(200); return; }
  const d = await page.locator("video").evaluate((v: HTMLVideoElement) => new Promise((ok, no) => { v.onloadedmetadata = () => ok(v.duration); v.onerror = () => no("error"); v.preload = "metadata"; v.load(); }));
  expect(Math.round(d as number)).toBe(57);
});
