/**
 * 06 — AWARDS & RECOGNITION.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *  EVERY CLAIM ON THIS PAGE IS THE CLIENT'S TO MAKE, NOT OURS.
 *
 *  The award titles, bodies and years below are STRUCTURE — they give the
 *  wall the right number of objects at the right sizes. They are not records
 *  of anything Warriors has won, and they must be replaced with real ones (or
 *  deleted) before the site is published.
 *
 *  The four figures in `TALLY` came from the brief, so they are Warriors'
 *  own numbers rather than invented ones — but they still need checking
 *  against the actual record before they go on a public page, because a wall
 *  that says 35+ AWARDS is a factual assertion no matter how cinematic the
 *  lighting is.
 * ─────────────────────────────────────────────────────────────────────────
 */

export const AWALL2 = { w: 7800, h: 2600 } as const;

export type AwardKind = "trophy" | "plaque" | "certificate" | "poster" | "plate";

export interface Award {
  id: string;
  /** PLACEHOLDER — replace with the real award. */
  title: string;
  /** PLACEHOLDER — replace with the real awarding body. */
  body: string;
  /** PLACEHOLDER — replace with the real year. */
  year: string;
  kind: AwardKind;
  /** Centre and size, in wall units. */
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
  /** Posters and certificates carry an image; metal does not. */
  src?: string;
}

export const AWARDS: Award[] = [
  {
    id: "a1",
    title: "Film of the Year",
    body: "Awarding body",
    year: "2021",
    kind: "trophy",
    x: 1180, y: 1180, w: 620, h: 980, rot: 0,
  },
  {
    id: "a2",
    title: "Best Direction",
    body: "Awarding body",
    year: "2022",
    kind: "certificate",
    x: 2260, y: 1120, w: 900, h: 700, rot: -1.2,
    src: "/images/work-02-brand.jpg",
  },
  {
    id: "a3",
    title: "Craft · Cinematography",
    body: "Awarding body",
    year: "2022",
    kind: "plaque",
    x: 3280, y: 1280, w: 760, h: 520, rot: 1.1,
  },
  {
    id: "a4",
    title: "Campaign of the Year",
    body: "Awarding body",
    year: "2023",
    kind: "poster",
    x: 4380, y: 1080, w: 820, h: 1160, rot: -0.8,
    src: "/images/work-04-digital.jpg",
  },
  {
    id: "a5",
    title: "Sound & Score",
    body: "Awarding body",
    year: "2023",
    kind: "trophy",
    x: 5420, y: 1220, w: 560, h: 920, rot: 0,
  },
  {
    id: "a6",
    title: "Colour & Finishing",
    body: "Awarding body",
    year: "2024",
    kind: "plate",
    x: 6440, y: 1240, w: 880, h: 480, rot: 0.9,
  },
];

/**
 * The tally, projected onto the wall at the end.
 *
 * From the brief — Warriors' own figures. VERIFY BEFORE PUBLISHING.
 */
export const TALLY = [
  { figure: "35+", label: "Awards" },
  { figure: "60+", label: "Nominations" },
  { figure: "100+", label: "Campaign recognitions" },
  { figure: "10+", label: "Years of excellence" },
] as const;

export const AWARDS_COPY = {
  eyebrow: "Recognition",
  heading: ["Work that", "gets noticed."],
  body:
    "Every project is made to create impact. Some of them get recognised along the way.",
} as const;

/** Frames hung around the awards — the wall the camera pulls back into. */
export interface Hung {
  x: number;
  y: number;
  w: number;
  rot: number;
  src?: string;
  plaque?: string;
}

export const HUNG: Hung[] = [
  { x: 380, y: 640, w: 300, rot: -2.1, src: "/images/work-03-product.jpg" },
  { x: 900, y: 2060, w: 340, rot: 1.6, src: "/images/work-05-social.jpg" },
  { x: 1720, y: 620, w: 280, rot: 2.4, plaque: "Shortlist" },
  { x: 1880, y: 2100, w: 300, rot: -1.4, src: "/images/work-01-ad.jpg" },
  { x: 2820, y: 600, w: 320, rot: -1.9, src: "/images/work-06-photo.jpg" },
  { x: 2740, y: 2020, w: 270, rot: 2.2, plaque: "Finalist" },
  { x: 3860, y: 640, w: 300, rot: 1.3, src: "/images/work-04-digital.jpg" },
  { x: 3760, y: 2080, w: 330, rot: -2.3, src: "/images/work-02-brand.jpg" },
  { x: 4980, y: 600, w: 280, rot: -1.5, plaque: "Selection" },
  { x: 4880, y: 2100, w: 310, rot: 1.8, src: "/images/work-03-product.jpg" },
  { x: 5960, y: 640, w: 320, rot: 2.1, src: "/images/work-01-ad.jpg" },
  { x: 6020, y: 2040, w: 290, rot: -1.2, plaque: "Honourable mention" },
  { x: 7020, y: 620, w: 300, rot: -2.4, src: "/images/work-05-social.jpg" },
  { x: 7120, y: 2080, w: 330, rot: 1.5, src: "/images/work-06-photo.jpg" },
  { x: -180, y: 1240, w: 300, rot: 1.9, src: "/images/work-04-digital.jpg" },
  { x: 7660, y: 1220, w: 300, rot: -1.7, src: "/images/work-02-brand.jpg" },
];
