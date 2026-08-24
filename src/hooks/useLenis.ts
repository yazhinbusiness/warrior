"use client";

import { useEffect, useRef } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Smooth scrolling, wired into GSAP's ticker.
 *
 * Two details that matter and are easy to get wrong:
 *
 *  1. Lenis is driven by `gsap.ticker`, not its own rAF loop. Two independent
 *     loops produce visible jitter in scrubbed animations because ScrollTrigger
 *     can read a scroll position that Lenis is midway through updating.
 *  2. `lagSmoothing(0)` stops GSAP from fast-forwarding after a long frame,
 *     which would otherwise make a scrubbed timeline jump.
 *
 * With reduced motion requested we skip Lenis entirely and hand scrolling back
 * to the browser — smoothing is itself motion.
 */
export function useLenis() {
  const lenisRef = useRef<Lenis | null>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      // Gentle exponential ease-out. Long tail, no rubber-band overshoot.
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      // Native touch scrolling on mobile: smoothing fights the OS and feels laggy.
      syncTouch: false,
    });
    lenisRef.current = lenis;

    // Exposed so scroll position can be driven deterministically from outside
    // React — the screenshot harness in tools/ uses it to park the timeline at
    // exact progress values, which is the only way to review choreography
    // frame by frame.
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reduced]);

  return lenisRef;
}
