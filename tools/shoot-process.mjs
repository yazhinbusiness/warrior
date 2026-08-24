/**
 * Creative Process review harness.
 * Parks the Process timeline at each stage and screenshots it.
 *
 *   node tools/shoot-process.mjs [baseUrl] [desktop|mobile]
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3210";
const WHICH = process.argv[3] ?? "desktop";
const OUT = "/tmp/proc";
mkdirSync(OUT, { recursive: true });

// Must mirror ProcessSequence.
const INTRO_VH = 58;
const CHAPTER_VH = [86, 86, 86, 178, 86, 86];
const OUTRO_VH = 128;
const STARTS = CHAPTER_VH.reduce((a, d, i) => (a.push(i ? a[i - 1] + CHAPTER_VH[i - 1] : INTRO_VH), a), []);
const OUTRO_START = STARTS[5] + CHAPTER_VH[5];
const TOTAL = OUTRO_START + OUTRO_VH;

const VIEWPORTS = { desktop: { width: 1600, height: 900 }, mobile: { width: 390, height: 844 } };
const vp = VIEWPORTS[WHICH];

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: ["--autoplay-policy=no-user-gesture-required", "--no-sandbox"],
});
const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 1.5 });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));

await page.goto(BASE, { waitUntil: "load", timeout: 90_000 });
await page.waitForTimeout(3500);

const geom = await page.evaluate(() => {
  const el = document.querySelector(".pw");
  const r = el.getBoundingClientRect();
  return { top: r.top + window.scrollY, height: r.height };
});
const scrollable = geom.height - vp.height;

const marks = [
  ["00-strike", INTRO_VH * 0.28],
  ["00-settle", INTRO_VH * 0.9],
  ["01-hold", STARTS[0] + CHAPTER_VH[0] * 0.24],
  ["01-track", STARTS[0] + CHAPTER_VH[0] * 0.74],
  ["02-hold", STARTS[1] + CHAPTER_VH[1] * 0.24],
  ["03-hold", STARTS[2] + CHAPTER_VH[2] * 0.24],
  ["04-arrive", STARTS[3] + CHAPTER_VH[3] * 0.18],
  ["04-push", STARTS[3] + CHAPTER_VH[3] * 0.45],
  ["04-full", STARTS[3] + CHAPTER_VH[3] * 0.68],
  ["04-back", STARTS[3] + CHAPTER_VH[3] * 0.92],
  ["05-hold", STARTS[4] + CHAPTER_VH[4] * 0.24],
  ["06-hold", STARTS[5] + CHAPTER_VH[5] * 0.3],
  ["07-wide", OUTRO_START + OUTRO_VH * 0.36],
  ["08-archive", OUTRO_START + OUTRO_VH * 0.78],
  ["09-room", OUTRO_START + OUTRO_VH * 0.98],
];

for (const [name, vh] of marks) {
  const y = Math.round(geom.top + (vh / TOTAL) * scrollable);
  await page.evaluate((t) => {
    const l = window.__lenis;
    if (l) l.scrollTo(t, { immediate: true, force: true });
    else window.scrollTo(0, t);
  }, y);
  await page.waitForTimeout(2200);
  await page.screenshot({ path: `${OUT}/${WHICH}-${name}.png` });
  console.log(`  ${name}  vh=${vh}  y=${y}`);
}

console.log(errors.length ? `ERRORS: ${errors.join(" | ")}` : "clean");
await browser.close();
