/**
 * CREATIVE PROCESS — six frames pinned to a storyboard wall.
 *
 * The wall is a real place with real coordinates. Everything below is measured
 * in WALL UNITS: an arbitrary design space that the camera maps onto the
 * viewport, exactly the way a real dolly maps a set onto a sensor. Frames are
 * given by their CENTRE, because the camera's whole job is to put a chosen
 * centre in the middle of the frame — solving for a corner would mean doing the
 * same arithmetic twice.
 *
 * Change a number here and the camera follows it. There is no second place
 * where the layout is written down.
 */

export const WALL = { w: 7600, h: 1900 } as const;

export type ChapterId =
  | "discover" | "ideate" | "pre" | "production" | "post" | "delivery";

export interface Chapter {
  id: ChapterId;
  index: string;
  title: string;
  /** The line that appears under the chapter number. */
  copy: string;
  /** Scrawled on the sheet itself, the way a director annotates a board. */
  scrawl: string;
  /** Centre of the sheet, in wall units. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Pinned by hand, so nothing is quite square. */
  rot: number;
}

export const CHAPTERS: Chapter[] = [
  {
    id: "discover",
    index: "01",
    title: "Discover",
    copy: "Understanding the brand, audience and objective.",
    scrawl: "who is this for?",
    x: 900, y: 980, w: 880, h: 570, rot: -0.9,
  },
  {
    id: "ideate",
    index: "02",
    title: "Ideate",
    copy: "Turning insights into concepts, stories and visual directions.",
    scrawl: "three routes — pick one",
    x: 2060, y: 830, w: 900, h: 580, rot: 1.1,
  },
  {
    id: "pre",
    index: "03",
    title: "Pre-Production",
    copy: "Planning locations, casting, crew, equipment, shots and logistics.",
    scrawl: "key from camera left",
    x: 3210, y: 1010, w: 880, h: 570, rot: -0.7,
  },
  {
    id: "production",
    index: "04",
    title: "Production",
    copy: "Bringing the idea to life on set.",
    scrawl: "14A / 1 — slow push",
    x: 4420, y: 870, w: 1000, h: 630, rot: 0.6,
  },
  {
    id: "post",
    index: "05",
    title: "Post-Production",
    copy: "Editing, colour grading, sound design, VFX and finishing.",
    scrawl: "warmer. hold the last beat.",
    x: 5600, y: 1010, w: 900, h: 580, rot: -1.2,
  },
  {
    id: "delivery",
    index: "06",
    title: "Delivery",
    copy: "Delivering the final story across the required platforms.",
    scrawl: "every ratio, every platform",
    x: 6740, y: 850, w: 900, h: 580, rot: 0.8,
  },
];

export const PROCESS_INTRO = {
  eyebrow: "Our Creative Process",
  heading: ["From idea", "to impact."],
  copy: [
    "Every great film starts long before the camera rolls.",
    "From the first idea to the final frame, we build every detail with purpose.",
  ],
  scrollHint: "Scroll to move through the studio",
} as const;

/** The closing line, once the whole wall is lit. */
export const DELIVERY_LINE = "Delivering the final story where it needs to go.";

/**
 * The archive around the board.
 *
 * Pinned outside the storyboard itself and only reached on the final pull-back,
 * when the wall turns out to be one wall in a room full of them. Positions are
 * deliberately outside the storyboard band so nothing here competes with a
 * chapter while the camera is close.
 *
 * `src` indexes into ARCHIVE_IMAGES. Anything without one is a plaque or a
 * strip of tape — texture, not content.
 */
export interface ArchiveItem {
  x: number;
  y: number;
  w: number;
  rot: number;
  kind: "photo" | "polaroid" | "plaque" | "strip";
  src?: string;
  label?: string;
}

export const ARCHIVE_IMAGES = [
  "/images/work-01-ad.jpg",
  "/images/work-02-brand.jpg",
  "/images/work-03-product.jpg",
  "/images/work-04-digital.jpg",
  "/images/work-05-social.jpg",
  "/images/work-06-photo.jpg",
] as const;

export const ARCHIVE: ArchiveItem[] = [
  // --- above the board ---
  { x: 620, y: 210, w: 330, rot: -2.4, kind: "photo", src: ARCHIVE_IMAGES[2] },
  { x: 1180, y: 130, w: 250, rot: 1.8, kind: "polaroid", src: ARCHIVE_IMAGES[5], label: "day 2 · rooftop" },
  { x: 1980, y: 200, w: 380, rot: -1.2, kind: "photo", src: ARCHIVE_IMAGES[0] },
  { x: 2740, y: 120, w: 300, rot: 2.6, kind: "plaque", label: "Best Direction" },
  { x: 3420, y: 205, w: 350, rot: -1.9, kind: "photo", src: ARCHIVE_IMAGES[3] },
  { x: 4180, y: 130, w: 260, rot: 1.4, kind: "polaroid", src: ARCHIVE_IMAGES[1], label: "crew · unit 1" },
  { x: 4980, y: 215, w: 360, rot: -2.1, kind: "photo", src: ARCHIVE_IMAGES[4] },
  { x: 5760, y: 125, w: 300, rot: 2.2, kind: "plaque", label: "Craft · Cinematography" },
  { x: 6480, y: 200, w: 340, rot: -1.5, kind: "photo", src: ARCHIVE_IMAGES[2] },
  { x: 7180, y: 150, w: 250, rot: 1.7, kind: "polaroid", src: ARCHIVE_IMAGES[0], label: "final grade" },

  // --- below the board ---
  { x: 700, y: 1670, w: 300, rot: 1.9, kind: "polaroid", src: ARCHIVE_IMAGES[4], label: "block through" },
  { x: 1500, y: 1740, w: 360, rot: -1.6, kind: "photo", src: ARCHIVE_IMAGES[1] },
  { x: 2300, y: 1660, w: 280, rot: 2.4, kind: "plaque", label: "Film of the Year" },
  { x: 3000, y: 1750, w: 350, rot: -2.2, kind: "photo", src: ARCHIVE_IMAGES[5] },
  { x: 3820, y: 1665, w: 300, rot: 1.3, kind: "polaroid", src: ARCHIVE_IMAGES[3], label: "location recce" },
  { x: 4600, y: 1755, w: 370, rot: -1.1, kind: "photo", src: ARCHIVE_IMAGES[2] },
  { x: 5420, y: 1660, w: 280, rot: 2.5, kind: "plaque", label: "Sound Design" },
  { x: 6120, y: 1745, w: 340, rot: -1.8, kind: "photo", src: ARCHIVE_IMAGES[0] },
  { x: 6900, y: 1670, w: 300, rot: 1.5, kind: "polaroid", src: ARCHIVE_IMAGES[3], label: "wrap · 04:40" },

  // --- the far edges, only seen at the widest ---
  { x: -420, y: 700, w: 340, rot: 2.1, kind: "photo", src: ARCHIVE_IMAGES[1] },
  { x: -360, y: 1240, w: 280, rot: -1.7, kind: "polaroid", src: ARCHIVE_IMAGES[5], label: "test · 85mm" },
  { x: 8020, y: 720, w: 330, rot: -2.3, kind: "photo", src: ARCHIVE_IMAGES[4] },
  { x: 8080, y: 1260, w: 290, rot: 1.6, kind: "polaroid", src: ARCHIVE_IMAGES[2], label: "hero product" },

  // --- the upper reaches, only in frame once the camera is right out ---
  { x: 300, y: -300, w: 300, rot: 1.9, kind: "photo", src: ARCHIVE_IMAGES[5] },
  { x: 1100, y: -420, w: 250, rot: -2.2, kind: "polaroid", src: ARCHIVE_IMAGES[2], label: "unit 2 · night" },
  { x: 1900, y: -290, w: 320, rot: 1.4, kind: "photo", src: ARCHIVE_IMAGES[3] },
  { x: 2700, y: -430, w: 270, rot: -1.6, kind: "plaque", label: "Grand Prix · Film" },
  { x: 3500, y: -300, w: 310, rot: 2.3, kind: "photo", src: ARCHIVE_IMAGES[1] },
  { x: 4300, y: -430, w: 250, rot: -1.9, kind: "polaroid", src: ARCHIVE_IMAGES[4], label: "camera test" },
  { x: 5100, y: -290, w: 320, rot: 1.7, kind: "photo", src: ARCHIVE_IMAGES[0] },
  { x: 5900, y: -430, w: 270, rot: -2.4, kind: "plaque", label: "Editing" },
  { x: 6700, y: -300, w: 300, rot: 1.2, kind: "photo", src: ARCHIVE_IMAGES[5] },
  { x: 7400, y: -420, w: 250, rot: -1.5, kind: "polaroid", src: ARCHIVE_IMAGES[3], label: "day 1" },
  { x: -500, y: -340, w: 290, rot: 2.6, kind: "photo", src: ARCHIVE_IMAGES[4] },

  // --- and the lower reaches ---
  { x: 380, y: 2060, w: 300, rot: -1.7, kind: "photo", src: ARCHIVE_IMAGES[0] },
  { x: 1180, y: 2170, w: 260, rot: 2.1, kind: "polaroid", src: ARCHIVE_IMAGES[1], label: "wrap party" },
  { x: 1980, y: 2050, w: 330, rot: -1.3, kind: "photo", src: ARCHIVE_IMAGES[2] },
  { x: 2780, y: 2180, w: 270, rot: 1.8, kind: "plaque", label: "Colour Grade" },
  { x: 3580, y: 2060, w: 310, rot: -2.5, kind: "photo", src: ARCHIVE_IMAGES[4] },
  { x: 4380, y: 2170, w: 260, rot: 1.5, kind: "polaroid", src: ARCHIVE_IMAGES[5], label: "the last take" },
  { x: 5180, y: 2050, w: 330, rot: -1.9, kind: "photo", src: ARCHIVE_IMAGES[3] },
  { x: 5980, y: 2180, w: 270, rot: 2.2, kind: "plaque", label: "Art Direction" },
  { x: 6780, y: 2060, w: 300, rot: -1.4, kind: "photo", src: ARCHIVE_IMAGES[1] },
  { x: 7500, y: 2160, w: 250, rot: 1.9, kind: "polaroid", src: ARCHIVE_IMAGES[0], label: "crew · unit 3" },
  { x: -460, y: 2090, w: 290, rot: -2.2, kind: "photo", src: ARCHIVE_IMAGES[5] },

  // --- tape and torn edges, for texture ---
  { x: 1620, y: 1360, w: 120, rot: 38, kind: "strip" },
  { x: 3960, y: 400, w: 140, rot: -24, kind: "strip" },
  { x: 5980, y: 1400, w: 130, rot: 47, kind: "strip" },
  { x: 2480, y: 430, w: 110, rot: 12, kind: "strip" },
];
