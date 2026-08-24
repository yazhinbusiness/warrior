"use client";

import { useEffect, useState } from "react";

/**
 * SSR-safe media query subscription.
 *
 * Always returns `false` until mounted, so server and client markup agree.
 * Guard layout decisions on this, never on `window.innerWidth` read during
 * render.
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);

  return matches;
}
