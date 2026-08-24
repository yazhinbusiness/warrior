"use client";

import { useEffect, useRef } from "react";

import { CAMERA_STATUS } from "@/data/hero";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

export type RecState = "rec" | "stby";

interface MonitorHUDProps {
  /** Flip to "stby" between takes, and for the Work → Services pullback. */
  state?: RecState;
  /** Overrides the reel/clip pair — each take and each Work segment advances it. */
  reel?: string;
  clip?: string;
  /** Changes with the setup, because a new framing means a new lens. */
  lens?: string;
}

const pad = (n: number, len = 2) => String(Math.floor(n)).padStart(len, "0");

/**
 * The camera-monitor overlay.
 *
 * Deliberately DOM rather than baked into the video, because:
 *   - it stays sharp when the monitor scales up to fill the viewport
 *   - the timecode can actually run, which is the cheapest credibility win here
 *   - REC → STBY is a prop change, not a re-render of footage
 *
 * Everything that ticks is written straight to the DOM through refs. A 24fps
 * React re-render of this subtree would be pure waste, and would contend with
 * the scrubbed GSAP timelines that come later.
 */
export function MonitorHUD({
  state = "rec",
  reel = CAMERA_STATUS.reel,
  clip = CAMERA_STATUS.clip,
  lens = CAMERA_STATUS.lens,
}: MonitorHUDProps) {
  const tcRef = useRef<HTMLSpanElement>(null);
  const batRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLSpanElement>(null);
  const meterA = useRef<HTMLElement>(null);
  const meterB = useRef<HTMLElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;

    const { h, m, s, f } = CAMERA_STATUS.timecode;
    const startFrames = ((h * 60 + m) * 60 + s) * 24 + f;
    const t0 = performance.now();
    let raf = 0;
    let lastFrame = -1;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const elapsed = (now - t0) / 1000;

      // --- timecode, only touching the DOM when the frame actually changes ---
      const total = startFrames + Math.floor(elapsed * 24);
      if (total !== lastFrame) {
        lastFrame = total;
        const ff = total % 24;
        const ss = Math.floor(total / 24) % 60;
        const mm = Math.floor(total / (24 * 60)) % 60;
        const hh = Math.floor(total / (24 * 3600)) % 24;
        if (tcRef.current) {
          tcRef.current.textContent = `${pad(hh)}:${pad(mm)}:${pad(ss)}:${pad(ff)}`;
        }
      }

      // --- battery drains, card fills. Slow enough to be subliminal. ---
      if (batRef.current) {
        const v = CAMERA_STATUS.batteryVolts - elapsed * 0.0016;
        batRef.current.textContent = `${v.toFixed(1)}V`;
      }
      if (cardRef.current) {
        const hrs = Math.max(0, CAMERA_STATUS.cardHours - elapsed / 3600);
        cardRef.current.textContent = `${hrs.toFixed(2)} H`;
      }

      // --- audio meters: two uncorrelated wobbles, so it reads as live sound ---
      const a = 0.42 + 0.3 * Math.sin(elapsed * 5.1) + 0.16 * Math.sin(elapsed * 13.7);
      const b = 0.36 + 0.26 * Math.sin(elapsed * 4.3 + 1.7) + 0.14 * Math.sin(elapsed * 11.1);
      if (meterA.current) meterA.current.style.transform = `scaleX(${Math.min(1, Math.max(0.05, a))})`;
      if (meterB.current) meterB.current.style.transform = `scaleX(${Math.min(1, Math.max(0.05, b))})`;
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reduced]);

  const startTc = `${pad(CAMERA_STATUS.timecode.h)}:${pad(CAMERA_STATUS.timecode.m)}:${pad(
    CAMERA_STATUS.timecode.s,
  )}:${pad(CAMERA_STATUS.timecode.f)}`;

  return (
    // Decorative: it is set dressing, and a screen reader announcing a running
    // timecode 24 times a second would be hostile.
    <div className="hud" aria-hidden="true">
      <div className="hud-bar hud-bar--top">
        <span>
          <em className="hud-label not-italic">FPS</em>
          {CAMERA_STATUS.fps}
        </span>
        <span className="hud-hide-sm">
          <em className="hud-label not-italic">SHUTTER</em>
          {CAMERA_STATUS.shutter}
        </span>
        <span>
          <em className="hud-label not-italic">EI</em>
          {CAMERA_STATUS.ei}
        </span>
        <span className="hud-hide-sm">
          <em className="hud-label not-italic">WB</em>
          {CAMERA_STATUS.wb}
        </span>
        <span className="hud-hide-md">{lens}</span>
        <span className="ml-auto hud-rec" data-state={state}>
          <i className="hud-rec__dot" />
          {state === "rec" ? "REC" : "STBY"}
        </span>
      </div>

      <div className="hud-guides">
        <span />
        <span />
        <span />
        <span />
        <i className="hud-cross" />
      </div>

      <div className="hud-bar hud-bar--bottom">
        <span>
          <em className="hud-label not-italic">BAT</em>
          <span ref={batRef}>{CAMERA_STATUS.batteryVolts.toFixed(1)}V</span>
        </span>
        <span className="hud-hide-sm">
          {reel} {clip}
        </span>
        <span className="hud-hide-sm">
          <em className="hud-label not-italic">CARD</em>
          <span ref={cardRef}>{CAMERA_STATUS.cardHours.toFixed(2)} H</span>
        </span>
        <span className="hud-hide-sm flex items-center gap-[3px]">
          <em className="hud-label not-italic">A</em>
          <span className="hud-meter">
            <i ref={meterA} style={{ transform: "scaleX(0.4)" }} />
          </span>
          <span className="hud-meter">
            <i ref={meterB} style={{ transform: "scaleX(0.3)" }} />
          </span>
        </span>
        <span className="ml-auto">
          <em className="hud-label not-italic">TC</em>
          <span ref={tcRef}>{startTc}</span>
        </span>
      </div>
    </div>
  );
}
