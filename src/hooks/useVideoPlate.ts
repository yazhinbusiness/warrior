"use client";

import { useEffect, type RefObject } from "react";

import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * Playback policy for a background video plate.
 *
 *  - plays only while it is actually on screen (an offscreen <video> still
 *    decodes frames and costs battery)
 *  - never plays at all under reduced motion — the poster frame stands in
 *  - swallows the autoplay rejection browsers throw before user interaction,
 *    which is expected rather than exceptional
 */
export function useVideoPlate(ref: RefObject<HTMLVideoElement | null>) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reduced) {
      el.pause();
      el.removeAttribute("autoplay");
      return;
    }

    const attempt = () => {
      const p = el.play();
      if (p && typeof p.catch === "function") p.catch(() => {});
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) attempt();
        else el.pause();
      },
      { threshold: 0.01 },
    );
    io.observe(el);

    // If the tab is hidden the frames are wasted entirely.
    const onVisibility = () => {
      if (document.hidden) el.pause();
      else attempt();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ref, reduced]);
}
