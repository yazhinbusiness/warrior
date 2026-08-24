"use client";

import { forwardRef } from "react";

/**
 * A CINEMA SHUTTER.
 *
 * Two blades that close on the frame from top and bottom, hold black, and open
 * again. Not a fade: a fade is a dissolve between two shots, and what the brief
 * asks for here is the film physically stopping — the last thing the audience
 * sees is the blade edge, and the first thing after it is somewhere else
 * entirely.
 *
 * Driven by one custom property, `--close` (0 open, 1 shut), so the whole
 * mechanism is a function of scroll position and reverses exactly. The blades
 * overlap slightly at full close so no seam of the old scene survives in the
 * middle of the screen.
 */
export const Shutter = forwardRef<HTMLDivElement, { className?: string }>(
  function Shutter({ className = "" }, ref) {
    return (
      <div ref={ref} className={`shut ${className}`} aria-hidden="true">
        <span className="shut__blade shut__blade--top" />
        <span className="shut__blade shut__blade--bottom" />
        {/* The edge the light catches as the blade passes. */}
        <span className="shut__edge shut__edge--top" />
        <span className="shut__edge shut__edge--bottom" />
      </div>
    );
  },
);
