"use client";

import { forwardRef } from "react";

import { SERVICES, SERVICES_INTRO } from "@/data/services";

interface ServicePanelProps {
  active: number;
  /** Jump the reel to a given service. Wired to the arrows and the next-row. */
  onGo?: (index: number) => void;
}

/**
 * The left column on desktop; the frame around the lens on mobile.
 *
 * ONE SERVICE AT A TIME is the rule the whole panel is built on — the inactive
 * rows drop right back so the active one is the only thing competing with the
 * picture. The list is the selector; the lens is the answer.
 */
export const ServicePanel = forwardRef<HTMLDivElement, ServicePanelProps>(
  function ServicePanel({ active, onGo }, ref) {
    const i = Math.max(0, Math.min(active, SERVICES.length - 1));
    const s = SERVICES[i];
    const next = SERVICES[(i + 1) % SERVICES.length];

    return (
      <div ref={ref} className="svc">
        {/* ---- Heading. On mobile this sits above the lens. ---- */}
        <div className="svc__head">
          <p className="eyebrow svc__eyebrow">{SERVICES_INTRO.eyebrow}</p>
          <h2 className="display svc__title">
            {SERVICES_INTRO.heading.map((line) => (
              <span key={line} className="svc__title-line">
                {line}
              </span>
            ))}
          </h2>

          {/* Mobile carries the position and the active title up here, because
              the list itself is collapsed to a single next-row below. */}
          <p className="svc__count hud-type">
            {s.index} / {String(SERVICES.length).padStart(2, "0")}
          </p>
          <p className="svc__now display">{s.title}</p>
        </div>

        {/* ---- The index. Desktop only. ---- */}
        <ol className="svc__list">
          {SERVICES.map((x, n) => (
            <li key={x.id} data-active={n === i}>
              <button type="button" onClick={() => onGo?.(n)}>
                <span className="svc__num hud-type">{x.index}</span>
                <span className="svc__label display">{x.title}</span>
              </button>
              <span className="svc__lead" aria-hidden="true" />
            </li>
          ))}
        </ol>

        {/* Grouped so mobile can push the whole block below the lens while
            desktop keeps it flowing under the index. */}
        <div className="svc__bottom">
          <p key={s.id} className="svc__copy">
            {s.copy}
          </p>

          <div className="svc__foot">
          <p className="svc__cue hud-type">
            <span className="svc__cue-desktop">{SERVICES_INTRO.cue}</span>
            <span className="svc__cue-mobile">{SERVICES_INTRO.cueMobile}</span>
            <span className="svc__cue-line" aria-hidden="true" />
          </p>

          {/* Desktop: step through the reel by hand. */}
          <div className="svc__arrows">
            <button
              type="button"
              aria-label="Previous service"
              onClick={() => onGo?.((i - 1 + SERVICES.length) % SERVICES.length)}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next service"
              onClick={() => onGo?.((i + 1) % SERVICES.length)}
            >
              →
            </button>
          </div>
          </div>

          {/* Mobile: the whole list collapses to "what's next". */}
          <button
            type="button"
            className="svc__next"
            onClick={() => onGo?.((i + 1) % SERVICES.length)}
          >
            <span className="svc__num hud-type">{next.index}</span>
            <span className="svc__label display">{next.title}</span>
            <span className="svc__chev" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  },
);
