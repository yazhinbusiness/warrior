"use client";

import { useEffect, useState } from "react";

/**
 * Tracks `prefers-reduced-motion` and keeps tracking it — users can flip the OS
 * setting mid-session and the page should respond without a reload.
 *
 * Returns `false` on the server and the first client paint so SSR markup is
 * stable; the effect corrects it before anything animates.
 */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return reduced;
}
