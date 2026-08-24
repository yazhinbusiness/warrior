/**
 * Services → Process handoff harness.
 *
 * Parks the reel timeline across its outro, where the lens is supposed to pull
 * back off itself and leave a camera rig standing in the dark.
 *
 *   node tools/shoot-handoff.mjs [baseUrl] [desktop|mobile]
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3210";
const WHICH = process.argv[3] ?? "desktop";
const OUT = "/tmp/handoff";
mkdirSync(OUT, { recursive: true });

// Must mirror ReelSequence.
const ENTRY_VH = 130, SEG_VH = 70, PULL_VH = 120, SVC_VH = 52, OUTRO_VH = 118;
const N_WORK = 6, N_SVC = 6;
const WORK_START = ENTRY_VH;
const PULL_START = WORK_START + SEG_VH * N_WORK;
const SVC_START = PULL_START + PULL_VH;
const OUTRO_START = SVC_START + SVC_VH * N_SVC;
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
  const r = document.querySelector(".reel").getBoundingClientRect();
  return { top: r.top + window.scrollY, height: r.height };
});
const scrollable = geom.height - vp.height;

const marks = [
  ["0-last-service", OUTRO_START - SVC_VH * 0.25],
  ["1-leaving", OUTRO_START + OUTRO_VH * 0.16],
  ["2-rig", OUTRO_START + OUTRO_VH * 0.38],
  ["3-crew", OUTRO_START + OUTRO_VH * 0.58],
  ["4-going-dark", OUTRO_START + OUTRO_VH * 0.82],
  ["5-black", OUTRO_START + OUTRO_VH * 0.98],
];

for (const [name, vh] of marks) {
  const y = Math.round(geom.top + (vh / TOTAL) * scrollable);
  await page.evaluate((t) => {
    const l = window.__lenis;
    if (l) l.scrollTo(t, { immediate: true, force: true });
    else window.scrollTo(0, t);
  }, y);
  await page.waitForTimeout(2000);
  await page.screenshot({ path: `${OUT}/${WHICH}-${name}.png` });
  console.log(`  ${name}  vh=${vh.toFixed(1)}  y=${y}`);
}

console.log(errors.length ? `ERRORS: ${errors.join(" | ")}` : "clean");
await browser.close();
