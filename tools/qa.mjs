/**
 * FULL-PAGE QA SWEEP.
 *
 *   node tools/qa.mjs [baseUrl] [--shots]
 *
 * Walks the whole timeline at five viewports and CHECKS NUMBERS rather than
 * trusting the eye. Screenshots are useful for composition; they are useless
 * for "is the picture still exactly inside the front element", which is the
 * class of bug that has cost the most time on this build. Every invariant here
 * exists because it has been broken at least once:
 *
 *   · the picture drifting out of the lens on the pull-back
 *   · the lens sliding off centre on a phone
 *   · a pinned element measured before ScrollTrigger had resized it
 *   · a sheet whose caption stayed in shot when the camera went through it
 *
 * The resize pass is the important one. Everything holds still on a fresh load;
 * the failures have always appeared after the viewport changed mid-scroll —
 * a phone's address bar sliding away is exactly that.
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";

const BASE = process.argv[2] ?? "http://localhost:3210";
const SHOTS = process.argv.includes("--shots");
const OUT = "/tmp/qa";
mkdirSync(OUT, { recursive: true });

/* ---- Timelines. Must mirror the components. ---------------------------- */
const REEL = { ENTRY: 130, SEG: 70, PULL: 120, SVC: 52, OUTRO: 118, NW: 6, NS: 6 };
REEL.WORK_START = REEL.ENTRY;
REEL.PULL_START = REEL.WORK_START + REEL.SEG * REEL.NW;
REEL.SVC_START = REEL.PULL_START + REEL.PULL;
REEL.OUTRO_START = REEL.SVC_START + REEL.SVC * REEL.NS;
REEL.TOTAL = REEL.OUTRO_START + REEL.OUTRO;

const PROC = { INTRO: 58, CH: [86, 86, 86, 178, 86, 86], OUTRO: 128 };
PROC.STARTS = PROC.CH.reduce((a, _, i) => (a.push(i ? a[i - 1] + PROC.CH[i - 1] : PROC.INTRO), a), []);
PROC.OUTRO_START = PROC.STARTS[5] + PROC.CH[5];
PROC.TOTAL = PROC.OUTRO_START + PROC.OUTRO;

const VIEWPORTS = [
  ["xl", 2560, 1440],
  ["desktop", 1920, 1080],
  ["laptop", 1440, 900],
  ["tablet", 768, 1024],
  ["phone", 390, 844],
  ["phone-sm", 360, 740],
];

/* ---- Reporting --------------------------------------------------------- */
const results = [];
let failures = 0;
const check = (vp, where, name, ok, detail) => {
  results.push({ vp, where, name, ok, detail });
  if (!ok) failures++;
};

/* ---- What we read out of the page at any scroll position --------------- */
const PROBE = () => {
  const pin = document.querySelector(".reel__pin") || document.querySelector(".pw__pin");
  const box = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
  };
  const frames = [...document.querySelectorAll(".pw-frame")].map((el) => {
    const r = el.getBoundingClientRect();
    return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, w: r.width, h: r.height };
  });
  const paper = document.querySelector('.pw-frame[data-chapter="production"] .pw-frame__paper');
  const pr = paper && paper.getBoundingClientRect();
  const st = (el, prop) => (el ? getComputedStyle(el).getPropertyValue(prop).trim() : "");
  return {
    vw: window.innerWidth,
    vh: window.innerHeight,
    scrollW: document.documentElement.scrollWidth,
    pin: pin ? { w: pin.getBoundingClientRect().width, h: pin.getBoundingClientRect().height } : null,
    screen: box(".monitor-screen"),
    glass: box(".lens__glass"),
    lens: box(".lens"),
    lensOpacity: Number(st(document.querySelector(".lens"), "opacity") || 0),
    clipRx: Number(st(document.querySelector(".monitor-screen"), "--clip-rx") || 0),
    wallT: st(document.querySelector(".pw-wall"), "transform"),
    frames,
    paper: pr ? { x: pr.left, y: pr.top, w: pr.width, h: pr.height } : null,
    hudOpacity: Number(st(document.querySelector(".pw__hud"), "opacity") || 0),
  };
};

const finite = (o, keys) => keys.every((k) => Number.isFinite(o?.[k]));

/* ---- Driver ------------------------------------------------------------ */
const browser = await chromium.launch({
  executablePath: "/opt/pw-browsers/chromium-1194/chrome-linux/chrome",
  args: ["--autoplay-policy=no-user-gesture-required", "--no-sandbox"],
});

for (const [vpName, width, height] of VIEWPORTS) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 160)));

  await page.goto(BASE, { waitUntil: "load", timeout: 90_000 });
  await page.waitForTimeout(3200);

  const narrow = width < 1024;

  const geom = await page.evaluate(() => {
    const r = (s) => {
      const el = document.querySelector(s);
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return { top: b.top + window.scrollY, height: b.height };
    };
    return {
      reel: r(".reel"),
      proc: r(".pw"),
      // The back half. Each of these has a desktop and a touch composition
      // under different selectors, so a null here is normal, not a failure.
      about: r(".aw") || r(".am"),
      awards: r(".ar") || r(".amc"),
      clients: r(".cl") || r(".cm"),
      testimonials: r(".ts"),
      social: r(".so") || r(".sm"),
      finale: r(".fi"),
    };
  });

  /* Wait for the camera to actually ARRIVE rather than for a fixed number of
     milliseconds. The timeline is scrubbed with a 1s ease, so after a jump it
     is still travelling — and a big viewport renders slower, so it travels for
     longer in wall-clock terms. A fixed sleep passes on a laptop and flakes on
     a 4K screen, which is exactly the sort of "failure" that wastes a morning
     chasing a bug that is not there. */
  const settle = async () => {
    let prev = "";
    let stable = 0;
    for (let i = 0; i < 60; i++) {
      const sig = await page.evaluate(() => {
        const w = document.querySelector(".pw-wall");
        const s = document.querySelector(".monitor-screen");
        const r = (el) => {
          if (!el) return "";
          const b = el.getBoundingClientRect();
          return `${b.left.toFixed(1)},${b.top.toFixed(1)},${b.width.toFixed(1)}`;
        };
        return `${r(w)}|${r(s)}`;
      });
      // Three identical readings, not one: the scrub easing can move by less
      // than a tenth of a pixel between two polls while still travelling, and
      // a single match calls that "arrived".
      if (sig === prev) {
        if (++stable >= 3) return;
      } else {
        stable = 0;
        prev = sig;
      }
      await page.waitForTimeout(110);
    }
  };

  const goto = async (sectionTop, sectionHeight, vhPos, total) => {
    const scrollable = sectionHeight - height;
    const y = Math.round(sectionTop + (vhPos / total) * scrollable);
    await page.evaluate((t) => {
      const l = window.__lenis;
      if (l) l.scrollTo(t, { immediate: true, force: true });
      else window.scrollTo(0, t);
    }, y);
    await settle();
    // One more beat for the CSS transitions the camera triggers (the HUD, the
    // chapter markers) — those are time-based, not scroll-based.
    await page.waitForTimeout(650);
    return page.evaluate(PROBE);
  };

  const shot = async (name) => {
    if (SHOTS) await page.screenshot({ path: `${OUT}/${vpName}-${name}.png` });
  };

  /* ================= REEL ================= */
  const R = geom.reel;
  let glassRatio = null;

  const reelMarks = [
    ["hero", 0],
    ["work-fill", REEL.ENTRY + REEL.SEG * 2.5],
    ["pull-mid", REEL.PULL_START + REEL.PULL * 0.5],
    ["svc-01", REEL.SVC_START + REEL.SVC * 0.4],
    ["svc-04", REEL.SVC_START + REEL.SVC * 3.5],
    ["svc-06", REEL.SVC_START + REEL.SVC * 5.5],
    ["outro-20", REEL.OUTRO_START + REEL.OUTRO * 0.2],
    ["outro-45", REEL.OUTRO_START + REEL.OUTRO * 0.45],
    ["outro-70", REEL.OUTRO_START + REEL.OUTRO * 0.7],
  ];

  for (const [name, vh] of reelMarks) {
    const p = await goto(R.top, R.height, vh, REEL.TOTAL);
    await shot(`reel-${name}`);

    check(vpName, name, "no horizontal overflow", p.scrollW <= p.vw + 1,
      `scrollWidth ${p.scrollW} vs ${p.vw}`);
    check(vpName, name, "screen box is finite", finite(p.screen, ["cx", "cy", "w"]),
      JSON.stringify(p.screen));

    if (name === "work-fill") {
      check(vpName, name, "picture fills the viewport",
        p.screen.w >= p.vw - 2 && p.screen.h >= p.vh - 2,
        `screen ${Math.round(p.screen.w)}x${Math.round(p.screen.h)} vs ${p.vw}x${p.vh}`);
    }

    // THE INVARIANT: once the picture belongs to the lens it must stay in it.
    if (name.startsWith("svc") || name.startsWith("outro")) {
      if (p.glass && p.lensOpacity > 0.5) {
        const dx = Math.abs(p.screen.cx - p.glass.cx);
        const dy = Math.abs(p.screen.cy - p.glass.cy);
        check(vpName, name, "picture centred in the glass", dx <= 2 && dy <= 2,
          `off by ${dx.toFixed(1)}, ${dy.toFixed(1)}px`);

        const ratio = p.screen.w / p.glass.w;
        if (glassRatio === null) glassRatio = ratio;
        const drift = Math.abs(ratio - glassRatio) / glassRatio;
        check(vpName, name, "clip ratio holds across the pull", drift < 0.03,
          `ratio ${ratio.toFixed(3)} vs ${glassRatio.toFixed(3)}`);

        check(vpName, name, "lens is on the pin's centre line or a fixed offset",
          Math.abs(p.lens.cx - p.glass.cx) <= 2,
          `lens ${p.lens.cx.toFixed(1)} glass ${p.glass.cx.toFixed(1)}`);
      }
    }

    if (name === "outro-70") {
      check(vpName, name, "lens has pulled back", p.lens.w < p.vw * 0.6,
        `lens ${Math.round(p.lens.w)} of ${p.vw}`);
    }
  }

  /* ================= PROCESS ================= */
  const P = geom.proc;
  const anchorX = narrow ? 0 : 0.215;

  const procMarks = [
    ["intro", PROC.INTRO * 0.9],
    ["ch1", PROC.STARTS[0] + PROC.CH[0] * 0.24],
    ["ch2", PROC.STARTS[1] + PROC.CH[1] * 0.24],
    ["ch3", PROC.STARTS[2] + PROC.CH[2] * 0.24],
    ["ch4-arrive", PROC.STARTS[3] + PROC.CH[3] * 0.18],
    ["ch4-full", PROC.STARTS[3] + PROC.CH[3] * 0.68],
    ["ch5", PROC.STARTS[4] + PROC.CH[4] * 0.24],
    ["ch6", PROC.STARTS[5] + PROC.CH[5] * 0.3],
    ["wide", PROC.OUTRO_START + PROC.OUTRO * 0.5],
    ["archive", PROC.OUTRO_START + PROC.OUTRO * 0.9],
  ];

  for (const [name, vh] of procMarks) {
    const p = await goto(P.top, P.height, vh, PROC.TOTAL);
    await shot(`proc-${name}`);

    check(vpName, name, "no horizontal overflow", p.scrollW <= p.vw + 1,
      `scrollWidth ${p.scrollW} vs ${p.vw}`);
    check(vpName, name, "wall transform is finite",
      p.wallT && !p.wallT.includes("NaN"), p.wallT);
    check(vpName, name, "six sheets present", p.frames.length === 6,
      `${p.frames.length} sheets`);

    const idx = { ch1: 0, ch2: 1, ch3: 2, "ch4-arrive": 3, ch5: 4, ch6: 5 }[name];
    if (idx !== undefined) {
      const f = p.frames[idx];
      const wantX = p.vw / 2 + p.vw * anchorX;
      check(vpName, name, "sheet is on its mark", Math.abs(f.cx - wantX) <= 14,
        `centre ${f.cx.toFixed(0)} want ${wantX.toFixed(0)}`);
      check(vpName, name, "sheet fits the frame",
        f.w <= p.vw * 0.98 && f.h <= p.vh * 0.98,
        `sheet ${Math.round(f.w)}x${Math.round(f.h)} in ${p.vw}x${p.vh}`);
      check(vpName, name, "sheet is not tiny", f.w >= p.vw * 0.34,
        `sheet width ${Math.round(f.w)} of ${p.vw}`);
    }

    if (name === "ch4-full") {
      // The HUD is a CSS transition off a React state change, so it lands a
      // beat after the camera does. Give it that beat rather than calling a
      // slow 4K render a bug.
      await page.waitForFunction(
        () => document.querySelector(".pw__pin")?.dataset.full === "true",
        null, { timeout: 4000 },
      ).catch(() => {});
      await page.waitForTimeout(700);
      p.hudOpacity = await page.evaluate(
        () => Number(getComputedStyle(document.querySelector(".pw__hud")).opacity),
      );

      // The PAPER must cover the viewport — no border, no caption in shot.
      const c = p.paper;
      check(vpName, name, "paper covers the viewport",
        c && c.x <= 1 && c.y <= 1 && c.x + c.w >= p.vw - 1 && c.y + c.h >= p.vh - 1,
        c ? `paper ${Math.round(c.x)},${Math.round(c.y)} ${Math.round(c.w)}x${Math.round(c.h)}` : "no paper");
      check(vpName, name, "camera HUD is showing", p.hudOpacity > 0.9,
        `opacity ${p.hudOpacity}`);
    }

    if (name === "wide") {
      const onScreen = p.frames.filter((f) => f.cx > 0 && f.cx < p.vw).length;
      // A phone deliberately does not pull back far enough to hold all six —
      // see wide() in ProcessSequence. What it must do is pull back far enough
      // that the board stops being the only thing in shot.
      const want = narrow ? 2 : 6;
      check(vpName, name, "pulled back far enough", onScreen >= want,
        `${onScreen} sheets in frame, wanted ${want}`);
      if (narrow) {
        check(vpName, name, "board is no longer filling the frame",
          p.frames[5].w < p.vw * 0.62,
          `sheet ${Math.round(p.frames[5].w)} of ${p.vw}`);
      }
    }
  }

  /* ================= RESIZE MID-SCROLL =================
     Park inside the lens, change the viewport, and re-check. This is the case
     that has broken twice; a fresh load proves nothing about it. */
  {
    await goto(R.top, R.height, REEL.SVC_START + REEL.SVC * 2.5, REEL.TOTAL);
    await page.setViewportSize({ width: Math.round(width * 0.72), height: Math.round(height * 0.82) });
    await page.waitForTimeout(900);
    await settle();
    const p = await page.evaluate(PROBE);
    await shot("resize-lens");
    if (p.glass && p.lensOpacity > 0.5) {
      const dx = Math.abs(p.screen.cx - p.glass.cx);
      const dy = Math.abs(p.screen.cy - p.glass.cy);
      check(vpName, "after-resize", "picture still centred in the glass", dx <= 3 && dy <= 3,
        `off by ${dx.toFixed(1)}, ${dy.toFixed(1)}px`);
      check(vpName, "after-resize", "picture still covers the glass",
        p.screen.w >= p.glass.w, `screen ${Math.round(p.screen.w)} glass ${Math.round(p.glass.w)}`);
    }
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(900);
    await settle();

    await goto(P.top, P.height, PROC.STARTS[2] + PROC.CH[2] * 0.24, PROC.TOTAL);
    const w2 = Math.round(width * 0.72);
    const h2 = Math.round(height * 0.82);
    await page.setViewportSize({ width: w2, height: h2 });
    await page.waitForTimeout(900);
    await settle();
    // The section is sized in svh, so a shorter viewport is a shorter section
    // and the same scrollY is a different mark. Re-measure, re-park, then ask
    // whether the camera solved the NEW viewport correctly.
    const P2 = await page.evaluate(() => {
      const b = document.querySelector(".pw").getBoundingClientRect();
      return { top: b.top + window.scrollY, height: b.height };
    });
    const y2 = Math.round(P2.top + ((PROC.STARTS[2] + PROC.CH[2] * 0.24) / PROC.TOTAL) * (P2.height - h2));
    await page.evaluate((t) => {
      const l = window.__lenis;
      if (l) l.scrollTo(t, { immediate: true, force: true });
      else window.scrollTo(0, t);
    }, y2);
    await settle();
    await page.waitForTimeout(400);
    const q = await page.evaluate(PROBE);
    await shot("resize-wall");
    const f = q.frames[2];
    const wantX = q.vw / 2 + q.vw * (q.vw < 1024 ? 0 : 0.215);
    check(vpName, "after-resize", "sheet still on its mark", Math.abs(f.cx - wantX) <= 16,
      `centre ${f.cx.toFixed(0)} want ${wantX.toFixed(0)}`);
    check(vpName, "after-resize", "sheet still fits", f.w <= q.vw * 0.98,
      `sheet ${Math.round(f.w)} in ${q.vw}`);
    await page.setViewportSize({ width, height });
  }

  /* ================= THE BACK HALF =================
     Sections 05–07 are pinned camera scenes on desktop and separately directed
     vertical films on touch, so they cannot be checked against one set of
     geometry. What must hold either way: nothing overflows sideways, the
     section is actually present and tall enough to be a scene rather than a
     collapsed stub, and every mark renders without a console error. */
  for (const [name, g] of [
    ["about", geom.about], ["awards", geom.awards], ["clients", geom.clients],
    ["testimonials", geom.testimonials], ["social", geom.social], ["finale", geom.finale],
  ]) {
    if (!g) {
      check(vpName, name, "section is present", false, "not found in the document");
      continue;
    }
    check(vpName, name, "section is present", g.height > height * 1.5,
      `height ${Math.round(g.height)} vs viewport ${height}`);

    for (const f of [0.06, 0.3, 0.55, 0.8, 0.97]) {
      const y = Math.round(g.top + f * Math.max(1, g.height - height));
      await page.evaluate((t) => {
        const l = window.__lenis;
        if (l) l.scrollTo(t, { immediate: true, force: true });
        else window.scrollTo(0, t);
      }, y);
      await page.waitForTimeout(700);
      const p = await page.evaluate(PROBE);
      check(vpName, `${name}@${Math.round(f * 100)}`, "no horizontal overflow",
        p.scrollW <= p.vw + 1, `scrollWidth ${p.scrollW} vs ${p.vw}`);
      if (SHOTS) await page.screenshot({ path: `${OUT}/${vpName}-${name}-${Math.round(f * 100)}.png` });
    }
  }

  /* ---- The contact overlay ----
     The only conventional interface on the page, and therefore the only part
     with hard usability requirements: it has to open over the film, trap
     focus, offer targets a thumb can hit, and close again. */
  {
    const g = geom.finale;
    if (g) {
      const y = Math.round(g.top + 0.85 * Math.max(1, g.height - height));
      await page.evaluate((t) => {
        const l = window.__lenis;
        if (l) l.scrollTo(t, { immediate: true, force: true });
        else window.scrollTo(0, t);
      }, y);
      await page.waitForTimeout(1400);

      const btn = await page.$(".fi-cta--primary");
      check(vpName, "contact", "the CTA exists", !!btn, "no .fi-cta--primary");
      if (btn) {
        await btn.click();
        await page.waitForTimeout(900);

        const info = await page.evaluate(() => {
          const co = document.querySelector(".co");
          if (!co) return null;
          const targets = [...co.querySelectorAll("input, select, textarea, button, a")];
          const small = targets.filter((el) => el.getBoundingClientRect().height < 44).length;
          const panel = co.querySelector(".co__panel");
          const pr = panel.getBoundingClientRect();
          return {
            open: true,
            small,
            total: targets.length,
            overflowsX: pr.left < -1 || pr.right > window.innerWidth + 1,
            focusInside: co.contains(document.activeElement),
            scrollLocked: document.documentElement.classList.contains("lenis-stopped"),
          };
        });

        check(vpName, "contact", "overlay opens", !!info, "no .co in the document");
        if (info) {
          check(vpName, "contact", "every target is at least 44px tall",
            info.small === 0, `${info.small} of ${info.total} under 44px`);
          check(vpName, "contact", "panel fits the viewport", !info.overflowsX, "panel overflows sideways");
          check(vpName, "contact", "focus moved into the overlay", info.focusInside, "focus left behind the scene");
          check(vpName, "contact", "page behind is locked", info.scrollLocked, "lenis-stopped not set");
        }

        await page.keyboard.press("Escape");
        await page.waitForTimeout(600);
        const closed = await page.evaluate(() => !document.querySelector(".co"));
        check(vpName, "contact", "escape closes it", closed, "still open after Escape");
      }
    }
  }

  check(vpName, "console", "no page errors", errors.length === 0, errors.join(" | "));
  await page.close();
  process.stdout.write(`${vpName} done\n`);
}

await browser.close();

/* ---- Report ------------------------------------------------------------ */
console.log("");
const byVp = new Map();
for (const r of results) {
  if (!byVp.has(r.vp)) byVp.set(r.vp, []);
  byVp.get(r.vp).push(r);
}
for (const [vp, rs] of byVp) {
  const bad = rs.filter((r) => !r.ok);
  console.log(`${bad.length ? "FAIL" : "ok  "}  ${vp.padEnd(9)} ${rs.length - bad.length}/${rs.length}`);
  for (const b of bad) console.log(`        ✗ [${b.where}] ${b.name} — ${b.detail}`);
}
console.log("");
console.log(failures ? `${failures} FAILURES` : "ALL CHECKS PASSED");
process.exit(failures ? 1 : 0);
