/**
 * Choreography review harness.
 *
 * Parks the pinned timeline at exact progress values and screenshots each one,
 * so the camera move can be judged frame by frame instead of guessed at.
 *
 *   node tools/shoot-scroll.mjs [baseUrl] [viewport]
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3210";
const WHICH = process.argv[3] ?? "desktop";
const OUT = "/tmp/scroll";
mkdirSync(OUT, { recursive: true });

// Must mirror ReelSequence.
const ENTRY_VH = 130;
const SEG_VH = 70;
const PULL_VH = 120;
const SVC_VH = 52;
const OUTRO_VH = 118;
const N = 6;
const NS = 6;
const WORK_START = ENTRY_VH;
const PULL_START = WORK_START + SEG_VH * N;
const SVC_START = PULL_START + PULL_VH;
const OUTRO_START = SVC_START + SVC_VH * NS;
const TOTAL = OUTRO_START + OUTRO_VH;

/** Timeline position (in vh units) → ScrollTrigger progress. */
const at = (vh) => vh / TOTAL;

const MARKS = [
  ["00-hero", 0],
  ["01-entry-25", at(ENTRY_VH * 0.3)],
  ["02-entry-60", at(ENTRY_VH * 0.65)],
  ["03-entry-end", at(ENTRY_VH * 0.99)],
  ["04-seg1-ad", at(ENTRY_VH + SEG_VH * 0.6)],
  ["05-cut-mid", at(ENTRY_VH + SEG_VH * 1.0)],
  ["06-seg2-brand", at(ENTRY_VH + SEG_VH * 1.6)],
  ["07-seg3-product", at(ENTRY_VH + SEG_VH * 2.6)],
  ["08-seg4-digital", at(ENTRY_VH + SEG_VH * 3.6)],
  ["09-seg5-social", at(ENTRY_VH + SEG_VH * 4.6)],
  ["10-seg6-photo", at(ENTRY_VH + SEG_VH * 5.6)],
  ["11-pull-25", at(PULL_START + PULL_VH * 0.25)],
  ["12-pull-50", at(PULL_START + PULL_VH * 0.5)],
  ["13-pull-80", at(PULL_START + PULL_VH * 0.8)],
  ["14-rig-ready", at(SVC_START + SVC_VH * 0.4)],
  ["15-svc-02", at(SVC_START + SVC_VH * 1.5)],
  ["16-aperture", at(SVC_START + SVC_VH * 3.0)],
  ["17-svc-04", at(SVC_START + SVC_VH * 3.5)],
  ["18-svc-06", at(SVC_START + SVC_VH * 5.5)],
  ["19-outro-fill", at(OUTRO_START + OUTRO_VH * 0.45)],
  ["20-outro-light", at(OUTRO_START + OUTRO_VH * 0.92)],
];

const VIEWPORTS = {
  desktop: { width: 1600, height: 900 },
  mobile: { width: 390, height: 844 },
};
const vp = VIEWPORTS[WHICH];

const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: ["--autoplay-policy=no-user-gesture-required", "--no-sandbox"],
});
const page = await browser.newPage({ viewport: vp, deviceScaleFactor: 1.5 });

const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
page.on("pageerror", (e) => errors.push(String(e)));

await page.goto(BASE, { waitUntil: "load", timeout: 60_000 });
await page.waitForTimeout(3500);

const reelHeight = await page.evaluate(() => {
  const el = document.querySelector(".reel");
  return el ? el.getBoundingClientRect().height : 0;
});
const pinnedScroll = reelHeight - vp.height;
console.log(`reel ${Math.round(reelHeight)}px, pinned scroll ${Math.round(pinnedScroll)}px`);

for (const [name, progress] of MARKS) {
  const y = Math.round(progress * pinnedScroll);
  await page.evaluate((target) => {
    const l = window.__lenis;
    if (l) l.scrollTo(target, { immediate: true, force: true });
    else window.scrollTo(0, target);
  }, y);
  // Let the scrub catch up and the CSS transitions settle.
  await page.waitForTimeout(2400);
  await page.screenshot({ path: `${OUT}/${WHICH}-${name}.png` });
  console.log(`  ${name}  progress ${progress.toFixed(3)}  y=${y}`);
}

console.log(errors.length ? `ERRORS: ${errors.join(" | ")}` : "clean");
await browser.close();
