/**
 * Visual verification harness.
 *
 * Screenshots the hero at the viewports that matter, plus the mobile menu, so
 * layout regressions are caught by looking rather than by hoping.
 *
 *   node tools/shoot.mjs [baseUrl]
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3210";
const OUT = "/tmp/shots";
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { name: "desktop", width: 1600, height: 900 },
  { name: "laptop", width: 1280, height: 800 },
  { name: "tablet", width: 834, height: 1112 },
  { name: "mobile", width: 390, height: 844 },
];

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: ["--autoplay-policy=no-user-gesture-required", "--no-sandbox"],
});

for (const vp of VIEWPORTS) {
  const page = await browser.newPage({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 2,
  });
  const errors = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(String(e)));

  await page.goto(BASE, { waitUntil: "load", timeout: 60_000 });
  // Let the video plates get a few frames in and the fonts settle. A looping
  // <video> means networkidle may never fire, so we wait on time, not network.
  await page.waitForTimeout(4000);
  await page.screenshot({ path: `${OUT}/hero-${vp.name}.png` });

  // The hamburger exists below lg only — on desktop the links are visible.
  if (vp.name === "mobile" || vp.name === "tablet") {
    await page.click('button[aria-label="Open menu"]', { timeout: 15_000 });
    await page.waitForTimeout(900);
    await page.screenshot({ path: `${OUT}/menu-${vp.name}.png` });
  }

  console.log(`${vp.name}: ${errors.length ? "ERRORS " + errors.join(" | ") : "clean"}`);
  await page.close();
}

await browser.close();
console.log("shots in", OUT);
