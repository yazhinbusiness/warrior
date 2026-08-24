/**
 * ABOUT — the archive wall.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *  PLACEHOLDER HISTORY. Read this before the site goes live.
 *
 *  The years and captions below are STRUCTURE, not facts. They exist so the
 *  wall has the right shape and rhythm; none of them is a claim Warriors has
 *  made. Replace every `year` and `label` with real milestones, and every
 *  `src` with a real production photograph, before publishing. If a milestone
 *  has no photograph yet, cut the entry rather than captioning a stock frame
 *  with a date that did not happen.
 * ─────────────────────────────────────────────────────────────────────────
 *
 * Same coordinate convention as the storyboard: WALL UNITS, frames given by
 * their centre, because the camera's job is to put a chosen centre in the
 * middle of the frame.
 */

export const AWALL = { w: 8600, h: 3000 } as const;

export interface Memory {
  id: string;
  /** PLACEHOLDER — replace with a real year. */
  year: string;
  /** PLACEHOLDER — replace with a real caption. */
  label: string;
  /** One line of context. Keep it short; the photograph is the content. */
  note: string;
  src: string;
  /** Centre and size, in wall units. */
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  /** Portrait frames break the rhythm of a wall of landscapes. */
  tall?: boolean;
}

export const MEMORIES: Memory[] = [
  {
    id: "first",
    year: "2018",
    label: "First frame",
    note: "One camera, one room, and a lot of borrowed lights.",
    src: "/images/work-01-ad.jpg",
    x: 1000, y: 1420, w: 1180, h: 740, rot: -1.1,
  },
  {
    id: "crew",
    year: "2019",
    label: "The crew",
    note: "The night the unit stopped being freelancers and became a team.",
    src: "/images/work-05-social.jpg",
    x: 2380, y: 1180, w: 820, h: 1020, rot: 1.4, tall: true,
  },
  {
    id: "lens",
    year: "2021",
    label: "Through the lens",
    note: "Every decision on a set eventually arrives at the eyepiece.",
    src: "/images/work-06-photo.jpg",
    x: 3620, y: 1500, w: 1120, h: 720, rot: -0.8,
  },
  {
    id: "set",
    year: "2022",
    label: "Bigger stories",
    note: "Stages, cranes, and call sheets that ran to three pages.",
    src: "/images/work-02-brand.jpg",
    x: 5000, y: 1240, w: 1280, h: 800, rot: 0.9,
  },
  {
    id: "client",
    year: "2023",
    label: "The client shoot",
    note: "Brands in the room, watching the thing they asked for get made.",
    src: "/images/work-03-product.jpg",
    x: 6380, y: 1560, w: 860, h: 1060, rot: -1.5, tall: true,
  },
  {
    id: "horizon",
    year: "2024",
    label: "New horizons",
    note: "Further out, later at night, and still chasing the same frame.",
    src: "/images/work-04-digital.jpg",
    x: 7680, y: 1300, w: 1220, h: 760, rot: 1.2,
  },
];

export const ABOUT_COPY = {
  eyebrow: "About Warriors",
  heading: ["We make stories", "people remember."],
  body:
    "We are filmmakers, visual storytellers, designers and problem-solvers who turn ideas into films, campaigns and visual experiences.",
  /** Stencilled on the wall itself, discovered by the light rather than typeset. */
  wallMark: "About Warriors",
} as const;

/**
 * The clutter around the memories: contact sheets, notes, lighting diagrams,
 * camera tests. Texture, not content — nothing here carries a claim.
 */
export interface Scrap {
  x: number;
  y: number;
  w: number;
  rot: number;
  kind: "contact" | "note" | "diagram" | "strip" | "tape";
  src?: string;
  text?: string;
}

export const SCRAPS: Scrap[] = [
  { x: 420, y: 640, w: 340, rot: -2.2, kind: "contact", src: "/images/work-03-product.jpg" },
  { x: 1180, y: 520, w: 260, rot: 1.8, kind: "note", text: "call time 05:30 — bring the 32" },
  { x: 1860, y: 700, w: 300, rot: -1.4, kind: "diagram" },
  { x: 2960, y: 560, w: 320, rot: 2.1, kind: "contact", src: "/images/work-01-ad.jpg" },
  { x: 3480, y: 640, w: 240, rot: -2.6, kind: "note", text: "we go again — take 14" },
  { x: 4240, y: 520, w: 300, rot: 1.2, kind: "diagram" },
  { x: 4880, y: 660, w: 340, rot: -1.7, kind: "contact", src: "/images/work-05-social.jpg" },
  { x: 5760, y: 540, w: 250, rot: 2.4, kind: "note", text: "keep the practicals warm" },
  { x: 6520, y: 660, w: 300, rot: -1.1, kind: "diagram" },
  { x: 7220, y: 540, w: 330, rot: 1.9, kind: "contact", src: "/images/work-06-photo.jpg" },
  { x: 8080, y: 680, w: 250, rot: -2.3, kind: "note", text: "wrap 04:40. good unit." },

  { x: 640, y: 2320, w: 320, rot: 1.6, kind: "contact", src: "/images/work-04-digital.jpg" },
  { x: 1520, y: 2440, w: 260, rot: -1.9, kind: "note", text: "colour: warmer, one notch" },
  { x: 2320, y: 2300, w: 300, rot: 2.2, kind: "diagram" },
  { x: 3200, y: 2460, w: 340, rot: -1.3, kind: "contact", src: "/images/work-02-brand.jpg" },
  { x: 4080, y: 2320, w: 250, rot: 1.7, kind: "note", text: "hold the last beat" },
  { x: 4920, y: 2440, w: 300, rot: -2.5, kind: "diagram" },
  { x: 5800, y: 2300, w: 330, rot: 1.1, kind: "contact", src: "/images/work-06-photo.jpg" },
  { x: 6680, y: 2460, w: 260, rot: -1.6, kind: "note", text: "she nailed it on the first" },
  { x: 7520, y: 2320, w: 300, rot: 2.3, kind: "diagram" },
  { x: 8240, y: 2400, w: 320, rot: -1.2, kind: "contact", src: "/images/work-01-ad.jpg" },

  /* The middle band — between and behind the memories. Without these the wall
     is bare plaster at exactly the height the camera spends most of its time,
     which reads as an empty room rather than a full one. */
  { x: 1700, y: 1120, w: 260, rot: -2.1, kind: "note", text: "unit 1 · 04:30 pickup" },
  { x: 1760, y: 1780, w: 300, rot: 1.5, kind: "contact", src: "/images/work-02-brand.jpg" },
  { x: 3020, y: 1180, w: 290, rot: 2.3, kind: "contact", src: "/images/work-04-digital.jpg" },
  { x: 2960, y: 1860, w: 250, rot: -1.4, kind: "note", text: "third route. this one." },
  { x: 4340, y: 1180, w: 280, rot: -1.8, kind: "diagram" },
  { x: 4300, y: 1840, w: 310, rot: 1.7, kind: "contact", src: "/images/work-06-photo.jpg" },
  { x: 5700, y: 1160, w: 250, rot: 2.5, kind: "note", text: "stage 4 — one more day" },
  { x: 5760, y: 1840, w: 300, rot: -1.2, kind: "contact", src: "/images/work-01-ad.jpg" },
  { x: 7040, y: 1200, w: 290, rot: 1.9, kind: "contact", src: "/images/work-05-social.jpg" },
  { x: 7080, y: 1880, w: 270, rot: -2.4, kind: "diagram" },
  { x: 620, y: 1240, w: 260, rot: 1.3, kind: "note", text: "borrowed the 32 again" },
  { x: 8320, y: 1560, w: 300, rot: -1.6, kind: "contact", src: "/images/work-03-product.jpg" },

  { x: 1720, y: 1980, w: 130, rot: 34, kind: "tape" },
  { x: 4460, y: 900, w: 140, rot: -26, kind: "tape" },
  { x: 6960, y: 2020, w: 120, rot: 48, kind: "tape" },
  { x: 3040, y: 2020, w: 130, rot: -14, kind: "tape" },
];
