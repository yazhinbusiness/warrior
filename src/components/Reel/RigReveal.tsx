"use client";

import { forwardRef } from "react";

/**
 * THE RIG THE LENS WAS ON.
 *
 * At the end of Services the lens stops filling the screen and starts pulling
 * away from us, and this is what it pulls back to reveal: a camera on sticks,
 * an operator on the eyepiece, a focus puller at the lens, stands, a flag,
 * cable on the floor.
 *
 * Everything is a SOLID dark mass, not an outline. A set seen from behind the
 * key is made of things that block light, and a shape drawn as a glowing
 * contour reads as a diagram of a camera rather than as a camera. The only
 * stroke anywhere is a thin warm rim, at the strength the key would actually
 * catch on an edge.
 *
 * Drawn at 1920×1080 and sliced, so the crew stay put relative to the lens they
 * are standing behind whatever the viewport. The middle of frame is left clear:
 * the real LensAssembly sits there, in front of this, and the body behind it
 * appears to belong to it.
 */
export const RigReveal = forwardRef<HTMLDivElement>(function RigReveal(_props, ref) {
  return (
    <div ref={ref} className="rig-reveal" aria-hidden="true">
      <svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice">
        <defs>
          {/* The key, off to the right and behind everything on the floor. */}
          <radialGradient id="rig-key" cx="70%" cy="30%" r="55%">
            <stop offset="0%" stopColor="#ffd9a0" stopOpacity="0.42" />
            <stop offset="40%" stopColor="#b57f36" stopOpacity="0.13" />
            <stop offset="100%" stopColor="#000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="rig-ground" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#000" stopOpacity="0" />
            <stop offset="70%" stopColor="#050403" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#000" stopOpacity="0.96" />
          </linearGradient>
        </defs>

        <rect x="0" y="0" width="1920" height="1080" fill="url(#rig-key)" />

        {/* The whole set stands back a touch, so the lens reads as the nearest
            thing in the room rather than as one object among many. */}
        <g transform="translate(960 560) scale(0.9) translate(-960 -560)">

        {/* --- Far background: stands and a boom, small and low-contrast --- */}
        <g className="rig__far">
          <path d="M236 1080 h16 V392 h-16 z" />
          <path d="M198 372 h92 v34 h-92 z" />
          <path d="M1748 1080 h16 V428 h-16 z" />
          <path d="M1710 406 h92 v36 h-92 z" />
          <path d="M1420 262 l300 -74 8 26 -300 74 z" />
        </g>

        {/* --- Mid: a fresnel on a stand, and a flag cutting it ------------ */}
        <g className="rig__mid">
          <path d="M1592 1080 h18 V566 h-18 z" />
          <path d="M1610 700 l86 62 -10 14 -86 -62 z" />
          <path d="M1610 700 l-86 66 10 14 86 -66 z" />
          <path d="M1524 486 h150 v92 h-150 z" />
          <path d="M1524 494 l-52 -38 v168 l52 -38 z" />
          <path d="M1674 494 l52 -38 v168 l-52 -38 z" />
          <path d="M690 1080 h16 V612 h-16 z" />
          <path d="M646 600 h104 v18 h-104 z" />
          <path d="M560 548 h94 v150 h-94 z" />
          <path d="M654 622 h40 v10 h-40 z" />
        </g>

        {/* --- The camera. A mass behind the lens, on a fluid head and sticks.
                Nothing is drawn over the middle of frame: the lens lives there. */}
        <g className="rig__cam">
          <path d="M1046 396 h236 q26 0 26 26 v244 q0 26 -26 26 h-236 z" />
          <path d="M1064 396 v-34 h176 v34 z" />
          <path d="M1102 362 v-26 h44 v26 z" />
          <path d="M1282 470 l64 -44 12 18 -64 44 z" />
          <path d="M1344 396 h150 v100 h-150 z" />
          <path d="M1046 452 h-104 v22 h104 z" />
          <path d="M1046 596 h-104 v22 h104 z" />
          <circle cx="934" cy="676" r="42" />
          <path d="M1112 692 h64 v54 h-64 z" />
          <path d="M1054 746 h180 v34 h-180 z" />
          <path d="M1128 780 l-172 300 34 0 156 -272 z" />
          <path d="M1160 780 l172 300 -34 0 -156 -272 z" />
          <path d="M1136 780 h26 l14 300 h-30 z" />
          <path d="M1010 942 h268 v14 h-268 z" />
        </g>

        {/* --- Crew, closest to us and therefore the darkest and largest --- */}
        <g className="rig__crew">
          {/* operator, right of camera, leaning into the eyepiece */}
          <circle cx="1536" cy="600" r="62" />
          <path d="M1398 1080 V790 q0 -68 62 -94 l40 -16 h72 l46 18 q64 26 64 96 V1080 z" />
          <path d="M1444 822 l-104 -70 22 -32 104 70 z" />

          {/* focus puller, crouched at the lens on the left */}
          <circle cx="424" cy="712" r="54" />
          <path d="M300 1080 V850 q0 -58 56 -80 l34 -14 h64 l40 16 q56 22 56 80 V1080 z" />
          <path d="M540 902 l176 -122 20 28 -176 122 z" />

          {/* someone further back with a slate */}
          <circle cx="150" cy="754" r="42" />
          <path d="M62 1080 V874 q0 -48 44 -66 l26 -10 h50 l28 12 q44 18 44 64 V1080 z" />
          <path d="M240 906 h80 v46 h-80 z" />
        </g>

        {/* Floor: cable and the ground falling away into black. */}
        <g className="rig__floor">
          <path d="M120 1024 q200 -40 400 4 t420 -10 q240 -34 460 12 t500 -22" />
        </g>
        </g>
        <rect x="0" y="760" width="1920" height="320" fill="url(#rig-ground)" />
      </svg>
    </div>
  );
});
