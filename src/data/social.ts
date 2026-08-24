/**
 * 09 — SOCIAL.
 *
 * ─────────────────────────────────────────────────────────────────────────
 *  NO SOCIAL METADATA IS INVENTED HERE.
 *
 *  `caption` and `kind` describe the KIND of post a slot holds, so the contact
 *  sheet has the right rhythm of stills, clips and vertical phone video. What
 *  is deliberately absent: dates, like counts, view counts, handles and post
 *  URLs. Those are records, and a fabricated record is a lie regardless of how
 *  small it is.
 *
 *  To go live: replace `src` with the real frame, `caption` with the real
 *  caption, and add `href`/`date` per post once you have them — the lightbox
 *  renders both only when present.
 * ─────────────────────────────────────────────────────────────────────────
 */

export type PostKind = "still" | "clip" | "vertical" | "strip";

export interface Post {
  id: string;
  kind: PostKind;
  /** PLACEHOLDER caption. Replace with the real one. */
  caption: string;
  /** One line of context for the lightbox. */
  note: string;
  src: string;
  /** Optional muted loop. Falls back to the still when absent. */
  video?: string;
  /** Real permalink, once known. Rendered only if set. */
  href?: string;
  /** Real post date, once known. Rendered only if set. */
  date?: string;
  /** Column span on the contact sheet, 1–2. */
  span: 1 | 2;
  /** Row span, 1–2. Vertical posts want 2. */
  rows: 1 | 2;
}

export const POSTS: Post[] = [
  { id: "s1", kind: "still", caption: "Behind the scenes", note: "Between setups on a night build.", src: "/images/work-01-ad.jpg", span: 2, rows: 1 },
  { id: "s2", kind: "vertical", caption: "Production moment", note: "Shot on the phone while the unit reset.", src: "/images/work-05-social.jpg", span: 1, rows: 2 },
  { id: "s3", kind: "still", caption: "Final frame", note: "The last grade before delivery.", src: "/images/work-02-brand.jpg", span: 1, rows: 1 },
  { id: "s4", kind: "clip", caption: "Camera test", note: "32mm, wide open, practicals only.", src: "/images/work-06-photo.jpg", span: 1, rows: 1 },
  { id: "s5", kind: "strip", caption: "Contact sheet", note: "Selects from the second unit.", src: "/images/work-03-product.jpg", span: 2, rows: 1 },
  { id: "s6", kind: "still", caption: "Crew moment", note: "Wrap, and nobody wanted to leave.", src: "/images/work-04-digital.jpg", span: 1, rows: 1 },
  { id: "s7", kind: "vertical", caption: "Campaign snippet", note: "The vertical cut-down.", src: "/images/work-05-social.jpg", span: 1, rows: 2 },
  { id: "s8", kind: "still", caption: "On set", note: "Blocking with the practicals up.", src: "/images/hero-set-poster.jpg", span: 2, rows: 1 },
  { id: "s9", kind: "clip", caption: "The push", note: "Slow move on the 32.", src: "/images/hero-story-poster.jpg", span: 1, rows: 1 },
  { id: "s10", kind: "still", caption: "Lighting", note: "Key from camera left, as drawn.", src: "/images/work-01-ad.jpg", span: 1, rows: 1 },
  { id: "s11", kind: "still", caption: "Reset", note: "Between takes.", src: "/images/work-02-brand.jpg", span: 1, rows: 1 },
  { id: "s12", kind: "strip", caption: "Selects", note: "The frames that made it.", src: "/images/work-06-photo.jpg", span: 2, rows: 1 },
];

export const SOCIAL_COPY = {
  eyebrow: "Social",
  heading: ["From set", "to social."],
  body: "What the unit is making this week, before it becomes anything else.",
  follow: "Follow the journey",
} as const;
