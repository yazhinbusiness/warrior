"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { AWARDS, AWARDS_COPY, TALLY } from "@/data/awards";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * AWARDS, ON A PHONE — a vertical cabinet.
 *
 * One object at a time, held in a spotlight, everything either side of it out
 * of focus. Then the figures arrive as full-screen title cards, because a
 * number that matters is a card in a film and a number that does not is a
 * statistic in a row of three.
 *
 * Each card is pinned for exactly its own height, which is what makes the
 * figures feel like cuts rather than like scrolling past a list.
 */
export function AwardsMobile() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      /* --- The cabinet --- */
      gsap.utils.toArray<HTMLElement>(".am-case").forEach((el, i) => {
        const obj = el.querySelector<HTMLElement>(".am-case__obj");
        const cap = el.querySelector<HTMLElement>(".am-case__cap");

        gsap.timeline({
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.7 },
        })
          // The spotlight passes over the object as it comes up the screen.
          .fromTo(el,
            { "--spot": "14%" } as gsap.TweenVars,
            { "--spot": "88%", ease: "none", duration: 1 } as gsap.TweenVars, 0)
          // Sharp only while it is in the light. Depth of field, on a phone.
          .fromTo(obj,
            { filter: "blur(9px) brightness(0.24)", scale: 0.88, yPercent: 8 },
            { filter: "blur(0px) brightness(1)", scale: 1, yPercent: 0, ease: "none", duration: 0.5 }, 0)
          .to(obj,
            { filter: "blur(9px) brightness(0.24)", scale: 0.9, yPercent: -8, ease: "none", duration: 0.5 }, 0.5);

        if (cap) {
          gsap.fromTo(cap,
            { opacity: 0, y: 18 },
            {
              opacity: 1, y: 0, ease: "power2.out",
              scrollTrigger: { trigger: el, start: "top 66%", end: "top 32%", scrub: 0.6 },
            });
        }
        void i;
      });

      /* --- The figures, as title cards --- */
      gsap.utils.toArray<HTMLElement>(".am-card").forEach((el) => {
        const fig = el.querySelector<HTMLElement>(".am-card__fig");
        const lab = el.querySelector<HTMLElement>(".am-card__lab");
        gsap.timeline({
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
        })
          .fromTo(fig,
            { opacity: 0, scale: 1.22, letterSpacing: "0.12em" },
            { opacity: 1, scale: 1, letterSpacing: "0em", ease: "none", duration: 0.5 }, 0)
          .to(fig, { opacity: 0, scale: 0.94, ease: "none", duration: 0.5 }, 0.5)
          .fromTo(lab,
            { opacity: 0, y: 16 },
            { opacity: 1, y: 0, ease: "none", duration: 0.5 }, 0.08)
          .to(lab, { opacity: 0, ease: "none", duration: 0.4 }, 0.6);
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={rootRef} id="awards" className="amc">
      <div className="amc__head">
        <p className="eyebrow amc__eyebrow">{AWARDS_COPY.eyebrow}</p>
        <h2 className="display amc__title">
          {AWARDS_COPY.heading.map((l) => <span key={l}>{l}</span>)}
        </h2>
        <p className="amc__body">{AWARDS_COPY.body}</p>
      </div>

      {AWARDS.map((a) => (
        <figure key={a.id} className="am-case">
          <div className="am-case__obj">
            <span className={`am-case__shape am-case__shape--${a.kind}`}>
              {a.src ? <img src={a.src} alt="" loading="lazy" decoding="async" /> : null}
              {/* Metal without a photograph. A plaque is a plate with words cut
                  into it — a blank slab is a placeholder, not an object. */}
              {!a.src ? (
                <span className="am-case__metal" aria-hidden="true">
                  {a.kind !== "trophy" ? (
                    <span className="am-case__engrave">
                      <em>{a.title}</em>
                      <i>{a.year}</i>
                    </span>
                  ) : null}
                </span>
              ) : null}
            </span>
          </div>
          <figcaption className="am-case__cap">
            <span className="hud-type am-case__year">{a.year}</span>
            <span className="display am-case__title">{a.title}</span>
            <span className="hud-type am-case__body">{a.body}</span>
          </figcaption>
        </figure>
      ))}

      {TALLY.map((t) => (
        <div key={t.label} className="am-card">
          <span className="display am-card__fig">{t.figure}</span>
          <span className="hud-type am-card__lab">{t.label}</span>
        </div>
      ))}
    </section>
  );
}
