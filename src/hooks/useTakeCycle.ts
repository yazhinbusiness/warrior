"use client";

import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/**
 * The shoot.
 *
 * A monitor showing a clip on a loop is a television. A monitor running a TAKE
 * CYCLE is a camera. This hook is the difference: it drives the rhythm of an
 * actual shoot, and everything on screen answers to it.
 *
 *   SLATE  — clapper up, camera on standby, crew settling
 *   ROLL   — REC, lights punch up on the set behind, the shot runs
 *   CUT    — shutter closes, clip is banked, back to standby
 *
 * Every take reframes (wide → medium → close), advances the clip number and
 * changes the lens, exactly as a real day does. That is what ties the monitor
 * to the room behind it: they are the same event, seen twice.
 */

export type TakePhase = "slate" | "roll" | "cut";

export interface Framing {
  /** Label shown on the slate. */
  shot: string;
  lens: string;
  /** How the plate is framed on the monitor for this setup. */
  scale: number;
  x: string;
  y: string;
}

/** One setup per take. The cycle walks this list and repeats. */
const SETUPS: Framing[] = [
  { shot: "WIDE", lens: "24MM T1.9", scale: 1.0, x: "0%", y: "0%" },
  { shot: "MEDIUM", lens: "50MM T1.5", scale: 1.32, x: "-7%", y: "3%" },
  { shot: "CLOSE", lens: "85MM T1.5", scale: 1.72, x: "9%", y: "-5%" },
  { shot: "TRACKING", lens: "32MM T1.5", scale: 1.18, x: "6%", y: "1%" },
];

const SLATE_MS = 1500;
const ROLL_MS = 7000;
const CUT_MS = 900;
const CYCLE_MS = SLATE_MS + ROLL_MS + CUT_MS;

export interface TakeState {
  phase: TakePhase;
  /** Increments forever — take 1, 2, 3… */
  take: number;
  /** Clip number, advancing with each take: C005, C006… */
  clip: string;
  setup: Framing;
  /** True only during the few frames the shutter is shut. */
  flash: boolean;
}

const START_CLIP = 5;

/**
 * The resting state: camera on, standing by, nothing rolling.
 *
 * Exported so consumers have something valid to fall back to. A monitor is set
 * dressing — if the shoot state ever arrives malformed it should stand by, not
 * take the page down with it.
 */
export const DEFAULT_TAKE: TakeState = {
  phase: "slate",
  take: 1,
  clip: `C${String(START_CLIP).padStart(3, "0")}`,
  setup: SETUPS[0],
  flash: false,
};

function stateAt(elapsed: number): TakeState {
  // Guard the clock: a non-finite elapsed would index SETUPS with NaN and
  // hand back a take with no setup at all.
  const safe = Number.isFinite(elapsed) && elapsed >= 0 ? elapsed : 0;
  const cycle = Math.floor(safe / CYCLE_MS);
  const t = safe % CYCLE_MS;

  let phase: TakePhase = "slate";
  if (t >= SLATE_MS + ROLL_MS) phase = "cut";
  else if (t >= SLATE_MS) phase = "roll";

  const flash = phase === "cut" && t - (SLATE_MS + ROLL_MS) > CUT_MS * 0.42
    && t - (SLATE_MS + ROLL_MS) < CUT_MS * 0.58;

  return {
    phase,
    take: cycle + 1,
    clip: `C${String(START_CLIP + cycle).padStart(3, "0")}`,
    setup: SETUPS[cycle % SETUPS.length] ?? SETUPS[0],
    flash,
  };
}

export function useTakeCycle(enabled = true): TakeState {
  const reduced = usePrefersReducedMotion();
  const [state, setState] = useState<TakeState>(() => stateAt(0));
  const lastKey = useRef("");

  useEffect(() => {
    // Standing by is the honest resting state: a shoot that never rolls.
    if (!enabled || reduced) {
      setState(DEFAULT_TAKE);
      return;
    }

    const t0 = performance.now();
    let raf = 0;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const next = stateAt(now - t0);
      // React only re-renders when the shoot actually changes state — a few
      // times a minute, not sixty times a second.
      const key = `${next.phase}|${next.take}|${next.flash}`;
      if (key !== lastKey.current) {
        lastKey.current = key;
        setState(next);
      }
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [enabled, reduced]);

  return state;
}

export const TAKE_TIMING = { SLATE_MS, ROLL_MS, CUT_MS, CYCLE_MS };
