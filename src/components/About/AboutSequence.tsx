"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { Atmosphere } from "@/components/ui/Atmosphere";
import { ABOUT_COPY, AWALL, MEMORIES } from "@/data/about";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useStage } from "@/hooks/useStage";

import { MemoryWall } from "./MemoryWall";
import { AboutMobile } from "./AboutMobile";
import { AboutStatic } from "./AboutStatic";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* ---------------------------------------------------------------------------
 * Scroll budget, in viewport heights.
 *
 * ARRIVE   the camera comes out of the storyboard room still moving, finds the
 *          plaster, and the light sweeps the wordmark out of the dark
 * TRAVEL   one beat per memory, tracking sideways
 * INTO     the last photograph fills the screen and drains to monochrome —
 *          which is the frame Awards opens on
 * ------------------------------------------------------------------------- */
const ARRIVE_VH = 74;
const MEM_VH = 82;
const INTO_VH = 104;

const TRAVEL_START = ARRIVE_VH;
const INTO_START = TRAVEL_START + MEM_VH * MEMORIES.length;
const TOTAL = INTO_START + INTO_VH;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

/**
 * 05 — ABOUT.
 *
 * The storyboard section ends with the camera a long way back, having just
 * discovered that the board is one small thing on a very large wall. This picks
 * that up: same darkness, same drift, same grain — and keeps going until the
 * wall turns out to be an archive of the work itself.
 *
 * Continuity across the seam is bought with GEOMETRY, not with a crossfade. The
 * arrival state here is deliberately the state the previous section leaves in:
 * far back, low light, moving right. Nothing announces that a new section has
 * begun, which is the entire point.
 *
 * The camera is the same instrument as the storyboard's — one element, one
 * transform, solved per frame — because it is the same building.
 */
export function AboutSequence() {
  const stage = useStage();
  const reduced = usePrefersReducedMotion();

  if (reduced) return <AboutStatic />;
  if (stage === null) return <div className="about-hold" aria-hidden="true" />;
  return stage === "touch" ? <AboutMobile /> : <AboutDesktop />;
}

function AboutDesktop() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const copyRef = useRef<HTMLDivElement>(null);
  const sweepRef = useRef<HTMLDivElement>(null);
  const drainRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const wall = wallRef.current;
    if (!section || !pin || !wall) return;

    const view = { w: 1, h: 1 };

    /* The PRINT inside the last frame, in wall units.
       When the camera goes into a photograph it is the print that has to fill
       the screen — aim at the frame's own box and its moulding and its caption
       stay in shot, which instantly gives the object away as a div. Read from
       offsetLeft/offsetWidth because those are layout values, already in the
       coordinate space the camera solves in, and unaffected by the transform
       the camera has on the wall. */
    const print = { w: 1, h: 1, x: 0, y: 0 };
    const measurePrint = () => {
      const i = MEMORIES.length - 1;
      const frame = frameRefs.current[i];
      const el = frame?.querySelector<HTMLElement>(".aw-mem__plate");
      const m = MEMORIES[i];
      if (!frame || !el || !el.offsetWidth) {
        print.w = m.w; print.h = m.h; print.x = m.x; print.y = m.y;
        return;
      }
      print.w = el.offsetWidth;
      print.h = el.offsetHeight;
      print.x = m.x - m.w / 2 + el.offsetLeft + el.offsetWidth / 2;
      print.y = m.y - m.h / 2 + el.offsetTop + el.offsetHeight / 2;
    };

    const measure = () => {
      const r = pin.getBoundingClientRect();
      if (!r.width) return;
      view.w = r.width;
      view.h = r.height;
      measurePrint();
    };

    type Cam = { x: number; y: number; s: number };

    /** A memory at reading distance, sitting right of the standing copy. */
    const onMemory = (i: number): Cam => {
      const m = MEMORIES[i];
      // Fit by whichever axis is tighter: the portrait frames are much taller
      // than the landscape ones, and sizing them all by width would push the
      // tall ones off the top and bottom of the screen.
      const s = Math.min((view.w * 0.46) / m.w, (view.h * 0.72) / m.h);
      return { x: m.x, y: m.y, s };
    };

    /** Where the previous section left the camera: a long way out, still moving.
        High on the wall, so the painted wordmark is what we find first and the
        move down to the first memory is a crane rather than a cut. */
    const arrival = (): Cam => ({
      // Over the painted wordmark, which sits off the left end of the hung
      // work: the title is what the light finds first, and the move to the
      // first memory is then a genuine left-to-right crane rather than a cut.
      x: -450,
      y: AWALL.h * 0.3,
      s: Math.min(view.w / (AWALL.w * 0.58), view.h / (AWALL.h * 0.82)),
    });

    /** The last photograph, filling the frame. This is the shot Awards opens on. */
    const intoLast = (): Cam => ({
      x: print.x,
      y: print.y,
      s: Math.max(view.w / print.w, view.h / print.h) * 1.08,
    });

    const blend = (a: Cam, b: Cam, t: number): Cam => ({
      x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t),
    });

    /* Deterministic handheld — same reasoning as the storyboard: a camera that
       shook differently on the way back would read as a bug. */
    const shake = (p: number, gain: number) => ({
      x: (Math.sin(p * 0.71) * 1.9 + Math.sin(p * 2.13) * 0.8) * gain,
      y: (Math.cos(p * 0.97) * 1.5 + Math.sin(p * 2.83) * 0.5) * gain,
    });

    const lastLit: number[] = [];
    const lastBlur: number[] = [];
    const writeFocus = (focus: number, sharp: number) => {
      for (let i = 0; i < MEMORIES.length; i++) {
        const el = frameRefs.current[i];
        if (!el) continue;
        const d = Math.abs(i - focus);
        const lit = Math.round(clamp01(1 - d * 0.74) * 100) / 100;
        const blur = Math.round(Math.min(d * 3.8, 8) * sharp * 4) / 4;
        if (lastLit[i] !== lit) {
          el.style.setProperty("--m-lit", String(lit));
          lastLit[i] = lit;
        }
        if (lastBlur[i] !== blur) {
          el.style.setProperty("--m-blur", `${blur}px`);
          lastBlur[i] = blur;
        }
      }
    };

    const applyCamera = (p: number) => {
      let cam: Cam;
      let focus = 0;
      let sharp = 1;
      let gain = 0.6;
      /** How much the last photograph has become the whole screen. */
      let into = 0;
      let copy = 1;

      if (p < TRAVEL_START) {
        /* Arriving. The camera is still travelling from the last room. */
        const t = smooth(clamp01(p / TRAVEL_START));
        cam = blend(arrival(), onMemory(0), t);
        focus = 0;
        sharp = t;
        copy = t;
        gain = 0.6 + (1 - t) * 0.5;
      } else if (p < INTO_START) {
        /* Travelling the wall. Hold on a memory, then track to the next. */
        const k = Math.min(
          MEMORIES.length - 1,
          Math.floor((p - TRAVEL_START) / MEM_VH),
        );
        const t = clamp01((p - TRAVEL_START - k * MEM_VH) / MEM_VH);
        const here = onMemory(k);
        const next = onMemory(Math.min(MEMORIES.length - 1, k + 1));

        const move = smooth(clamp01((t - 0.44) / 0.56));
        cam = blend(here, next, move);
        focus = k + move;
        // Losing a little distance mid-swing is what makes a track read as a
        // camera on wheels rather than a slide transition.
        cam.s *= 1 - 0.14 * Math.sin(Math.PI * move);
        gain = 0.6 + move * 0.55;
      } else {
        /* Into the last photograph. It fills the screen and drains of colour,
           which is the state the next section inherits. */
        const t = clamp01((p - INTO_START) / INTO_VH);
        const q = smooth(clamp01(t / 0.72));
        cam = blend(onMemory(MEMORIES.length - 1), intoLast(), q);
        focus = MEMORIES.length - 1;
        into = q;
        sharp = 1 - q;
        copy = 1 - smooth(clamp01(t / 0.34));
        gain = 0.6 + q * 1.2;
      }

      const sh = shake(p, gain);
      // The copy stands in front of the wall, so it is offset left of centre
      // while the wall is being read and centred once the picture takes over.
      const ax = lerp(view.w * 0.2, 0, into);
      const tx = ax + sh.x - cam.s * (cam.x - AWALL.w / 2);
      const ty = sh.y - cam.s * (cam.y - AWALL.h / 2);

      gsap.set(wall, { x: tx, y: ty, scale: cam.s, force3D: true });

      pin.style.setProperty("--cam-x", String(tx));
      pin.style.setProperty("--cam-y", String(ty));
      pin.style.setProperty("--cam-s", String(cam.s));
      // The drain to monochrome and the gold edge belong to the section, not to
      // the photograph: the next section has to be able to inherit them.
      pin.style.setProperty("--into", String(Math.round(into * 100) / 100));

      writeFocus(focus, sharp);

      if (copyRef.current) {
        copyRef.current.style.opacity = String(Math.round(copy * 100) / 100);
        /* THE PARALLAX THE BRIEF ASKS FOR, done honestly: the copy is a real
           object standing in front of the wall, so it moves in the same
           direction as the wall but at a fraction of the distance. Reading it
           off the solved camera rather than off scroll means it can never drift
           out of step with what is behind it. */
        copyRef.current.style.transform =
          `translate3d(${(tx * 0.06).toFixed(1)}px, ${(ty * 0.03).toFixed(1)}px, 0)`;
      }
      if (drainRef.current) {
        drainRef.current.style.opacity = String(Math.round(into * 100) / 100);
      }

      const n = Math.min(MEMORIES.length - 1, Math.max(0, Math.round(focus)));
      setActive((prev) => (prev === n ? prev : n));
    };

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin,
        scrub: 1,
        onRefreshInit: measure,
        onRefresh: (self) => {
          measure();
          applyCamera(self.progress * TOTAL);
        },
        onUpdate: (self) => applyCamera(self.progress * TOTAL),
      });

      /* The practical sweeps across the plaster as we arrive and finds the
         painted wordmark. One pass, scrubbed, so it reverses. */
      gsap.fromTo(sweepRef.current,
        { "--sweep": "-30%", opacity: 0 } as gsap.TweenVars,
        {
          "--sweep": "128%", opacity: 1, ease: "none",
          scrollTrigger: {
            trigger: section, start: "top top",
            end: `+=${ARRIVE_VH}%`, scrub: 1,
          },
        } as gsap.TweenVars);

      measure();
      applyCamera(st.progress * TOTAL);
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const m = MEMORIES[active];

  return (
    <section
      ref={sectionRef}
      id="about"
      className="aw"
      style={{ height: `${100 + TOTAL}svh` }}
    >
      <div ref={pinRef} className="aw__pin">
        <div className="aw__room" aria-hidden="true" />
        <Atmosphere layer="far" />

        <MemoryWall ref={wallRef} frameRefs={frameRefs} />

        {/* The light that finds the wall. */}
        <div ref={sweepRef} className="aw__sweep" aria-hidden="true" />

        <Atmosphere layer="near" />

        {/* Drains the last photograph to monochrome and lays a gold edge on it —
            the exact frame the Awards room opens on. */}
        <div ref={drainRef} className="aw__drain" aria-hidden="true">
          <span className="aw__drain-edge" />
        </div>

        {/* Standing in front of the wall. */}
        <div ref={copyRef} className="aw__copy">
          <p className="eyebrow aw__eyebrow">{ABOUT_COPY.eyebrow}</p>
          <h2 className="display aw__title">
            {ABOUT_COPY.heading.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h2>
          <p className="aw__body">{ABOUT_COPY.body}</p>

          <div className="aw__now">
            <p className="hud-type aw__now-year">{m.year}</p>
            <p key={m.id} className="aw__now-note">{m.note}</p>
          </div>
        </div>

        <ol className="aw__marks" aria-hidden="true">
          {MEMORIES.map((x, i) => (
            <li key={x.id} data-active={i === active}>
              <span className="hud-type">{x.year}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
