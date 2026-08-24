/**
 * 08 — TESTIMONIALS.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *  NOBODY SAID THESE THINGS.
 *
 *  The quotes, names and roles below are WRITTEN PLACEHOLDERS. Attributing an
 *  invented quote to a named person at a named company is the most damaging
 *  thing on this page, so every `name` here is a role rather than a person
 *  and every `company` is a neutral placeholder that matches the Clients wall.
 *
 *  To go live: replace each entry with a quote you actually have permission to
 *  publish, attributed to the real person who gave it. Delete any row you
 *  cannot substantiate — six convincing testimonials nobody said is worth far
 *  less than two real ones.
 *
 *  `audio` is intentionally undefined everywhere. If a real recording exists,
 *  point it at the file and the voice control appears; with no file the panel
 *  stays silent rather than pretending. Never fabricate a waveform for audio
 *  that does not exist.
 * ─────────────────────────────────────────────────────────────────────────
 */

export type EvidenceKind = "callsheet" | "note" | "email" | "signed";

export interface Testimonial {
  id: string;
  /** PLACEHOLDER quote. Replace with a real, permitted one. */
  quote: string;
  /** PLACEHOLDER. Replace with the real person. */
  name: string;
  /** PLACEHOLDER. Replace with the real role and company. */
  role: string;
  company: string;
  /** A still from the job the quote is about. */
  src: string;
  /** What kind of document this arrived as. Drives the paper it is set on. */
  kind: EvidenceKind;
  /** Optional recording. Undefined means silent — see the note above. */
  audio?: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "t1",
    quote:
      "Warriors understood our brand perfectly and delivered far beyond what we expected.",
    name: "Marketing lead",
    role: "Brand & Communications",
    company: "Northgate",
    src: "/images/work-02-brand.jpg",
    kind: "email",
  },
  {
    id: "t2",
    quote:
      "They planned the shoot so tightly that the day felt calm. That is the part nobody tells you is hard.",
    name: "Head of product",
    role: "Product Marketing",
    company: "Meridian",
    src: "/images/work-03-product.jpg",
    kind: "callsheet",
  },
  {
    id: "t3",
    quote:
      "We came with a rough idea. We left with a campaign we are still running.",
    name: "Campaign director",
    role: "Growth",
    company: "Halcyon",
    src: "/images/work-04-digital.jpg",
    kind: "note",
  },
  {
    id: "t4",
    quote:
      "The edit found a story in the footage that we had not seen on the day.",
    name: "Founder",
    role: "Brand",
    company: "Verity",
    src: "/images/work-06-photo.jpg",
    kind: "signed",
  },
];

export const TESTIMONIALS_COPY = {
  eyebrow: "Clients say",
  heading: ["They trust", "the process."],
} as const;
