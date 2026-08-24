"use client";

import { forwardRef, useRef } from "react";

import { PLATES } from "@/lib/constants";
import { useVideoPlate } from "@/hooks/useVideoPlate";
import type { TakePhase } from "@/hooks/useTakeCycle";

/**
 * REALITY — the working set behind the monitor.
 *
 * It answers to the shoot. When the camera rolls the lights come up and the
 * haze lifts; between takes the stage drops back to a work light. That
 * coupling is the whole reason the monitor makes sense: the room and the
 * picture are the same event, half a second apart.
 */
export const SetBackdrop = forwardRef<HTMLDivElement, { phase?: TakePhase }>(
  function SetBackdrop({ phase = "slate" }, ref) {
    const videoRef = useRef<HTMLVideoElement>(null);
    useVideoPlate(videoRef);

    return (
      <div ref={ref} className="set-backdrop" data-phase={phase}>
        <video
          ref={videoRef}
          className="set-backdrop__plate"
          poster={PLATES.set.poster}
          preload="auto"
          muted
          loop
          playsInline
          autoPlay
          aria-label={PLATES.set.label}
        >
          <source src={PLATES.set.webm} type="video/webm" />
          <source src={PLATES.set.mp4} type="video/mp4" />
        </video>

        {/* Grade the plate so type stays legible over whatever footage
            replaces it — but keep the set readable. */}
        <div className="set-backdrop__falloff" />
        <div className="set-backdrop__ramp set-backdrop__ramp--wide" />
        <div className="set-backdrop__ramp set-backdrop__ramp--narrow" />

        {/* The key light coming up for a take. */}
        <div className="set-backdrop__key" aria-hidden="true" />
      </div>
    );
  },
);
