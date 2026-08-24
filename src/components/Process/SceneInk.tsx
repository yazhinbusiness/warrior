/**
 * THE COMPOSITION, IN INK.
 *
 * One drawing, reused across Ideate, Pre-Production and Production — the same
 * window, the same sofa, the same practical — because it is the same shot. That
 * repetition is the argument the section is making: the thing on the wall in
 * chapter 02 is the thing that gets shot in chapter 04. Draw it twice and the
 * point is lost.
 *
 * `firm` is the difference between thinking on paper and a board that has been
 * approved: same lines, more commitment in the hand.
 */
export function SceneInk({ firm = false }: { firm?: boolean }) {
  return (
    <svg
      viewBox="0 0 320 180"
      className={`pw-ink${firm ? " pw-ink--firm" : ""}`}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <g className="pw-ink__line">
        {/* the window, and the city past it */}
        <rect x="20" y="30" width="94" height="98" rx="1.5" />
        <path d="M20 79 H114 M67 30 V128" />
        <path d="M28 118 v-14 M40 118 v-9 M52 118 v-17 M78 118 v-11 M92 118 v-16 M104 118 v-8" />

        {/* the sofa */}
        <path d="M134 116 h86 v36 h-86 z" />
        <path d="M142 116 v-17 h70 v17" />
        <path d="M164 116 v-17 M190 116 v-17" />

        {/* the practical */}
        <path d="M252 152 v-46 M239 106 h26 l-6.5 -19 h-13 z" />

        {/* the arc of the ceiling fixture */}
        <path d="M238 60 c 11 -15 28 -13 32 2" />

        {/* the floor line */}
        <path d="M8 152 H312" />
      </g>
    </svg>
  );
}
