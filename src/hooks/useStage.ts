"use client";

import { useEffect, useState } from "react";

import { LG_QUERY } from "@/lib/constants";

export type Stage = "desktop" | "touch";

/**
 * WHICH FILM ARE WE SHOWING?
 *
 * The back half of this site is not one layout with breakpoints — it is two
 * separately directed experiences, and a section has to pick one before it
 * builds a timeline. So this returns `null` until the browser has answered,
 * and callers render nothing until it has.
 *
 * That single null frame is deliberate. The alternative is guessing "touch" on
 * the server and swapping on hydration, which on a desktop means building a
 * vertical scroll scene, tearing it down and building a camera — a visible
 * lurch and a wasted ScrollTrigger refresh. Every one of these sections opens
 * on black anyway, so a frame of black costs nothing.
 */
export function useStage(): Stage | null {
  const [stage, setStage] = useState<Stage | null>(null);

  useEffect(() => {
    const mq = window.matchMedia(LG_QUERY);
    const update = () => setStage(mq.matches ? "desktop" : "touch");
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return stage;
}
