// Screenshots of the running site for visual QA.
// Usage: node scripts/shoot.mjs [baseUrl] [path ...]
// Writes .shots/<name>-desktop.png and -mobile.png (full page).
// Single-process Chromium, so it also runs inside Kiro's sandbox
// (needs PLAYWRIGHT_BROWSERS_PATH=0 there).
import { mkdirSync } from "node:fs";

import { chromium } from "@playwright/test";

const [base = "http://localhost:3100", ...paths] = process.argv.slice(2);
const targets = paths.length ? paths : ["/"];
mkdirSync(".shots", { recursive: true });

const sizes = [
  { name: "desktop", width: 1440, height: 900 },
  {
    name: "mobile",
    width: 390,
    height: 844,
    isMobile: true,
    deviceScaleFactor: 1, // 2x exceeds the single-process texture limit on long pages
  },
];

for (const size of sizes) {
  // Single-process Chromium cannot open a second context, so one browser per size.
  const browser = await chromium.launch({
    args: ["--single-process", "--no-zygote", "--disable-gpu", "--no-sandbox"],
  });
  const context = await browser.newContext({
    viewport: { width: size.width, height: size.height },
    isMobile: size.isMobile ?? false,
    deviceScaleFactor: size.deviceScaleFactor ?? 1,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  for (const path of targets) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      // Trigger lazy images, then return to the top.
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 60));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(400);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    const name =
      (path === "/" ? "home" : path.replace(/\//g, "_").replace(/^_/, "")) ||
      "home";
    await page.screenshot({
      path: `.shots/${name}-${size.name}.png`,
      fullPage: true,
    });
    console.log(
      `${size.name} ${path} ${overflow > 0 ? `OVERFLOW ${overflow}px` : "ok"}`,
    );
  }
  await browser.close();
}
