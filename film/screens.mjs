// Photographs the real website for the film. Start the site on port 3111 first.
import { chromium } from "@playwright/test";
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 1.25 });
const shot = (n) => p.screenshot({ path: `film/screens/${n}.jpg`, quality: 92, type: "jpeg" });
await p.goto("http://localhost:3111/"); await p.waitForTimeout(500); await shot("home");
await p.goto("http://localhost:3111/work/records"); await p.waitForTimeout(400); await shot("work");
await p.goto("http://localhost:3111/"); await p.evaluate(() => scrollTo(0, document.querySelector(".legend").getBoundingClientRect().top - 30)); await p.waitForTimeout(400); await shot("wall");
await p.goto("http://localhost:3111/test/records"); await p.getByRole("button", { name: "Show all answers" }).click(); await p.locator("[data-id=P14] button").click(); await p.evaluate(() => scrollTo(0, 215)); await p.waitForTimeout(400); await shot("test");
await b.close();
