"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { Atmosphere } from "@/components/ui/Atmosphere";
import { TESTIMONIALS, TESTIMONIALS_COPY } from "@/data/testimonials";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useStage } from "@/hooks/useStage";

import { TestimonialsStatic } from "./TestimonialsStatic";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* ARRIVE  the last projected frame starts moving and the room closes in
 * SHEETS  one sheet at a time, each sliding away to reveal the next beneath */
const ARRIVE_VH = 62;
const SHEET_VH = 92;
const TOTAL = ARRIVE_VH + SHEET_VH * TESTIMONIALS.length + 40;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t: number) => t * t * (3 - 2 * t);

export function TestimonialsSequence() {
  const stage = useStage();
  const reduced = usePrefersReducedMotion();

  if (reduced) return <TestimonialsStatic />;
  if (stage === null) return <div className="about-hold" aria-hidden="true" />;
  return <TestimonialsScene touch={stage === "touch"} />;
}

/**
 * 08 — TESTIMONIALS, as evidence rather than as cards.
 *
 * The client wall's last projected frame starts to move — the still becomes a
 * person speaking — and the rest of the room falls away until only the paper
 * is left. Each quote is a physical document from the archive: an email
 * printout, a call sheet, a note somebody signed. They are STACKED, and the
 * top one slides away to uncover the next.
 *
 * Desktop and touch share this scene rather than forking, because the physical
 * idea is identical at both sizes — a sheet of paper coming off a pile. What
 * differs is the geometry, and geometry is what CSS is for. Where the brief
 * asks for a genuinely different experience (the archive walk, the trophy
 * cabinet, the social reel) the components do fork; here it would be two
 * copies of the same idea.
 *
 * `audio` is undefined on every entry, so no voice control renders and no
 * waveform is drawn. Inventing a waveform for a recording that does not exist
 * would be fabricating evidence, which is exactly what this section is
 * pretending to show.
 */
function TestimonialsScene({ touch }: { touch: boolean }) {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const sheetRefs = useRef<(HTMLElement | null)[]>([]);
  const stillRefs = useRef<(HTMLElement | null)[]>([]);
  const headRef = useRef<HTMLDivElement>(null);

  const [active, setActive] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    if (!section || !pin) return;

    const state: number[] = [];

    const apply = (p: number) => {
      let arrive = 0;
      /** Continuous position through the pile. */
      let pos = 0;

      if (p < ARRIVE_VH) {
        arrive = smooth(clamp01(p / ARRIVE_VH));
        pos = 0;
      } else {
        arrive = 1;
        pos = Math.min(TESTIMONIALS.length - 1, (p - ARRIVE_VH) / SHEET_VH);
      }

      pin.style.setProperty("--arrive", String(Math.round(arrive * 100) / 100));

      for (let i = 0; i < TESTIMONIALS.length; i++) {
        const el = sheetRefs.current[i];
        if (!el) continue;

        /* d < 0 : still under the pile, waiting
           d = 0 : the sheet being read
           d > 0 : lifted off and travelling away */
        const d = pos - i;

        let y: number;
        let x: number;
        let rot: number;
        let scale: number;
        let op: number;

        if (d <= 0) {
          /* Underneath: further down the pile, set back and slightly lower.
             At d exactly 0 this MUST resolve to the reading position — no
             offset, no extra tilt — or the sheet you are meant to be reading
             sits half off the bottom of the screen, which is what it did. */
          const k = clamp01(-d);
          y = k * 34;
          x = 0;
          rot = -1.2 - k * 2.2;
          scale = 1 - k * 0.07;
          op = clamp01(1 - k * 1.6);
        } else {
          // Lifted: up and away from the reader, turning as paper does.
          const k = smooth(clamp01(d));
          y = -k * 84;
          x = k * 20;
          rot = -1.2 + k * 8;
          scale = 1 + k * 0.1;
          op = clamp01(1 - k * 1.3);
        }

        const key = Math.round((y * 1000 + x * 100 + rot * 10 + op) * 10);
        if (state[i] === key) continue;
        state[i] = key;

        gsap.set(el, {
          yPercent: y, xPercent: x, rotate: rot, scale, opacity: op,
          zIndex: 40 - i,
          force3D: true,
        });

        // The still beside the quote drifts at a different rate: it is further
        // away than the paper is.
        const still = stillRefs.current[i];
        if (still) {
          gsap.set(still, {
            yPercent: d <= 0 ? 8 : -d * 16,
            scale: 1.06 - clamp01(Math.abs(d)) * 0.04,
            opacity: clamp01(1 - Math.abs(d) * 1.1),
            force3D: true,
          });
        }
      }

      if (headRef.current) {
        headRef.current.style.opacity = String(
          Math.round(clamp01(arrive - Math.max(0, (pos - 2.4) / 1.2)) * 100) / 100,
        );
      }

      const n = Math.min(TESTIMONIALS.length - 1, Math.max(0, Math.round(pos)));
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
  }, [touch]);

  return (
    <section
      ref={sectionRef}
      id="testimonials"
      className="ts"
      style={{ height: `${100 + TOTAL}svh` }}
    >
      <div ref={pinRef} className="ts__pin">
        <div className="ts__room" aria-hidden="true" />
        <Atmosphere layer="far" />

        <div ref={headRef} className="ts__head">
          <p className="eyebrow ts__eyebrow">{TESTIMONIALS_COPY.eyebrow}</p>
          <h2 className="display ts__title">
            {TESTIMONIALS_COPY.heading.map((l) => <span key={l}>{l}</span>)}
          </h2>
        </div>

        {/* The pile. */}
        <div className="ts__pile">
          {TESTIMONIALS.map((t, i) => (
            <article
              key={t.id}
              ref={(el) => { sheetRefs.current[i] = el; }}
              className={`ts-sheet ts-sheet--${t.kind}`}
              aria-hidden={i !== active}
            >
              <header className="ts-sheet__head">
                <span className="hud-type">{docLabel(t.kind)}</span>
                <span className="hud-type ts-sheet__ref">
                  {String(i + 1).padStart(2, "0")} / {String(TESTIMONIALS.length).padStart(2, "0")}
                </span>
              </header>

              <blockquote className="ts-sheet__quote">
                <span aria-hidden="true" className="ts-sheet__mark">&ldquo;</span>
                {t.quote}
              </blockquote>

              <footer className="ts-sheet__foot">
                <span className="ts-sheet__name">{t.name}</span>
                <span className="hud-type ts-sheet__role">
                  {t.role} <i /> {t.company}
                </span>
                {/* Only rendered when a real recording exists. */}
                {t.audio ? (
                  <span className="hud-type ts-sheet__voice">▶ Play voice</span>
                ) : null}
              </footer>

              <span className="ts-sheet__scrawl" aria-hidden="true">approved</span>
              <span className="ts-sheet__punch" aria-hidden="true" />
              <span className="ts-sheet__punch ts-sheet__punch--2" aria-hidden="true" />
            </article>
          ))}
        </div>

        {/* The job each quote is about, pinned beside the paper. */}
        <div className="ts__stills" aria-hidden="true">
          {TESTIMONIALS.map((t, i) => (
            <span
              key={t.id}
              ref={(el) => { stillRefs.current[i] = el; }}
              className="ts-still"
              style={{ zIndex: 20 - i }}
            >
              <img src={t.src} alt="" loading="lazy" decoding="async" />
            </span>
          ))}
        </div>

        <Atmosphere layer="near" />

        <ol className="ts__marks" aria-hidden="true">
          {TESTIMONIALS.map((t, i) => (
            <li key={t.id} data-active={i === active} />
          ))}
        </ol>
      </div>
    </section>
  );
}

function docLabel(kind: string) {
  switch (kind) {
    case "callsheet": return "Call sheet · annotation";
    case "email": return "Email · extract";
    case "signed": return "Signed note";
    default: return "Production note";
  }
}
