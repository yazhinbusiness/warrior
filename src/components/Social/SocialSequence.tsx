"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { Atmosphere } from "@/components/ui/Atmosphere";
import { Shutter } from "@/components/ui/Shutter";
import { POSTS, SOCIAL_COPY, type Post } from "@/data/social";
import { CONTACT } from "@/lib/constants";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useStage } from "@/hooks/useStage";

import { SocialMobile } from "./SocialMobile";
import { SocialStatic } from "./SocialStatic";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* SHUT   the shutter closes on the testimonial and holds black
 * SHEET  it opens on the contact sheet, which tracks sideways
 * RUSH   the sheet accelerates into a blur and the shutter closes again */
const SHUT_VH = 60;
const SHEET_VH = 240;
const RUSH_VH = 74;

const SHEET_START = SHUT_VH;
const RUSH_START = SHEET_START + SHEET_VH;
const TOTAL = RUSH_START + RUSH_VH;

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t: number) => t * t * (3 - 2 * t);

export function SocialSequence() {
  const stage = useStage();
  const reduced = usePrefersReducedMotion();

  if (reduced) return <SocialStatic />;
  if (stage === null) return <div className="about-hold" aria-hidden="true" />;
  return stage === "touch" ? <SocialMobile /> : <SocialDesktop />;
}

/**
 * 09 — SOCIAL, as a contact sheet on a light table.
 *
 * The shutter is the only hard cut in the back half of the site, and it is
 * earned: everything up to here has been one continuous move through one
 * building, and this is the moment the film leaves it. Black for a beat, a
 * click, and we are somewhere with a completely different pulse.
 *
 * The sheet itself tracks sideways under the camera. Posts are stills, muted
 * loops, phone verticals and strips at different sizes — the shape of a real
 * feed rather than a grid of equal squares.
 */
function SocialDesktop() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const shutRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Post | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const pin = pinRef.current;
    const sheet = sheetRef.current;
    if (!section || !pin || !sheet) return;

    const measured = { travel: 0 };
    const measure = () => {
      // How far the sheet has to move for its right edge to reach the right
      // edge of the pin. Measured, not guessed, so it works at any width.
      measured.travel = Math.max(0, sheet.scrollWidth - pin.clientWidth);
    };

    const apply = (p: number) => {
      let close = 0;
      let x = 0;
      let blur = 0;
      let head = 0;

      if (p < SHEET_START) {
        /* The blades come in, hold, and start to open. */
        const t = clamp01(p / SHUT_VH);
        close = t < 0.5 ? smooth(t / 0.5) : 1 - smooth(clamp01((t - 0.72) / 0.28));
      } else if (p < RUSH_START) {
        const t = clamp01((p - SHEET_START) / SHEET_VH);
        x = -measured.travel * t;
        head = smooth(clamp01(t / 0.12)) * (1 - smooth(clamp01((t - 0.86) / 0.14)));
      } else {
        /* Everything accelerates, smears, and the shutter takes it. */
        const t = clamp01((p - RUSH_START) / RUSH_VH);
        const a = smooth(clamp01(t / 0.62));
        x = -measured.travel * (1 + a * 0.5);
        blur = a * 16;
        close = smooth(clamp01((t - 0.42) / 0.58));
      }

      pin.style.setProperty("--close", String(Math.round(close * 100) / 100));
      gsap.set(sheet, { x, filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none", force3D: true });
      if (headRef.current) headRef.current.style.opacity = String(Math.round(head * 100) / 100);
    };

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        pin,
        scrub: 1,
        onRefreshInit: measure,
        onRefresh: (self) => { measure(); apply(self.progress * TOTAL); },
        onUpdate: (self) => apply(self.progress * TOTAL),
      });
      measure();
      apply(st.progress * TOTAL);
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, close]);

  return (
    <section
      ref={sectionRef}
      id="social"
      className="so"
      style={{ height: `${100 + TOTAL}svh` }}
    >
      <div ref={pinRef} className="so__pin">
        <div className="so__room" aria-hidden="true" />
        <Atmosphere layer="far" />

        <div ref={headRef} className="so__head">
          <p className="eyebrow so__eyebrow">{SOCIAL_COPY.eyebrow}</p>
          <h2 className="display so__title">
            {SOCIAL_COPY.heading.map((l) => <span key={l}>{l}</span>)}
          </h2>
          <p className="so__body">{SOCIAL_COPY.body}</p>
        </div>

        {/* The sheet. Tracks sideways under the camera. */}
        <div ref={sheetRef} className="so-sheet">
          {POSTS.map((post) => (
            <button
              key={post.id}
              type="button"
              className={`so-cell so-cell--${post.kind}`}
              style={{ gridColumn: `span ${post.span}`, gridRow: `span ${post.rows}` }}
              onClick={() => setOpen(post)}
            >
              <span className="so-cell__media">
                <img src={post.src} alt="" loading="lazy" decoding="async" />
                {post.kind === "clip" || post.kind === "vertical" ? (
                  <span className="so-cell__play" aria-hidden="true" />
                ) : null}
              </span>
              <span className="so-cell__cap hud-type">{post.caption}</span>
              <span className="sr-only">Open {post.caption}</span>
            </button>
          ))}
        </div>

        <Atmosphere layer="near" />

        <a
          className="so__follow hud-type"
          href={CONTACT.instagram}
          target="_blank"
          rel="noreferrer noopener"
        >
          <span className="so__follow-dot" aria-hidden="true" />
          {SOCIAL_COPY.follow}
        </a>

        {/* The blades. */}
        <Shutter ref={shutRef} />
      </div>

      {/* The lightbox, in the same room rather than in a white modal. */}
      {open ? (
        <div className="so-box" role="dialog" aria-modal="true" aria-label={open.caption}>
          <button type="button" className="so-box__scrim" onClick={close} aria-label="Close" />
          <div className="so-box__panel">
            <span className="so-box__media">
              <img src={open.src} alt="" decoding="async" />
            </span>
            <div className="so-box__meta">
              <p className="hud-type so-box__kind">{open.kind}</p>
              <h3 className="display so-box__title">{open.caption}</h3>
              <p className="so-box__note">{open.note}</p>
              {/* Rendered only when the real record exists. */}
              {open.date ? <p className="hud-type so-box__date">{open.date}</p> : null}
              {open.href ? (
                <a className="hud-type so-box__link" href={open.href} target="_blank" rel="noreferrer noopener">
                  View post →
                </a>
              ) : null}
              <button type="button" className="hud-type so-box__close" onClick={close}>
                × Close
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
