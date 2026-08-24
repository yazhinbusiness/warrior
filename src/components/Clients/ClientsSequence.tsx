"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { Atmosphere } from "@/components/ui/Atmosphere";
import { CLIENTS, CLIENTS_COPY, ROSTER } from "@/data/clients";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useStage } from "@/hooks/useStage";

import { ClientsMobile } from "./ClientsMobile";
import { ClientsStatic } from "./ClientsStatic";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* STRIKE  the room goes dark, the projector lamp warms up, the beam finds the wall
 * READ    one client at a time: the mark burns in, the project bleeds through
 * WIDE    the beam opens and the whole roster is on the wall at once */
const STRIKE_VH = 70;
const CLIENT_VH = 78;
const WIDE_VH = 118;

const READ_START = STRIKE_VH;
const WIDE_START = READ_START + CLIENT_VH * CLIENTS.length;
const TOTAL = WIDE_START + WIDE_VH;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t: number) => t * t * (3 - 2 * t);

export function ClientsSequence() {
  const stage = useStage();
  const reduced = usePrefersReducedMotion();

  if (reduced) return <ClientsStatic />;
  if (stage === null) return <div className="about-hold" aria-hidden="true" />;
  return stage === "touch" ? <ClientsMobile /> : <ClientsDesktop />;
}

/**
 * 07 — CLIENTS, as light rather than as a logo grid.
 *
 * The award room goes black and a projector strikes on behind us. Everything
 * on this wall is PROJECTED: the marks are light falling on plaster, so they
 * carry the wall's own texture, they bloom at the edges, and they flicker the
 * way a lamp does. That is the difference between "these are our clients" and
 * a row of grey SVGs on a white band.
 *
 * When a mark is live the wall behind it stops being a wall and becomes the
 * project — the image is the same beam, momentarily showing a different slide.
 */
function ClientsDesktop() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const markRefs = useRef<(HTMLElement | null)[]>([]);
  const slideRefs = useRef<(HTMLElement | null)[]>([]);
  const copyRef = useRef<HTMLDivElement>(null);
  const rosterRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(-1);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const wall = wallRef.current;
    if (!section || !pin || !wall) return;

    /* Two caches, not one. The mark's brightness and the slide behind it are
       different numbers that happen to be derived from the same distance, and
       gating both on the mark's cache key meant the slide stopped updating the
       moment the mark's value stopped changing — which left the last project
       burning on the wall through the whole pull-back. */
    const lastOn: number[] = [];
    const lastSlide: number[] = [];

    const apply = (p: number) => {
      /** How far the lamp has come up. */
      let lamp = 0;
      /** Which mark is live, as a float so the crossfade is continuous. */
      let live = -1;
      /** The beam's spread: tight on one mark, open across the whole wall. */
      let spread = 0;
      let copy = 0;
      let roster = 0;
      /** The camera's own creep toward the wall. */
      let push = 1;

      if (p < READ_START) {
        const t = smooth(clamp01(p / STRIKE_VH));
        lamp = t;
        copy = smooth(clamp01((t - 0.45) / 0.55));
        push = 0.9 + t * 0.1;
        live = t > 0.82 ? 0 : -1;
      } else if (p < WIDE_START) {
        const k = Math.min(CLIENTS.length - 1, Math.floor((p - READ_START) / CLIENT_VH));
        const t = clamp01((p - READ_START - k * CLIENT_VH) / CLIENT_VH);
        lamp = 1;
        copy = 1;
        // Hold, then hand over to the next mark.
        live = k + smooth(clamp01((t - 0.52) / 0.48));
        push = 1 + Math.sin(Math.PI * t) * 0.014;
      } else {
        const t = clamp01((p - WIDE_START) / WIDE_VH);
        const a = smooth(clamp01(t / 0.62));
        lamp = 1;
        live = CLIENTS.length - 1;
        spread = a;
        copy = 1 - smooth(clamp01((t - 0.5) / 0.4));
        roster = smooth(clamp01((t - 0.2) / 0.5));
        push = 1 - a * 0.14;
      }

      pin.style.setProperty("--lamp", String(Math.round(lamp * 100) / 100));
      pin.style.setProperty("--spread", String(Math.round(spread * 100) / 100));
      gsap.set(wall, { scale: push, force3D: true });

      for (let i = 0; i < CLIENTS.length; i++) {
        // Distance from the live mark, so neighbours bleed slightly rather
        // than switching — a lamp does not have an on/off per slide.
        const d = Math.abs(i - live);
        const on = Math.round(clamp01(1 - d) * 100) / 100;
        const shown = Math.round(Math.max(on * (1 - spread * 0.4), spread * 0.55) * 100) / 100;
        if (lastOn[i] !== shown) {
          lastOn[i] = shown;
          markRefs.current[i]?.style.setProperty("--on", String(shown));
        }
        // The project only bleeds through while its mark is genuinely live —
        // once the beam opens across the whole wall there are no slides, only
        // names.
        const slide = Math.round(on * (1 - spread) * 100) / 100;
        if (lastSlide[i] !== slide) {
          lastSlide[i] = slide;
          slideRefs.current[i]?.style.setProperty("--slide", String(slide));
        }
      }

      if (copyRef.current) copyRef.current.style.opacity = String(Math.round(copy * 100) / 100);
      if (rosterRef.current) rosterRef.current.style.opacity = String(Math.round(roster * 100) / 100);

      const n = live < 0 ? -1 : Math.min(CLIENTS.length - 1, Math.round(live));
      setActive((prev) => (prev === n ? prev : n));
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
  }, []);

  const c = active >= 0 ? CLIENTS[active] : null;

  return (
    <section
      ref={sectionRef}
      id="clients"
      className="cl"
      style={{ height: `${100 + TOTAL}svh` }}
    >
      <div ref={pinRef} className="cl__pin">
        <div className="cl__room" aria-hidden="true" />
        <Atmosphere layer="far" />

        {/* The lamp, and the wedge of light it throws across the room. */}
        <div className="cl__lamp" aria-hidden="true" />
        <div className="cl__throw" aria-hidden="true" />

        {/* The wall the beam lands on. */}
        <div ref={wallRef} className="cl-wall">
          <div className="cl-wall__surface" aria-hidden="true" />

          {CLIENTS.map((cl, i) => (
            <div
              key={cl.id}
              className="cl-mark"
              style={{
                left: `${cl.x * 100}%`,
                top: `${cl.y * 100}%`,
                "--k": cl.scale,
              } as React.CSSProperties}
            >
              {/* The slide behind the mark: the wall briefly becomes the work. */}
              <span
                ref={(el) => { slideRefs.current[i] = el; }}
                className="cl-mark__slide"
                aria-hidden="true"
              >
                <img src={cl.src} alt="" loading="lazy" decoding="async" />
              </span>

              <span ref={(el) => { markRefs.current[i] = el; }} className="cl-mark__light">
                {cl.logo ? (
                  <img className="cl-mark__logo" src={cl.logo} alt={cl.name} loading="lazy" />
                ) : (
                  <span className="cl-mark__word">{cl.name}</span>
                )}
              </span>
            </div>
          ))}

          {/* The rest of the roster, thrown faintly across the wall at the end. */}
          <div ref={rosterRef} className="cl-roster" aria-hidden="true">
            {ROSTER.map((r) => <span key={r}>{r}</span>)}
          </div>
        </div>

        <Atmosphere layer="near" />

        <div ref={copyRef} className="cl__copy">
          <p className="eyebrow cl__eyebrow">{CLIENTS_COPY.eyebrow}</p>
          <h2 className="display cl__title">
            {CLIENTS_COPY.heading.map((l) => <span key={l}>{l}</span>)}
          </h2>
          <p className="cl__body">{CLIENTS_COPY.body}</p>

          {c ? (
            <div key={c.id} className="cl__now">
              <p className="display cl__now-name">{c.name}</p>
              <p className="hud-type cl__now-meta">
                {c.project} <i /> {c.year}
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
