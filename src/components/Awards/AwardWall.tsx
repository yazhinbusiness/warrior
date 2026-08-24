"use client";

import { forwardRef } from "react";

import { AWALL2, AWARDS, HUNG } from "@/data/awards";

interface Props {
  awardRefs: React.MutableRefObject<(HTMLElement | null)[]>;
  /** The frame the section opens inside — the photograph About handed over. */
  openRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * THE AWARD WALL.
 *
 * A private room rather than a trophy shelf: metal, glass, printed paper and
 * framed stills hung at different heights on the same dark plaster. The
 * objects are DRAWN, not photographed — a trophy is a shape catching a
 * spotlight, and a shape lit properly reads as metal where a stock photo of
 * somebody else's trophy reads as a lie.
 *
 * The first object on the wall is the photograph the previous section pushed
 * into, still monochrome, still edged in gold. The camera starts inside it and
 * pulls back until the frame around it is visible — which is the whole
 * transition, done with geometry rather than a crossfade.
 */
export const AwardWall = forwardRef<HTMLDivElement, Props>(
  function AwardWall({ awardRefs, openRef }, ref) {
    return (
      <div
        ref={ref}
        className="ar-wall"
        style={{ width: AWALL2.w, height: AWALL2.h }}
      >
        <div className="ar-wall__plaster" aria-hidden="true" />

        {/* Hung work, filling the room around the awards. */}
        {HUNG.map((h, i) => (
          <div
            key={i}
            className={`ar-hung${h.plaque ? " ar-hung--plaque" : ""}`}
            style={{
              left: h.x,
              top: h.y,
              width: h.w,
              transform: `translate(-50%, -50%) rotate(${h.rot}deg)`,
            }}
            aria-hidden="true"
          >
            {h.src ? <img src={h.src} alt="" loading="lazy" decoding="async" /> : null}
            {h.plaque ? <em>{h.plaque}</em> : null}
          </div>
        ))}

        {/* THE HANDOVER FRAME. The photograph About ended on, hanging here. */}
        <div ref={openRef} className="ar-open" aria-hidden="true">
          <span className="ar-open__print">
            <img src="/images/work-04-digital.jpg" alt="" decoding="async" />
          </span>
        </div>

        {/* The awards themselves. */}
        {AWARDS.map((a, i) => (
          <figure
            key={a.id}
            ref={(el) => { awardRefs.current[i] = el; }}
            className={`ar-award ar-award--${a.kind}`}
            style={{
              left: a.x,
              top: a.y,
              width: a.w,
              height: a.h,
              transform: `translate(-50%, -50%) rotate(${a.rot}deg)`,
            }}
          >
            <span className="ar-award__object">
              {a.kind === "trophy" ? <Trophy /> : null}
              {a.kind === "plaque" ? <Plaque title={a.title} year={a.year} /> : null}
              {a.kind === "plate" ? <Plate title={a.title} year={a.year} /> : null}
              {(a.kind === "certificate" || a.kind === "poster") && a.src ? (
                <span className="ar-award__print">
                  <img src={a.src} alt="" loading="lazy" decoding="async" />
                  <i className="ar-award__mat" />
                </span>
              ) : null}
              <i className="ar-award__spill" aria-hidden="true" />
            </span>

            <figcaption className="ar-award__cap">
              <span className="hud-type ar-award__year">{a.year}</span>
              <span className="ar-award__title">{a.title}</span>
              <span className="hud-type ar-award__body">{a.body}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    );
  },
);

/* --- The objects, drawn ---------------------------------------------------
   Metal is a gradient with a hard specular on the lit side and almost nothing
   on the other. That, plus a real shadow underneath, is the whole trick. */

function Trophy() {
  return (
    <svg viewBox="0 0 200 320" className="ar-obj" aria-hidden="true">
      <g className="ar-obj__metal">
        {/* base */}
        <path d="M56 300 h88 l-8 -26 h-72 z" />
        <rect x="66" y="256" width="68" height="20" rx="2" />
        {/* stem */}
        <path d="M92 256 h16 v-52 h-16 z" />
        {/* bowl */}
        <path d="M56 96 h88 c0 62 -20 108 -44 108 s-44 -46 -44 -108 z" />
        {/* handles */}
        <path d="M56 108 c-26 0 -34 22 -34 38 s12 30 30 30" />
        <path d="M144 108 c26 0 34 22 34 38 s-12 30 -30 30" />
        {/* lip */}
        <rect x="50" y="86" width="100" height="14" rx="3" />
      </g>
      <g className="ar-obj__spec">
        <path d="M76 100 c2 44 8 76 18 92 c-16 -10 -26 -50 -26 -92 z" />
        <rect x="92" y="204" width="6" height="52" />
      </g>
    </svg>
  );
}

function Plaque({ title, year }: { title: string; year: string }) {
  return (
    <span className="ar-plaque">
      <span className="ar-plaque__disc" aria-hidden="true" />
      <span className="ar-plaque__text">
        <em>{title}</em>
        <i>{year}</i>
      </span>
    </span>
  );
}

function Plate({ title, year }: { title: string; year: string }) {
  return (
    <span className="ar-plate">
      <span className="ar-plate__engrave">
        <em>{title}</em>
        <i>{year}</i>
      </span>
    </span>
  );
}
