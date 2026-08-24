"use client";

import { forwardRef } from "react";

import { ABOUT_COPY, AWALL, MEMORIES, SCRAPS } from "@/data/about";

interface WallProps {
  /** One per memory, so the camera can dim and defocus them individually. */
  frameRefs: React.MutableRefObject<(HTMLElement | null)[]>;
}

/**
 * THE ARCHIVE WALL.
 *
 * Where the storyboard wall was paper pinned to cork, this is plaster with
 * things hung on it — framed prints, contact sheets, lighting diagrams, notes
 * somebody wrote at four in the morning. Same coordinate space idea, same
 * single-transform camera, deliberately different material so the two walls
 * read as two walls in one building rather than the same wall twice.
 *
 * The wordmark is PAINTED ON THE WALL, not typeset over it: it sits in the
 * wall's own coordinate space, scales with the camera, and is discovered by the
 * light sweep rather than faded in. That is the difference between a title in
 * a room and a title on a web page.
 */
export const MemoryWall = forwardRef<HTMLDivElement, WallProps>(
  function MemoryWall({ frameRefs }, ref) {
    return (
      <div
        ref={ref}
        className="aw-wall"
        style={{ width: AWALL.w, height: AWALL.h }}
      >
        <div className="aw-wall__plaster" aria-hidden="true" />
        <div className="aw-wall__rail" aria-hidden="true" />

        {/* Stencilled straight onto the plaster, half-worn. */}
        <span className="aw-wall__mark" aria-hidden="true">
          {ABOUT_COPY.wallMark}
        </span>

        {/* Everything that is texture rather than content. */}
        {SCRAPS.map((s, i) => (
          <div
            key={i}
            className={`aw-scrap aw-scrap--${s.kind}`}
            style={{
              left: s.x,
              top: s.y,
              width: s.w,
              transform: `translate(-50%, -50%) rotate(${s.rot}deg)`,
            }}
            aria-hidden="true"
          >
            {s.src ? <img src={s.src} alt="" loading="lazy" decoding="async" /> : null}
            {s.text ? <em>{s.text}</em> : null}
            {s.kind === "diagram" ? <Diagram /> : null}
          </div>
        ))}

        {/* The memories themselves. */}
        {MEMORIES.map((m, i) => (
          <figure
            key={m.id}
            ref={(el) => { frameRefs.current[i] = el; }}
            className={`aw-mem${m.tall ? " aw-mem--tall" : ""}`}
            style={{
              left: m.x,
              top: m.y,
              width: m.w,
              height: m.h,
              transform: `translate(-50%, -50%) rotate(${m.rot}deg)`,
            }}
          >
            <span className="aw-mem__hook" aria-hidden="true" />
            <span className="aw-mem__plate">
              <img src={m.src} alt={m.label} loading="lazy" decoding="async" />
              <i className="aw-mem__glaze" aria-hidden="true" />
            </span>
            <figcaption className="aw-mem__cap">
              <span className="aw-mem__year hud-type">{m.year}</span>
              <span className="aw-mem__label">{m.label}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    );
  },
);

/** A gaffer's plan, scribbled and pinned up. Pure texture. */
function Diagram() {
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true">
      <g>
        <circle cx="60" cy="50" r="9" />
        <rect x="14" y="18" width="20" height="12" />
        <path d="M34 26 L50 44" />
        <rect x="86" y="20" width="20" height="12" />
        <path d="M86 28 L70 46" />
        <rect x="50" y="74" width="22" height="10" />
        <path d="M61 74 L61 60" />
      </g>
    </svg>
  );
}
