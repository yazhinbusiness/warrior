/**
 * SERVICES — one at a time, seen through the lens.
 *
 * The lens is the story window: each service shows its OWN work in the glass,
 * not a shared showreel. Copy is deliberately one line — the work is the hero
 * and the text supports it.
 *
 * Media maps 1:1 onto the Work reel's six categories, so the same layers that
 * carry the edit also carry Services. One asset set, two uses.
 */

export interface Service {
  id: string;
  index: string;
  title: string;
  /** One line. If it needs two, it is doing the work's job. */
  copy: string;
  /** Barrel marking for this discipline — set dressing that means something. */
  reading: string;
  /** Runtime shown on the player chrome, in seconds. */
  duration: number;
}

export const SERVICES: Service[] = [
  {
    id: "advertising",
    index: "01",
    title: "Advertising Films",
    copy: "Films that stop the scroll and stay in the mind.",
    reading: "T2.1",
    duration: 35,
  },
  {
    id: "brand",
    index: "02",
    title: "Brand Films",
    copy: "Stories that build trust and leave a mark.",
    reading: "T2.8",
    duration: 80,
  },
  {
    id: "product",
    index: "03",
    title: "Product Films",
    copy: "Products that look good. Really good.",
    reading: "T4.0",
    duration: 24,
  },
  {
    id: "digital",
    index: "04",
    title: "Digital Campaigns",
    copy: "Campaigns made for digital-first worlds.",
    reading: "T2.1",
    duration: 20,
  },
  {
    id: "social",
    index: "05",
    title: "Social Campaigns",
    copy: "Content that connects. Fast, bold, native.",
    reading: "T1.8",
    duration: 12,
  },
  {
    id: "photography",
    index: "06",
    title: "Photography",
    copy: "Stills that speak when words aren't enough.",
    reading: "1/250",
    duration: 0,
  },
];

export const SERVICES_INTRO = {
  eyebrow: "Services",
  heading: ["What", "we", "do"],
  cue: "Scroll to explore",
  cueMobile: "Swipe to explore",
} as const;
