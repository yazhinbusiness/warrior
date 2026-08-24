"use client";

import { forwardRef } from "react";

import { SERVICES } from "@/data/services";

/**
 * Focus distances, in metres, as engraved on a 50mm barrel.
 *
 * These exist to make rotation VISIBLE. A knurl repeats every fraction of a
 * degree, so turning it produces a pixel-identical result — there has to be
 * something asymmetric on the ring or the motion cannot be seen at all.
 */
const FOCUS_SCALE = ["∞", "15", "10", "7", "5", "4", "3", "2.5", "2", "1.5", "1.2", "1"];
const SCALE_STEP = 360 / FOCUS_SCALE.length;

interface LensAssemblyProps {
  /** The front element. The travelling monitor is clipped into exactly this. */
  glassRef?: React.RefObject<HTMLDivElement | null>;
  /** The knurled focus ring — turns clockwise with scroll. */
  ringRef?: React.RefObject<HTMLDivElement | null>;
  active: number;
}

interface LensChromeProps {
  /** Fill of the player's progress bar, 0–1 across the active service. */
  barRef?: React.RefObject<HTMLSpanElement | null>;
  /** Elapsed readout on the player chrome. */
  timeRef?: React.RefObject<HTMLSpanElement | null>;
  active: number;
}

/**
 * THE LENS.
 *
 * Seen three-quarter on, the way it sits on the rig — so the front element is
 * an ellipse, not a circle, and the whole assembly is tilted a few degrees off
 * axis. That angle is most of what makes it read as a photographed object
 * rather than a diagram.
 *
 * Drawn rather than photographed because it scales, tilts and turns, and a
 * bitmap barrel would fall apart doing any of it.
 *
 * The glass is deliberately EMPTY. The monitor from the hero flies into it and
 * is clipped to this ellipse — the rectangle becomes the front element. That is
 * the "screen to camera" moment, and it only works because it is still the one
 * original element that has been travelling since the first scroll.
 */
export const LensAssembly = forwardRef<HTMLDivElement, LensAssemblyProps>(
  function LensAssembly({ glassRef, ringRef, active }, ref) {
    const s = SERVICES[Math.max(0, Math.min(active, SERVICES.length - 1))];

    return (
      <div ref={ref} className="lens">
        {/* Outer barrel: the machined front ring. */}
        <div className="lens__barrel" aria-hidden="true">
          <span className="lens__barrel-hi" />
        </div>

        {/* Inner step down to the glass. Painted BEFORE the focus ring so the
            ring's scale engravings sit on top of it rather than under. */}
        <div className="lens__inner" aria-hidden="true" />

        {/* Focus ring. Knurled, scaled, and the thing that turns on scroll. */}
        <div ref={ringRef} className="lens__focus" aria-hidden="true">
          <span className="lens__knurl" />

          {/* preserveAspectRatio="none" on purpose: the barrel is an ellipse, so the
                scale has to be one too. Fitting a circle inside it leaves the
                numerals overlapping the picture at the sides. The 5% horizontal
                stretch this introduces is invisible on engraved numerals. */}
          <svg className="lens__scale" viewBox="0 0 400 400" preserveAspectRatio="none">
            {FOCUS_SCALE.map((m, i) => (
              <g key={m} transform={`rotate(${i * SCALE_STEP} 200 200)`}>
                {/* Ticks ride the outer edge of the ring and the numerals sit
                    just inboard of them. Both have to stay OUTSIDE the glass,
                    which paints over the barrel — anything further in simply
                    disappears behind the front element. */}
                <rect x="199.1" y="7" width="1.8" height="13" className="lens__tick" />
                <text x="200" y="34" textAnchor="middle" className="lens__scale-num">
                  {m}
                </text>
                {/* Half-stop mark between each pair of majors. */}
                <g transform={`rotate(${SCALE_STEP / 2} 200 200)`}>
                  <rect x="199.5" y="9" width="1" height="8" className="lens__tick lens__tick--minor" />
                </g>
              </g>
            ))}
          </svg>

          {/* Grip notch — one asymmetric feature so the turn reads instantly. */}
          <span className="lens__notch" />
        </div>

        {/* Fixed engraving, as marked on a real prime. */}
        <span className="lens__engrave lens__engrave--top hud-type">
          {s.reading} / 50mm
        </span>
        <span className="lens__engrave lens__engrave--bottom hud-type">Cine Lens</span>

        {/* The front element. Empty by design — the monitor lands here. */}
        <div ref={glassRef} className="lens__glass">
          <span className="lens__coating" aria-hidden="true" />
          <span className="lens__flare" aria-hidden="true" />

        </div>

        {/* Anchor the list's connector line runs to. */}
        <span className="lens__anchor" aria-hidden="true" />
      </div>
    );
  },
);


/**
 * The player chrome that floats on the glass.
 *
 * A separate root from the lens on purpose. The travelling picture is clipped
 * into the glass and stacks ABOVE the barrel, so anything meant to read as an
 * overlay ON the picture cannot live inside the barrel's stacking context —
 * it has to be its own layer, sharing the lens's geometry.
 */
export const LensChrome = forwardRef<HTMLDivElement, LensChromeProps>(
  function LensChrome({ barRef, timeRef, active }, ref) {
    const s = SERVICES[Math.max(0, Math.min(active, SERVICES.length - 1))];
    const mins = (t: number) =>
      `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

    return (
      <div ref={ref} className="lens lens--chrome" aria-hidden="true">
        <div className="lens__player">
          <div className="lens__player-head">
            <p className="lens__player-title hud-type">{s.title}</p>
            <p className="lens__player-count hud-type">
              {s.index} / {String(SERVICES.length).padStart(2, "0")}
            </p>
          </div>

          <div className="lens__player-foot">
            <span className="lens__play" />
            <span ref={timeRef} className="lens__player-time hud-type">
              {mins(0)}
            </span>
            <span className="lens__track">
              <span ref={barRef} className="lens__track-fill" />
            </span>
            <span className="lens__player-time hud-type">{mins(s.duration)}</span>
            <span className="lens__expand" />
          </div>
        </div>
      </div>
    );
  },
);
