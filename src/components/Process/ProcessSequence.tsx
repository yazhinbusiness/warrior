"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { StoryboardWall } from "./StoryboardWall";
import { ChapterSheet } from "./ChapterSheet";
import {
  CHAPTERS, DELIVERY_LINE, PROCESS_INTRO, WALL, type Chapter,
} from "@/data/process";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* ---------------------------------------------------------------------------
 * SCROLL BUDGET, in viewport heights.
 *
 * Chapter 04 gets roughly twice everyone else because it has to do four things
 * in a row — arrive, push through the paper into the footage, hold, and pull
 * back out — and rushing any of them turns the best moment in the section into
 * a glitch.
 * ------------------------------------------------------------------------- */
const INTRO_VH = 58;
const CHAPTER_VH = [86, 86, 86, 178, 86, 86];
const OUTRO_VH = 128;

const STARTS = CHAPTER_VH.reduce<number[]>((acc, d, i) => {
  acc.push(i === 0 ? INTRO_VH : acc[i - 1] + CHAPTER_VH[i - 1]);
  return acc;
}, []);
const OUTRO_START = STARTS[5] + CHAPTER_VH[5];
const TOTAL = OUTRO_START + OUTRO_VH;

/** Chapter 04's internal beats, as fractions of its own budget. */
const PUSH_IN = 0.30;
const PUSH_HELD = 0.60;
const PULL_OUT = 0.76;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Ease in and out — the shape of a dolly that starts and stops on a mark. */
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * CREATIVE PROCESS — the storyboard wall.
 *
 * The camera never cuts. There is exactly one moving element, the wall, and one
 * transform on it, solved from scroll every frame. Everything the section
 * appears to do — tracking sideways, pushing into a frame, pulling focus,
 * discovering that the board is part of a much bigger archive — is that single
 * transform plus the arithmetic that decides where it should be.
 *
 * Solved per frame rather than tweened for the reason the reel had to be:
 * function-based tween values are evaluated once and cached, so anything
 * derived from the viewport goes stale the moment the browser resizes. Here the
 * only measured quantities are the pin's width and height; the wall's own
 * geometry is in fixed wall units and needs no measuring at all.
 */
export function ProcessSequence() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const archiveRef = useRef<HTMLDivElement>(null);
  const frameRefs = useRef<(HTMLDivElement | null)[]>([]);
  const strikeRef = useRef<HTMLDivElement>(null);
  const practicalRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);

  const [chapter, setChapter] = useState(0);
  const [full, setFull] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    const pin = pinRef.current;
    const wall = wallRef.current;
    if (!section || !pin || !wall) return;

    /* ---- The only things that have to be measured ---- */
    const view = { w: 1, h: 1, narrow: false };

    /* The paper inside chapter 04's sheet, in WALL units.
       Read from offsetWidth/offsetTop rather than getBoundingClientRect: those
       are layout values, unaffected by the transform the camera has on the
       wall, so they are already in the coordinate space the camera solves in.
       Assuming the numbers instead — a fixed padding and a fixed caption
       height — is what broke this on a phone, where the caption is twice as
       tall because the type is twice as big. */
    const paper = { w: 1, h: 1, x: 0, y: 0 };
    const measurePaper = () => {
      const frame = frameRefs.current[3];
      const el = frame?.querySelector<HTMLElement>(".pw-frame__paper");
      const c = CHAPTERS[3];
      if (!frame || !el || !el.offsetWidth) {
        paper.w = c.w; paper.h = c.h; paper.x = c.x; paper.y = c.y;
        return;
      }
      paper.w = el.offsetWidth;
      paper.h = el.offsetHeight;
      paper.x = c.x - c.w / 2 + el.offsetLeft + el.offsetWidth / 2;
      paper.y = c.y - c.h / 2 + el.offsetTop + el.offsetHeight / 2;
    };

    const measure = () => {
      const r = pin.getBoundingClientRect();
      if (!r.width) return;
      view.w = r.width;
      view.h = r.height;
      view.narrow = r.width < 1024;
      measurePaper();
    };

    /* ---- Camera states, in wall units ----
       A "state" is where the camera is looking and how close it is. Every
       position in the section is one of these or a blend of two, which is what
       keeps the move continuous: there is no branch that jumps. */
    type Cam = { x: number; y: number; s: number };

    /** The frame fills this much of the viewport's width when we are on it. */
    const fill = () => (view.narrow ? 0.94 : 0.47);
    /** Where in frame the sheet sits — offset right on desktop to clear the copy. */
    const anchorX = () => (view.narrow ? 0 : view.w * 0.215);
    const anchorY = () => (view.narrow ? -view.h * 0.085 : 0);

    /** Looking at one sheet, at reading distance. */
    const onChapter = (c: Chapter): Cam => ({
      x: c.x, y: c.y, s: (view.w * fill()) / c.w,
    });

    /* When the camera goes THROUGH a sheet it is the PAPER that has to fill the
       screen — aiming at the sheet's own box leaves its border and its caption
       strip in shot, which instantly gives away that this is a div and not a
       frame of film. The overscale also has to cover the sheet's slight
       rotation, which pushes its corners outside the axis-aligned box. */
    const inside = (): Cam => ({
      x: paper.x,
      y: paper.y,
      s: Math.max(view.w / paper.w, view.h / paper.h) * 1.1,
    });

    /**
     * Far enough back to see what the board is part of.
     *
     * On a wide screen that means the whole board: all six sheets in one shot,
     * which is what the section has been building toward.
     *
     * A phone cannot have that. Fitting 7600 units of wall into 390px of glass
     * renders the board as a 97-pixel strip of confetti — technically the whole
     * thing, legibly nothing. So the phone pulls back only as far as the
     * ARCHIVE needs: about two sheets across, which lets the rows of framed
     * work above and below fill the frame. The idea being sold here is "this
     * board is one row on a wall covered in work", and that reads better close
     * with the wall running off both edges than it does from across the room.
     */
    const wide = (): Cam => {
      if (view.narrow) {
        return { x: CHAPTERS[5].x - 300, y: WALL.h / 2 - 60, s: view.w / 1800 };
      }
      return {
        x: WALL.w / 2, y: WALL.h / 2 - 40,
        s: Math.min(view.w / (WALL.w * 0.98), view.h / (WALL.h * 1.02)),
      };
    };

    /** Further back again: the board turns out to be one wall among many. */
    const room = (): Cam => {
      const w = wide();
      if (view.narrow) {
        return { x: CHAPTERS[5].x - 760, y: WALL.h / 2 + 80, s: w.s * 0.86 };
      }
      return { x: WALL.w / 2, y: WALL.h / 2 + 60, s: w.s * 0.8 };
    };

    const blend = (a: Cam, b: Cam, t: number): Cam => ({
      x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t),
    });

    /* ---- Deterministic handheld ----
       Layered sines rather than a random walk, so that scrubbing back over the
       same scroll position reproduces the same frame exactly. A camera that
       shook differently on the way back would read as a bug, not as a camera. */
    const shake = (p: number, gain: number) => ({
      x: (Math.sin(p * 0.83) * 1.7 + Math.sin(p * 2.27) * 0.9) * gain,
      y: (Math.cos(p * 1.09) * 1.4 + Math.sin(p * 3.11) * 0.6) * gain,
    });

    /* ---- Per-frame writes, only when the value actually changes ----
       Blur and brightness are expensive to repaint. Quantising them and
       short-circuiting the write keeps six filtered elements affordable. */
    const lastDim: number[] = [];
    const lastBlur: number[] = [];
    /**
     * `even` raises every sheet to full regardless of distance. It is what the
     * end of the section needs: once the camera is far enough back to take in
     * the whole board, lighting only the sheet nearest the centre would leave
     * five of the six chapters in the dark at exactly the moment they are
     * supposed to be the point.
     */
    const writeFocus = (focus: number, sharpness: number, even: number) => {
      for (let i = 0; i < CHAPTERS.length; i++) {
        const el = frameRefs.current[i];
        if (!el) continue;
        const d = Math.abs(i - focus);
        const dim = Math.round(lerp(clamp01(1 - d * 0.78), 1, even) * 100) / 100;
        const blur = Math.round(Math.min(d * 3.4, 7) * sharpness * 4) / 4;
        if (lastDim[i] !== dim) {
          el.style.setProperty("--f-lit", String(dim));
          lastDim[i] = dim;
        }
        if (lastBlur[i] !== blur) {
          el.style.setProperty("--f-blur", `${blur}px`);
          lastBlur[i] = blur;
        }
      }
    };

    /* ------------------------------------------------------------------
     * THE CAMERA
     * ---------------------------------------------------------------- */
    const applyCamera = (p: number) => {
      let cam: Cam;
      let focus = 0;
      /** 0 = the drawing, 1 = the footage. Only chapter 04 moves it. */
      let real = 0;
      /** How much of the copy panel is on screen. */
      let panel = 1;
      /* The heading is separate from the chapter line because they stop being
         useful at different moments: once the camera is far enough back to see
         the whole board, a 5rem headline is sitting on top of the sheets — but
         the chapter line is still the caption for what is in shot. */
      let head = 1;
      /** Defocus strength — flattened out at the wide ends. */
      let sharpness = 1;
      let shakeGain = 0.55;
      let archive = 0;
      /** Everything on the board lit at once, rather than one sheet at a time. */
      let even = 0;
      /* 1 = the shot is centred in the viewport, 0 = offset right to clear the
         copy. Anything that fills the screen has to be centred, or the frame we
         pushed into sits off to one side with its edge showing. */
      let centred = 0;

      if (p < INTRO_VH) {
        /* The light comes up and the camera settles onto the first sheet. */
        const t = smooth(clamp01(p / INTRO_VH));
        const start = onChapter(CHAPTERS[0]);
        cam = blend({ x: CHAPTERS[0].x - 260, y: CHAPTERS[0].y - 90, s: start.s * 0.52 }, start, t);
        focus = 0;
        sharpness = t;
        panel = t;
      } else if (p < OUTRO_START) {
        /* Travelling the board. */
        let i = 0;
        while (i < CHAPTERS.length - 1 && p >= STARTS[i + 1]) i++;
        const t = clamp01((p - STARTS[i]) / CHAPTER_VH[i]);

        if (i === 3) {
          /* ---- Chapter 04: through the paper and back out ---- */
          const at = onChapter(CHAPTERS[3]);
          const through = inside();
          let q: number;
          if (t < PUSH_IN) q = 0;
          else if (t < PUSH_HELD) q = smooth((t - PUSH_IN) / (PUSH_HELD - PUSH_IN));
          else if (t < PULL_OUT) q = 1;
          else q = 1 - smooth((t - PULL_OUT) / (1 - PULL_OUT));

          cam = blend(at, through, q);
          focus = 3;
          centred = q;
          real = q;
          panel = 1 - q;
          sharpness = 1 - q;
          shakeGain = 0.55 + q * 1.55;
        } else {
          /* ---- Every other chapter: hold, then track to the next ---- */
          const here = onChapter(CHAPTERS[i]);
          const next = CHAPTERS[i + 1] ? onChapter(CHAPTERS[i + 1]) : here;

          // Hold on the sheet for the first half, then move. The move itself
          // eases in and out so the camera arrives on a mark.
          const move = smooth(clamp01((t - 0.46) / 0.54));
          cam = blend(here, next, move);
          focus = i + move;

          /* A real dolly loses a little distance as it swings across; putting
             that dip in makes the horizontal move feel like a camera rather
             than a slide transition. */
          cam.s *= 1 - 0.16 * Math.sin(Math.PI * move);
          shakeGain = 0.55 + move * 0.5;

          if (i === 4 && move > 0) {
            // Approaching the last sheet, the board starts coming back up.
            archive = move * 0.18;
          }
        }
      } else {
        /* ---- Out: the whole board, then the room it lives in ---- */
        const t = clamp01((p - OUTRO_START) / OUTRO_VH);
        const last = onChapter(CHAPTERS[5]);
        const a = smooth(clamp01(t / 0.42));
        const b = smooth(clamp01((t - 0.38) / 0.62));

        cam = blend(blend(last, wide(), a), room(), b);
        focus = 5;
        // Pulling back to take in the whole board: it belongs in the middle.
        centred = a;
        even = a;
        // Everything is lit at the end: the board is the point, not one sheet.
        sharpness = 1 - a;
        // The copy is done once the board is whole; from there the wall talks.
        head = 1 - smooth(clamp01(t / 0.26));
        panel = 1 - smooth(clamp01((t - 0.72) / 0.28));
        shakeGain = 0.55 * (1 - b * 0.6);
        archive = 0.18 + b * 0.82;
      }

      /* ---- Solve the transform ----
         The wall is centred on the pin and scales about its own centre, so
         landing wall-local (x, y) on the viewport anchor is pure arithmetic —
         no measurement of the wall itself, and therefore nothing to go stale. */
      const sh = shake(p, shakeGain);
      const ax = lerp(anchorX(), 0, centred);
      const ay = lerp(anchorY(), 0, centred);
      const tx = ax + sh.x - cam.s * (cam.x - WALL.w / 2);
      const ty = ay + sh.y - cam.s * (cam.y - WALL.h / 2);

      gsap.set(wall, { x: tx, y: ty, scale: cam.s, force3D: true });

      // Parallax for the haze, and the practical tracking with the camera.
      pin.style.setProperty("--cam-x", String(tx));
      pin.style.setProperty("--cam-y", String(ty));
      pin.style.setProperty("--cam-s", String(cam.s));

      writeFocus(focus, sharpness, even);

      if (archiveRef.current) {
        archiveRef.current.style.opacity = String(
          Math.round((0.03 + archive * 0.97) * 100) / 100,
        );
      }

      const sheet = frameRefs.current[3];
      if (sheet) {
        sheet.style.setProperty("--real", String(Math.round(real * 100) / 100));
        sheet.style.setProperty("--ink", String(Math.round((1 - real) * 100) / 100));
      }

      if (panelRef.current) {
        panelRef.current.style.opacity = String(Math.round(panel * 100) / 100);
      }
      if (headRef.current) {
        headRef.current.style.opacity = String(Math.round(head * 100) / 100);
      }

      /* ---- React state: only the things the DOM cannot express ---- */
      const n = p < INTRO_VH
        ? 0
        : p >= OUTRO_START
          ? CHAPTERS.length - 1
          : Math.min(CHAPTERS.length - 1, Math.max(0, Math.round(focus)));
      setChapter((prev) => (prev === n ? prev : n));
      const isFull = real > 0.55;
      setFull((prev) => (prev === isFull ? prev : isFull));
    };

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin,
        scrub: 1,
        // Measure early so ScrollTrigger's own pin arithmetic sees a neutral
        // wall, then again in onRefresh — which is the pass that runs AFTER the
        // pinned element has been resized, and therefore the only one whose
        // numbers can be trusted.
        onRefreshInit: measure,
        onRefresh: (self) => {
          measure();
          applyCamera(self.progress * TOTAL);
        },
        onUpdate: (self) => applyCamera(self.progress * TOTAL),
      });

      // The practical strikes on out of the darkness the reel handed over.
      gsap.fromTo(strikeRef.current,
        { opacity: 1 },
        {
          opacity: 0, ease: "power2.in",
          scrollTrigger: {
            trigger: section, start: "top top",
            end: `+=${INTRO_VH * 0.42}%`, scrub: 1,
          },
        });

      gsap.fromTo(practicalRef.current,
        { opacity: 0, scale: 0.4 },
        {
          opacity: 1, scale: 1, ease: "power2.out",
          scrollTrigger: {
            trigger: section, start: "top top",
            end: `+=${INTRO_VH * 0.8}%`, scrub: 1,
          },
        });

      measure();
      applyCamera(st.progress * TOTAL);
    }, sectionRef);

    return () => ctx.revert();
  }, [reduced]);

  if (reduced) return <ProcessStatic />;

  const c = CHAPTERS[chapter];

  return (
    <section
      ref={sectionRef}
      id="process"
      className="pw"
      style={{ height: `${100 + TOTAL}svh` }}
    >
      <div ref={pinRef} className="pw__pin" data-full={full}>
        {/* What the camera sees when the storyboard becomes the shot. Lives
            here, at viewport scale, rather than on the sheet. */}
        <div className="pw__hud" aria-hidden="true">
          <span className="pw__hud-guides">
            <i /><i /><i /><i />
          </span>
          <span className="pw__hud-rec hud-type"><em /> REC · A002 · 14A / 1</span>
          <span className="pw__hud-lens hud-type">32MM · T2.8 · 800 ISO</span>
        </div>

        {/* The dark studio the reel left us standing in. */}
        <div className="pw__room" aria-hidden="true" />
        <div ref={practicalRef} className="pw__practical" aria-hidden="true" />

        {/* Air. Two layers at different depths so the camera move has volume. */}
        <div className="pw__haze pw__haze--far" aria-hidden="true" />

        <StoryboardWall
          ref={wallRef}
          frameRefs={frameRefs}
          archiveRef={archiveRef}
        />

        <div className="pw__haze pw__haze--near" aria-hidden="true" />
        <div className="pw__bloom" aria-hidden="true" />
        <div className="pw__dust" aria-hidden="true" />
        <div className="pw__grain" aria-hidden="true" />
        <div className="pw__vignette" aria-hidden="true" />

        {/* The darkness the reel handed over. The reel's own blackout lives
            inside a pin that has already been released by the time we get
            here, so this section has to hold the dark itself or the handoff
            flashes. */}
        <div ref={strikeRef} className="pw__strike" aria-hidden="true" />

        {/* The copy. Steps aside while the footage owns the screen. */}
        <div ref={panelRef} className="pw__panel">
          <div ref={headRef} className="pw__head">
            <p className="eyebrow pw__eyebrow">{PROCESS_INTRO.eyebrow}</p>
            <h2 className="display pw__title">
              {PROCESS_INTRO.heading.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </h2>
            <p className="pw__lede">
              {PROCESS_INTRO.copy.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
          </div>

          <div className="pw__chapter">
            <p className="hud-type pw__chapter-no">
              {c.index} <i /> {c.title}
            </p>
            <p key={c.id} className="pw__chapter-copy">
              {chapter === CHAPTERS.length - 1 ? DELIVERY_LINE : c.copy}
            </p>
          </div>

          <p className="hud-type pw__scroll" aria-hidden="true">
            <i />
            {PROCESS_INTRO.scrollHint}
          </p>
        </div>

        {/* Chapter markers along the foot: where we are on the wall. */}
        <ol className="pw__marks" aria-hidden="true">
          {CHAPTERS.map((x, n) => (
            <li key={x.id} data-active={n === chapter}>
              <span className="hud-type">{x.index}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/**
 * The reduced-motion path.
 *
 * The same six sheets and the same words, laid out to be read rather than
 * flown through. Simplified choreography, never removed content.
 */
function ProcessStatic() {
  return (
    <section id="process" className="mx-auto max-w-[var(--shell)] px-6 py-24 sm:px-10 xl:px-16">
      <p className="eyebrow flex items-center gap-3">
        <span className="inline-block h-px w-8 bg-gold/70" />
        {PROCESS_INTRO.eyebrow}
      </p>
      <h2 className="display mt-4 text-4xl leading-[0.92] text-bone sm:text-6xl">
        {PROCESS_INTRO.heading.join(" ")}
      </h2>
      <p className="mt-5 max-w-xl text-sm leading-relaxed text-ash">
        {PROCESS_INTRO.copy.join(" ")}
      </p>

      <ol className="mt-14 grid gap-10 sm:grid-cols-2 xl:grid-cols-3">
        {CHAPTERS.map((x) => (
          <li key={x.id}>
            <div className="pw-frame pw-frame--static">
              <ChapterSheet chapter={x} />
            </div>
            <p className="hud-type mt-4 text-[0.58rem] text-gold">{x.index}</p>
            <h3 className="display mt-1 text-xl text-bone">{x.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ash">{x.copy}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
