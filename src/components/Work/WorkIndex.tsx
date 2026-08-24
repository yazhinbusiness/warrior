"use client";

import { forwardRef } from "react";

import { WORK } from "@/data/work";

/**
 * SELECTED WORK — the index down the left.
 *
 * Static by design: the list holds still while the right side changes, so the
 * viewer always knows where they are in the reel. Only the active state moves.
 *
 * On mobile it collapses to a single line — the current category and a progress
 * ladder — because six list items competing with full-bleed media on a 390px
 * screen is six things too many.
 */
interface WorkIndexProps {
  active: number;
}

export const WorkIndex = forwardRef<HTMLDivElement, WorkIndexProps>(
  function WorkIndex({ active }, ref) {
    const current = WORK[Math.max(0, Math.min(active, WORK.length - 1))];

    return (
      <div ref={ref} className="work-index">
        <div className="work-index__scrim" aria-hidden="true" />

        <div className="work-index__inner">
          <p className="eyebrow work-index__eyebrow">
            <span className="inline-block h-px w-6 bg-gold/70 align-middle" />
            Selected Work
          </p>

          {/* Desktop: the full index. */}
          <ol className="work-index__list">
            {WORK.map((item, i) => (
              <li key={item.id} data-active={i === active}>
                <span className="work-index__num hud-type">{item.index}</span>
                <span className="work-index__cat display">{item.category}</span>
                <span className="work-index__rule" aria-hidden="true" />
              </li>
            ))}
          </ol>

          {/* Mobile: one line, plus a ladder showing position in the reel. */}
          <div className="work-index__compact">
            <span className="work-index__num hud-type">{current.index}</span>
            <span className="work-index__cat display">{current.category}</span>
            <span className="work-index__ladder" aria-hidden="true">
              {WORK.map((item, i) => (
                <i key={item.id} data-active={i === active} />
              ))}
            </span>
          </div>

          <div className="work-index__meta">
            <p className="work-index__title display">{current.title}</p>
            <p className="hud-type work-index__client">
              {current.client} <span className="text-gold-dim">/</span> {current.year}
            </p>
          </div>
        </div>
      </div>
    );
  },
);
