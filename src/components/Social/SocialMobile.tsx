"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { POSTS, SOCIAL_COPY } from "@/data/social";
import { CONTACT } from "@/lib/constants";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/**
 * SOCIAL, ON A PHONE — a vertical reel.
 *
 * A contact sheet is a desktop object: it exists so a person can compare many
 * frames at once, which a 390px screen cannot do. So the phone gets the thing
 * a phone is actually for — one post filling the glass, thumbed through one at
 * a time, with a progress rail down the edge.
 *
 * Deliberately NOT the sheet scaled down, and deliberately not a three-column
 * grid of thumbnails nobody can see.
 */
export function SocialMobile() {
  const rootRef = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();
  const [at, setAt] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".sm-post").forEach((el, i) => {
        const media = el.querySelector<HTMLElement>(".sm-post__media img");
        const cap = el.querySelector<HTMLElement>(".sm-post__cap");

        /* The frame behind the window drifts slower than the window does,
           which is what stops a full-bleed image feeling like wallpaper. */
        gsap.fromTo(media,
          { yPercent: -8, scale: 1.14 },
          {
            yPercent: 8, scale: 1.02, ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.7 },
          });

        gsap.fromTo(cap,
          { opacity: 0, y: 20 },
          {
            opacity: 1, y: 0, ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 70%", end: "top 38%", scrub: 0.6 },
          });

        ScrollTrigger.create({
          trigger: el,
          start: "top 55%",
          end: "bottom 45%",
          onToggle: (self) => self.isActive && setAt(i),
        });
      });
    }, rootRef);

    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={rootRef} id="social" className="sm">
      <div className="sm__head">
        <p className="eyebrow sm__eyebrow">{SOCIAL_COPY.eyebrow}</p>
        <h2 className="display sm__title">
          {SOCIAL_COPY.heading.map((l) => <span key={l}>{l}</span>)}
        </h2>
        <p className="sm__body">{SOCIAL_COPY.body}</p>
      </div>

      {/* Where we are in the reel. */}
      <div className="sm__rail" aria-hidden="true">
        {POSTS.map((p, i) => (
          <span key={p.id} data-on={i <= at} />
        ))}
      </div>

      {POSTS.map((p) => (
        <article key={p.id} className="sm-post">
          <div className="sm-post__media">
            <img src={p.src} alt="" loading="lazy" decoding="async" />
            <span className="sm-post__vig" aria-hidden="true" />
            {p.kind === "clip" || p.kind === "vertical" ? (
              <span className="sm-post__play" aria-hidden="true" />
            ) : null}
          </div>
          <div className="sm-post__cap">
            <p className="hud-type sm-post__kind">{p.kind}</p>
            <h3 className="display sm-post__title">{p.caption}</h3>
            <p className="sm-post__note">{p.note}</p>
          </div>
        </article>
      ))}

      <a
        className="sm__follow"
        href={CONTACT.instagram}
        target="_blank"
        rel="noreferrer noopener"
      >
        <span className="hud-type">{SOCIAL_COPY.follow}</span>
        <span className="sm__follow-arrow" aria-hidden="true">→</span>
      </a>
    </section>
  );
}
