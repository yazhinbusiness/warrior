"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { Atmosphere } from "@/components/ui/Atmosphere";
import { Shutter } from "@/components/ui/Shutter";
import { ContactOverlay } from "@/components/Contact/ContactOverlay";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* OPEN   the shutter opens on an empty stage: one camera, one light
 * TURN   the camera turns toward us and the lens comes forward
 * HOLD   the aperture opens, the CTA is in the glass, and it rests there */
const OPEN_VH = 56;
const TURN_VH = 120;
const HOLD_VH = 70;
const TOTAL = OPEN_VH + TURN_VH + HOLD_VH;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t: number) => t * t * (3 - 2 * t);

const COPY = {
  eyebrow: "Have a project in mind?",
  heading: ["Let's create", "something", "amazing together."],
  body:
    "Tell us what you're building, launching or imagining. We'll help turn it into something worth watching.",
  primary: "Start a project",
  secondary: "Watch showreel",
} as const;

/**
 * 10 — THE FINAL FRAME.
 *
 * The shutter opens on the set the site began on, except everyone has gone
 * home. One camera on sticks, one light, and the room. As you scroll the
 * camera turns toward you and the lens comes forward until it is looking
 * straight down the barrel at the viewer — and the invitation is written in
 * the glass.
 *
 * Desktop and touch share the scene and diverge in geometry: on a phone the
 * camera sits low and rises toward the reader, which is the same move read
 * vertically. The brief asks for a final title card on mobile, and that is
 * what a low camera with type above it is.
 */
export function FinaleSequence() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  const [contact, setContact] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    const pin = pinRef.current;
    const rig = rigRef.current;
    if (!section || !pin || !rig) return;

    const apply = (p: number) => {
      let close = 0;
      /** 0 = the camera in profile across the stage, 1 = looking at us. */
      let turn = 0;
      let copy = 0;
      let iris = 0;

      if (p < OPEN_VH) {
        close = 1 - smooth(clamp01(p / OPEN_VH));
      } else if (p < OPEN_VH + TURN_VH) {
        const t = smooth(clamp01((p - OPEN_VH) / TURN_VH));
        turn = t;
        copy = smooth(clamp01((t - 0.28) / 0.5));
        iris = smooth(clamp01((t - 0.55) / 0.45));
      } else {
        turn = 1;
        copy = 1;
        iris = 1;
      }

      pin.style.setProperty("--turn", String(Math.round(turn * 100) / 100));
      pin.style.setProperty("--iris", String(Math.round(iris * 100) / 100));
      pin.style.setProperty("--close", String(Math.round(close * 100) / 100));
      if (copyRef.current) copyRef.current.style.opacity = String(Math.round(copy * 100) / 100);
    };

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin,
        scrub: 1,
        onRefresh: (self) => apply(self.progress * TOTAL),
        onUpdate: (self) => apply(self.progress * TOTAL),
      });
      apply(st.progress * TOTAL);
    }, sectionRef);

    return () => ctx.revert();
  }, [reduced]);

  const body = (
    <>
      <div className="fi__room" aria-hidden="true" />
      <Atmosphere layer="far" />

      {/* The stage floor and the one light left burning. */}
      <div className="fi__floor" aria-hidden="true" />
      <div className="fi__key" aria-hidden="true" />

      {/* The camera. Turns toward the viewer as you scroll. */}
      <div ref={rigRef} className="fi-rig" data-focused={focused} aria-hidden="true">
        {/* Sticks and body, drawn as one silhouette. A tripod looks much the
            same from any angle, so it does not need to turn — the LENS is what
            carries the move from profile to head-on, which is also what the
            eye actually reads. */}
        <svg className="fi-rig__stand" viewBox="0 0 400 520" preserveAspectRatio="xMidYMax meet">
          <g className="fi-rig__ink">
            {/* legs */}
            <path d="M196 300 L120 516 h20 l64 -186 z" />
            <path d="M204 300 L280 516 h-20 l-64 -186 z" />
            <path d="M196 300 h8 l6 216 h-20 z" />
            {/* spreader */}
            <path d="M150 452 h100 v9 h-100 z" />
            {/* bowl and head */}
            <path d="M168 292 h64 v16 h-64 z" />
            <path d="M180 262 h40 v32 h-40 z" />
            {/* pan bar */}
            <path d="M220 276 l70 44 -8 12 -70 -44 z" />
            {/* body */}
            <path d="M132 150 h136 q16 0 16 16 v92 q0 16 -16 16 h-136 z" />
            {/* top handle */}
            <path d="M148 150 v-20 h104 v20 z" />
            <path d="M172 130 v-14 h26 v14 z" />
            {/* the monitor, folded in for the night */}
            <path d="M284 176 l40 -26 8 12 -40 26 z" />
            <path d="M320 128 h72 v56 h-72 z" />
          </g>
        </svg>

        <span className="fi-rig__lens">
          <span className="fi-rig__glass">
            <span className="fi-rig__iris" />
            <span className="fi-rig__reflect" />
          </span>
        </span>
      </div>

      <Atmosphere layer="near" />

      <div ref={copyRef} className="fi__copy">
        <p className="eyebrow fi__eyebrow">{COPY.eyebrow}</p>
        <h2 className="display fi__title">
          {COPY.heading.map((l) => <span key={l}>{l}</span>)}
        </h2>
        <p className="fi__body">{COPY.body}</p>

        <div className="fi__actions">
          <button
            type="button"
            className="fi-cta fi-cta--primary"
            onClick={() => setContact(true)}
            onMouseEnter={() => setFocused(true)}
            onMouseLeave={() => setFocused(false)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          >
            {COPY.primary} <i aria-hidden="true">→</i>
          </button>
          <a className="fi-cta fi-cta--ghost" href="#hero">
            <span className="fi-cta__play" aria-hidden="true" />
            {COPY.secondary}
          </a>
        </div>
      </div>
    </>
  );

  if (reduced) {
    return (
      <>
        <section id="contact" className="fi fi--static">
          <div className="fi__pin fi__pin--static">{body}</div>
        </section>
        <ContactOverlay open={contact} onClose={() => setContact(false)} />
      </>
    );
  }

  return (
    <>
      <section
        ref={sectionRef}
        id="contact"
        className="fi"
        style={{ height: `${100 + TOTAL}svh` }}
      >
        <div ref={pinRef} className="fi__pin">
          {body}
          <Shutter />
        </div>
      </section>
      <ContactOverlay open={contact} onClose={() => setContact(false)} />
    </>
  );
}
