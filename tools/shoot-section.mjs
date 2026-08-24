/**
 * Generic section review harness.
 *
 *   node tools/shoot-section.mjs <selector> <marks> [url] [desktop|mobile]
 *
 * `marks` is a comma-separated list of 0..1 positions through the section's
 * own scrollable range, so a section can be reviewed without the harness
 * having to know anything about its internal timeline.
 *
 *   node tools/shoot-section.mjs .aw 0.06,0.2,0.4,0.6,0.8,0.95
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const SEL = process.argv[2] ?? ".aw";
const MARKS = (process.argv[3] ?? "0.1,0.3,0.5,0.7,0.9").split(",").map(Number);
const BASE = process.argv[4] ?? "http://localhost:3210";
const WHICH = process.argv[5] ?? "desktop";
const TAG = SEL.replace(/[^a-z0-9]/gi, "") || "sec";
const OUT = `/tmp/sec`;
mkdirSync(OUT, { recursive: true });

const VIEWPORTS = { desktop: { width: 1600, height: 900 }, mobile: { width: 390, height: 844 } };
const vp = VIEWPORTS[WHICH];

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: ["--autoplay-policy=no-user-gesture-required", "--no-sandbox"],
});
const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 1.5 });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e).slice(0, 180)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 180)));

await page.goto(BASE, { waitUntil: "load", timeout: 90_000 });
await page.waitForTimeout(3200);

const geom = await page.evaluate((sel) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { top: r.top + window.scrollY, height: r.height };
}, SEL);

if (!geom) {
  console.log(`NOT FOUND: ${SEL}`);
  await browser.close();
  process.exit(1);
}

/* Re-measure before every mark.
   The page is a stack of pinned scenes whose heights settle as images load and
   ScrollTrigger refreshes, so a section's top measured once at load is stale by
   the time you have scrolled past two of them — and you end up screenshotting
   the wrong section entirely, which is exactly what happened. */
const locate = async () => page.evaluate((sel) => {
  const el = document.querySelector(sel);
  if (!el) return null;
  const r = el.getBoundingClientRect();
  return { top: r.top + window.scrollY, height: r.height };
}, SEL);

for (const f of MARKS) {
  let g = await locate();
  let y = Math.round(g.top + f * Math.max(1, g.height - vp.height));
  await page.evaluate((t) => {
    const l = window.__lenis;
    if (l) l.scrollTo(t, { immediate: true, force: true });
    else window.scrollTo(0, t);
  }, y);
  await page.waitForTimeout(900);

  // Second pass: now that we are near it, its measured top is trustworthy.
  g = await locate();
  y = Math.round(g.top + f * Math.max(1, g.height - vp.height));
  await page.evaluate((t) => {
    const l = window.__lenis;
    if (l) l.scrollTo(t, { immediate: true, force: true });
    else window.scrollTo(0, t);
  }, y);
  await page.waitForTimeout(1900);
  const name = String(Math.round(f * 100)).padStart(3, "0");
  await page.screenshot({ path: `${OUT}/${TAG}-${WHICH}-${name}.png` });
  console.log(`  ${name}  y=${y}`);
}

console.log(errors.length ? `ERRORS: ${errors.join(" | ")}` : "clean");
await browser.close();
