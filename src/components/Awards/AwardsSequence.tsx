"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { Atmosphere } from "@/components/ui/Atmosphere";
import { AWALL2, AWARDS, AWARDS_COPY, TALLY } from "@/data/awards";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useStage } from "@/hooks/useStage";

import { AwardWall } from "./AwardWall";
import { AwardsMobile } from "./AwardsMobile";
import { AwardsStatic } from "./AwardsStatic";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* ---------------------------------------------------------------------------
 * OPEN    inside the photograph About handed over — pull back until the frame
 *         around it is visible, and the room it hangs in with it
 * WALK    one beat per award: the spotlight strikes, the object comes forward
 * TALLY   pull back until the whole wall is in shot, and the figures are
 *         projected onto it
 * ------------------------------------------------------------------------- */
const OPEN_VH = 96;
const AWARD_VH = 84;
const TALLY_VH = 150;

const WALK_START = OPEN_VH;
const TALLY_START = WALK_START + AWARD_VH * AWARDS.length;
const TOTAL = TALLY_START + TALLY_VH;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

export function AwardsSequence() {
  const stage = useStage();
  const reduced = usePrefersReducedMotion();

  if (reduced) return <AwardsStatic />;
  if (stage === null) return <div className="about-hold" aria-hidden="true" />;
  return stage === "touch" ? <AwardsMobile /> : <AwardsDesktop />;
}

/**
 * 06 — AWARDS, as a room rather than a statistics strip.
 *
 * The section opens INSIDE the photograph the archive ended on: same frame,
 * same monochrome, same gold edge. Then the camera pulls back and the edge
 * turns out to be a frame, the frame turns out to be hanging, and the wall it
 * hangs on turns out to be covered in the things this work has won.
 *
 * Nothing fades in. The transition is a dolly move on a shot that was already
 * on screen — which is the only kind of transition a camera can actually make.
 */
function AwardsDesktop() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLDivElement>(null);
  const awardRefs = useRef<(HTMLElement | null)[]>([]);
  const copyRef = useRef<HTMLDivElement>(null);
  const tallyRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(-1);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const wall = wallRef.current;
    if (!section || !pin || !wall) return;

    const view = { w: 1, h: 1 };

    /* The print inside the handover frame, in wall units — the shot the section
       opens on has to be THIS, not the frame around it, or the section opens on
       a moulding instead of on the photograph the last one ended with. */
    const open = { w: 1, h: 1, x: -900, y: 1300 };
    const measureOpen = () => {
      const host = openRef.current;
      const el = host?.querySelector<HTMLElement>(".ar-open__print");
      if (!host || !el || !el.offsetWidth) return;
      open.w = el.offsetWidth;
      open.h = el.offsetHeight;
      open.x = host.offsetLeft + el.offsetLeft + el.offsetWidth / 2;
      open.y = host.offsetTop + el.offsetTop + el.offsetHeight / 2;
    };

    const measure = () => {
      const r = pin.getBoundingClientRect();
      if (!r.width) return;
      view.w = r.width;
      view.h = r.height;
      measureOpen();
    };

    type Cam = { x: number; y: number; s: number };

    /** Inside the photograph. Frame-filling — exactly where About left us. */
    const insidePrint = (): Cam => ({
      x: open.x, y: open.y,
      s: Math.max(view.w / open.w, view.h / open.h) * 1.08,
    });

    /** An award at looking distance, right of the standing copy. */
    const onAward = (i: number): Cam => {
      const a = AWARDS[i];
      const s = Math.min((view.w * 0.4) / a.w, (view.h * 0.66) / a.h);
      return { x: a.x, y: a.y, s };
    };

    /** The whole room. The figures are projected across this. */
    const room = (): Cam => ({
      x: AWALL2.w / 2, y: AWALL2.h / 2,
      s: Math.min(view.w / (AWALL2.w * 0.94), view.h / (AWALL2.h * 1.04)),
    });

    const blend = (a: Cam, b: Cam, t: number): Cam => ({
      x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t),
    });

    const shake = (p: number, gain: number) => ({
      x: (Math.sin(p * 0.67) * 1.8 + Math.sin(p * 2.31) * 0.7) * gain,
      y: (Math.cos(p * 1.03) * 1.3 + Math.sin(p * 2.77) * 0.5) * gain,
    });

    const lastLit: number[] = [];
    const lastBlur: number[] = [];
    /**
     * A spotlight, not a highlight. `even` is what the pull-back needs: at the
     * end every award has to be lit at once, and a distance-based falloff would
     * leave five of the six in the dark exactly when they are the point.
     */
    const writeLight = (focus: number, sharp: number, even: number) => {
      for (let i = 0; i < AWARDS.length; i++) {
        const el = awardRefs.current[i];
        if (!el) continue;
        const d = Math.abs(i - focus);
        const lit = Math.round(lerp(clamp01(1 - d * 0.82), 1, even) * 100) / 100;
        const blur = Math.round(Math.min(d * 4.2, 9) * sharp * 4) / 4;
        // The lit object also stands slightly proud of the wall.
        const fwd = Math.round(clamp01(1 - d * 1.6) * 100) / 100;
        if (lastLit[i] !== lit) {
          el.style.setProperty("--a-lit", String(lit));
          el.style.setProperty("--a-fwd", String(fwd));
          lastLit[i] = lit;
        }
        if (lastBlur[i] !== blur) {
          el.style.setProperty("--a-blur", `${blur}px`);
          lastBlur[i] = blur;
        }
      }
    };

    const applyCamera = (p: number) => {
      let cam: Cam;
      let focus = -1;
      let sharp = 1;
      let gain = 0.5;
      let copy = 0;
      let even = 0;
      /** 1 while we are still inside the handed-over photograph. */
      let inside = 0;
      let tally = 0;

      if (p < WALK_START) {
        /* Pulling back out of the photograph and into the room. */
        const t = smooth(clamp01(p / WALK_START));
        cam = blend(insidePrint(), onAward(0), t);
        focus = t > 0.7 ? (t - 0.7) / 0.3 * 0 : -1;
        inside = 1 - smooth(clamp01(t / 0.55));
        copy = smooth(clamp01((t - 0.5) / 0.5));
        sharp = t;
        gain = 0.5 + (1 - t) * 0.9;
      } else if (p < TALLY_START) {
        /* Walking the wall. Each award gets the light in turn. */
        const k = Math.min(AWARDS.length - 1, Math.floor((p - WALK_START) / AWARD_VH));
        const t = clamp01((p - WALK_START - k * AWARD_VH) / AWARD_VH);
        const here = onAward(k);
        const next = onAward(Math.min(AWARDS.length - 1, k + 1));
        const move = smooth(clamp01((t - 0.46) / 0.54));
        cam = blend(here, next, move);
        cam.s *= 1 - 0.13 * Math.sin(Math.PI * move);
        focus = k + move;
        copy = 1;
        gain = 0.5 + move * 0.5;
      } else {
        /* Back into the room, and the figures come up on the wall. */
        const t = clamp01((p - TALLY_START) / TALLY_VH);
        const a = smooth(clamp01(t / 0.5));
        cam = blend(onAward(AWARDS.length - 1), room(), a);
        focus = AWARDS.length - 1;
        even = a;
        sharp = 1 - a;
        copy = 1 - smooth(clamp01((t - 0.1) / 0.3));
        tally = smooth(clamp01((t - 0.34) / 0.46));
        gain = 0.5 * (1 - a * 0.5);
      }

      const sh = shake(p, gain);
      // Offset right of the copy while reading one award; centred whenever the
      // shot belongs to the whole room or to the photograph.
      const off = lerp(view.w * 0.19, 0, Math.max(inside, even));
      const tx = off + sh.x - cam.s * (cam.x - AWALL2.w / 2);
      const ty = sh.y - cam.s * (cam.y - AWALL2.h / 2);

      gsap.set(wall, { x: tx, y: ty, scale: cam.s, force3D: true });

      pin.style.setProperty("--cam-x", String(tx));
      pin.style.setProperty("--cam-y", String(ty));
      pin.style.setProperty("--cam-s", String(cam.s));
      // While we are still inside the photograph it stays as About left it:
      // monochrome, gold-edged. It regains its colour as we pull out of it.
      pin.style.setProperty("--inside", String(Math.round(inside * 100) / 100));
      pin.style.setProperty("--tally", String(Math.round(tally * 100) / 100));

      writeLight(focus, sharp, even);

      if (copyRef.current) copyRef.current.style.opacity = String(Math.round(copy * 100) / 100);
      if (tallyRef.current) tallyRef.current.style.opacity = String(Math.round(tally * 100) / 100);
      if (beamRef.current) {
        // The spotlight tracks the object it is on, so the pool of light on the
        // wall moves with the camera instead of sitting in the middle of the
        // screen like a vignette.
        beamRef.current.style.setProperty("--beam", `${(50 + (off / view.w) * 100).toFixed(1)}%`);
        beamRef.current.style.opacity = String(Math.round((1 - even) * (1 - inside) * 100) / 100);
      }

      const n = focus < 0 ? -1 : Math.min(AWARDS.length - 1, Math.max(0, Math.round(focus)));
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
        onRefresh: (self) => { measure(); applyCamera(self.progress * TOTAL); },
        onUpdate: (self) => applyCamera(self.progress * TOTAL),
      });
      measure();
      applyCamera(st.progress * TOTAL);
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const a = active >= 0 ? AWARDS[active] : null;

  return (
    <section
      ref={sectionRef}
      id="awards"
      className="ar"
      style={{ height: `${100 + TOTAL}svh` }}
    >
      <div ref={pinRef} className="ar__pin">
        <div className="ar__room" aria-hidden="true" />
        <Atmosphere layer="far" />

        {/* The spotlight the wall is lit by. */}
        <div ref={beamRef} className="ar__beam" aria-hidden="true" />

        <AwardWall ref={wallRef} awardRefs={awardRefs} openRef={openRef} />

        <Atmosphere layer="near" />

        {/* Projected onto the wall once the camera is far enough back. */}
        <div ref={tallyRef} className="ar__tally" aria-hidden="true">
          <div className="ar__tally-beam" />
          <ol className="ar__tally-list">
            {TALLY.map((t) => (
              <li key={t.label}>
                <span className="display ar__figure">{t.figure}</span>
                <span className="hud-type ar__figure-label">{t.label}</span>
              </li>
            ))}
          </ol>
        </div>

        <div ref={copyRef} className="ar__copy">
          <p className="eyebrow ar__eyebrow">{AWARDS_COPY.eyebrow}</p>
          <h2 className="display ar__title">
            {AWARDS_COPY.heading.map((l) => <span key={l}>{l}</span>)}
          </h2>
          <p className="ar__body">{AWARDS_COPY.body}</p>

          {a ? (
            <div className="ar__now">
              <p className="hud-type ar__now-year">{a.year}</p>
              <p key={a.id} className="ar__now-title">{a.title}</p>
              <p className="hud-type ar__now-body">{a.body}</p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
