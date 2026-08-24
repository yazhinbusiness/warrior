"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { ABOUT_COPY, MEMORIES } from "@/data/about";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * ABOUT, ON A PHONE.
 *
 * Not the wall made small. A phone held in one hand is a torch, not a dolly:
 * you cannot track sideways across nine metres of plaster on a 390px screen and
 * have it mean anything. So the mobile archive is a walk THROUGH the dark
 * rather than along it — one tall photograph at a time, each one found by a
 * light that follows the scroll, with a fragment of the story between them.
 *
 * Every photograph is its own pinned beat, so the rhythm is
 *   find it → read it → lose it → find the next one
 * which is what walking through an archive with a torch actually feels like.
 * The light is a radial gradient positioned from scroll progress, so it
 * reverses exactly on the way back up.
 */
export function AboutMobile() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const beats = gsap.utils.toArray<HTMLElement>(".am-beat");

      beats.forEach((beat, i) => {
        const plate = beat.querySelector<HTMLElement>(".am-beat__plate");
        const img = beat.querySelector<HTMLElement>("img");
        const cap = beat.querySelector<HTMLElement>(".am-beat__cap");
        const torch = beat.querySelector<HTMLElement>(".am-beat__torch");

        /* The photograph rises out of the dark as it enters and sinks back as
           it leaves — one scrubbed timeline per beat rather than a trigger, so
           scrolling back up unwinds it exactly. */
        gsap.timeline({
          scrollTrigger: {
            trigger: beat,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.8,
          },
        })
          // The torch sweeps down the plate as it passes.
          .fromTo(torch,
            { "--torch-y": "8%", opacity: 0 } as gsap.TweenVars,
            { "--torch-y": "94%", opacity: 1, ease: "none", duration: 1 } as gsap.TweenVars, 0)
          // Slow inner drift: the picture is further away than its frame.
          .fromTo(img,
            { yPercent: -7, scale: 1.14 },
            { yPercent: 7, scale: 1.02, ease: "none", duration: 1 }, 0)
          // The plate itself lifts, holds, and settles back.
          .fromTo(plate,
            { yPercent: 9, rotate: i % 2 ? -1.4 : 1.2, filter: "brightness(0.28)" },
            { yPercent: 0, rotate: 0, filter: "brightness(1)", ease: "none", duration: 0.5 }, 0)
          .to(plate,
            { yPercent: -9, rotate: i % 2 ? 1.1 : -1.3, filter: "brightness(0.3)", ease: "none", duration: 0.5 }, 0.5);

        if (cap) {
          gsap.fromTo(cap,
            { opacity: 0, y: 22 },
            {
              opacity: 1, y: 0, ease: "power2.out",
              scrollTrigger: {
                trigger: beat, start: "top 68%", end: "top 34%", scrub: 0.6,
              },
            });
        }
      });

      // The fragments between the photographs arrive as the torch reaches them.
      gsap.utils.toArray<HTMLElement>(".am-frag").forEach((frag) => {
        gsap.fromTo(frag,
          { opacity: 0.12, y: 26 },
          {
            opacity: 1, y: 0, ease: "power2.out",
            scrollTrigger: {
              trigger: frag, start: "top 88%", end: "top 46%", scrub: 0.7,
            },
          });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={rootRef} id="about" className="am">
      <div className="am__head">
        <p className="eyebrow am__eyebrow">{ABOUT_COPY.eyebrow}</p>
        <h2 className="display am__title">
          {ABOUT_COPY.heading.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </h2>
        <p className="am__body">{ABOUT_COPY.body}</p>
        <p className="hud-type am__cue" aria-hidden="true">
          <i />
          Keep going — the lights are off in here
        </p>
      </div>

      {MEMORIES.map((m, i) => (
        <div key={m.id}>
          <figure className="am-beat">
            <div className="am-beat__plate">
              <img src={m.src} alt={m.label} loading="lazy" decoding="async" />
              <span className="am-beat__torch" aria-hidden="true" />
              <span className="am-beat__edge" aria-hidden="true" />
            </div>
            <figcaption className="am-beat__cap">
              <span className="hud-type am-beat__year">{m.year}</span>
              <span className="display am-beat__label">{m.label}</span>
            </figcaption>
          </figure>

          {/* A line of the story between one memory and the next. */}
          {i < MEMORIES.length - 1 ? (
            <p className="am-frag">{m.note}</p>
          ) : null}
        </div>
      ))}
    </section>
  );
}
