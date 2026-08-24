"use client";

import { useMemo } from "react";

/**
 * Global film grain.
 *
 * An inline SVG feTurbulence encoded as a data URL — no network request, no
 * bitmap to ship, and it tiles seamlessly. Sits above the page on its own
 * compositor layer at very low opacity; on `overlay` blend it darkens the
 * shadows and lifts the highlights the way real stock does.
 */
export function FilmGrain() {
  const url = useMemo(() => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter><rect width="180" height="180" filter="url(#n)" opacity="0.9"/></svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
  }, []);

  return (
    <div
      className="grain"
      style={{ ["--grain-url" as string]: url }}
      aria-hidden="true"
    />
  );
}
