"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { CLIENTS, CLIENTS_COPY, ROSTER } from "@/data/clients";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * CLIENTS, ON A PHONE — a vertical wall of brands.
 *
 * No grid. One mark at a time, projected large enough to be the only thing on
 * the glass, with the project it belongs to bleeding through the wall behind
 * it as the light passes. Then the camera pulls back and the rest of the
 * roster arrives at once, which is the beat that says "and these too".
 */
export function ClientsMobile() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".cm-slot").forEach((el) => {
        const mark = el.querySelector<HTMLElement>(".cm-slot__mark");
        const slide = el.querySelector<HTMLElement>(".cm-slot__slide");
        const meta = el.querySelector<HTMLElement>(".cm-slot__meta");

        gsap.timeline({
          scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.7 },
        })
          // The beam sweeps up the slot.
          .fromTo(el,
            { "--sweep": "12%" } as gsap.TweenVars,
            { "--sweep": "88%", ease: "none", duration: 1 } as gsap.TweenVars, 0)
          // The mark burns in, holds, and burns out.
          .fromTo(mark,
            { opacity: 0.06, scale: 1.1, filter: "blur(7px)" },
            { opacity: 1, scale: 1, filter: "blur(0px)", ease: "none", duration: 0.42 }, 0)
          .to(mark,
            { opacity: 0.06, scale: 0.96, filter: "blur(6px)", ease: "none", duration: 0.42 }, 0.58)
          // The work behind it only shows while the mark is live.
          .fromTo(slide,
            { opacity: 0, scale: 1.16 },
            { opacity: 0.5, scale: 1.02, ease: "none", duration: 0.42 }, 0.04)
          .to(slide, { opacity: 0, scale: 0.98, ease: "none", duration: 0.4 }, 0.6);

        if (meta) {
          gsap.fromTo(meta,
            { opacity: 0, y: 14 },
            {
              opacity: 1, y: 0, ease: "power2.out",
              scrollTrigger: { trigger: el, start: "top 62%", end: "top 34%", scrub: 0.5 },
            });
        }
      });

      gsap.fromTo(".cm-roster span",
        { opacity: 0, y: 12 },
        {
          opacity: 0.5, y: 0, ease: "power2.out", stagger: 0.02,
          scrollTrigger: { trigger: ".cm-roster", start: "top 84%", end: "top 40%", scrub: 0.6 },
        });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={rootRef} id="clients" className="cm">
      <div className="cm__head">
        <p className="eyebrow cm__eyebrow">{CLIENTS_COPY.eyebrow}</p>
        <h2 className="display cm__title">
          {CLIENTS_COPY.heading.map((l) => <span key={l}>{l}</span>)}
        </h2>
        <p className="cm__body">{CLIENTS_COPY.body}</p>
      </div>

      {CLIENTS.map((c) => (
        <div key={c.id} className="cm-slot">
          <span className="cm-slot__slide" aria-hidden="true">
            <img src={c.src} alt="" loading="lazy" decoding="async" />
          </span>
          <span className="cm-slot__mark">
            {c.logo ? (
              <img src={c.logo} alt={c.name} loading="lazy" />
            ) : (
              <span className="cm-slot__word">{c.name}</span>
            )}
          </span>
          <span className="cm-slot__meta hud-type">
            {c.project} <i /> {c.year}
          </span>
        </div>
      ))}

      <div className="cm-roster" aria-hidden="true">
        {ROSTER.map((r) => <span key={r}>{r}</span>)}
      </div>
    </section>
  );
}
