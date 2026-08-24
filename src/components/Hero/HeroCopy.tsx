"use client";

import { HERO } from "@/data/hero";

/**
 * The claim, in two grid areas rather than one block.
 *
 * Splitting it lets the MONITOR sit between the headline and the buttons on
 * mobile, so the camera metaphor lands in the first viewport instead of being
 * pushed under a stack of copy. On desktop the two halves rejoin in the left
 * column and the split is invisible.
 *
 * Both carry `.hero-copy`, which is what the timeline animates — a class, not
 * a ref, precisely because this is two nodes.
 */
export function HeroCopy() {
  return (
    <>
      <div className="hero-copy hero-copy--head">
        <p className="eyebrow flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold/70" />
          {HERO.eyebrow}
        </p>

        <h1 className="display mt-5 text-bone [font-size:clamp(2.4rem,7.2vw,6.5rem)]">
          {HERO.headline.map((line, i) => (
            <span key={i} className="block">
              {line.map((word, j) => (
                <span key={j} className={word.accent ? "text-gold" : undefined}>
                  {word.text}
                  {j < line.length - 1 ? " " : ""}
                </span>
              ))}
            </span>
          ))}
        </h1>
      </div>

      <div className="hero-copy hero-copy--cta">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <a href={HERO.primaryCta.href} className="btn btn--gold">
            {HERO.primaryCta.label}
            <span className="btn__arrow" aria-hidden="true">
              →
            </span>
          </a>
          <a href={HERO.secondaryCta.href} className="btn btn--ghost group">
            <span
              className="grid h-7 w-7 place-items-center rounded-full border border-bone/30 text-[9px] transition-colors duration-500 group-hover:border-gold group-hover:text-gold"
              aria-hidden="true"
            >
              ▶
            </span>
            {HERO.secondaryCta.label}
          </a>
        </div>
      </div>
    </>
  );
}
