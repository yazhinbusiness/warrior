/**
 * 07 — CLIENTS.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *  NO REAL BRANDS ARE NAMED HERE, ON PURPOSE.
 *
 *  Putting a real company's mark on this wall asserts a commercial
 *  relationship. That is a claim only Warriors can make, and getting it wrong
 *  is a trademark and false-association problem rather than a design one — so
 *  every entry below is a NEUTRAL WORDMARK: a made-up name set in the site's
 *  own type, with a made-up project and year beside it.
 *
 *  To go live: replace `name` with the real client, `project` and `year` with
 *  the real engagement, and `src` with a still from that job. If a logo file
 *  is supplied, drop it in as `logo` and the wall will project the artwork
 *  instead of the wordmark. Delete any row you cannot substantiate.
 * ─────────────────────────────────────────────────────────────────────────
 */

export interface Client {
  id: string;
  /** PLACEHOLDER wordmark. Replace with the real client name. */
  name: string;
  /** PLACEHOLDER. Replace with the real project. */
  project: string;
  /** PLACEHOLDER. Replace with the real year. */
  year: string;
  /** A still from the work. Replace with the real one. */
  src: string;
  /** Optional supplied logo artwork (SVG/PNG). Wins over the wordmark. */
  logo?: string;
  /** Where the light lands on the wall, 0–1 across and down. */
  x: number;
  y: number;
  /** Relative size of the projected mark. */
  scale: number;
}

export const CLIENTS: Client[] = [
  { id: "c1", name: "Northgate", project: "Brand film", year: "2021", src: "/images/work-02-brand.jpg", x: 0.22, y: 0.3, scale: 1 },
  { id: "c2", name: "Meridian", project: "Product launch", year: "2022", src: "/images/work-03-product.jpg", x: 0.62, y: 0.26, scale: 0.86 },
  { id: "c3", name: "Halcyon", project: "Campaign", year: "2022", src: "/images/work-04-digital.jpg", x: 0.36, y: 0.62, scale: 0.94 },
  { id: "c4", name: "Verity", project: "Documentary", year: "2023", src: "/images/work-06-photo.jpg", x: 0.76, y: 0.58, scale: 0.8 },
  { id: "c5", name: "Ashford", project: "Social series", year: "2023", src: "/images/work-05-social.jpg", x: 0.18, y: 0.82, scale: 0.78 },
  { id: "c6", name: "Kestrel", project: "Brand film", year: "2024", src: "/images/work-01-ad.jpg", x: 0.58, y: 0.86, scale: 0.9 },
];

/** Filler marks — the rest of the roster, projected faintly at the pull-back. */
export const ROSTER = [
  "Aldridge", "Bellamy", "Caldera", "Dunmore", "Ellery", "Fairweather",
  "Granville", "Harrowe", "Inverness", "Jessamine", "Kingsley", "Lockhart",
  "Marlowe", "Norbury", "Osterley", "Pemberton", "Quennell", "Ravenscroft",
] as const;

export const CLIENTS_COPY = {
  eyebrow: "Clients",
  heading: ["Brands that", "trust us."],
  body: "Work made with people who came back for the next one.",
} as const;
