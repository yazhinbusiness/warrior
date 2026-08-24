/**
 * Hero copy. Kept as data so the client can rewrite the headline without
 * touching a component.
 */

/** One word of the headline. `accent` paints it gold. */
export type HeadlineWord = { text: string; accent?: boolean };

export const HERO: {
  eyebrow: string;
  headline: HeadlineWord[][];
  primaryCta: { label: string; href: string };
  secondaryCta: { label: string; href: string };
  scrollCue: string;
} = {
  eyebrow: "Advertising Film Production",
  /**
   * One array per line, so line breaks are authored rather than accidental,
   * and one entry per word so the accent can land on a word instead of a
   * whole line. `accent: true` paints it gold.
   *
   * Gold carries meaning here: it marks the two words that are the claim —
   * what we do, and what it does. Adding a third would dilute both.
   */
  headline: [
    [{ text: "We" }, { text: "create", accent: true }],
    [{ text: "stories" }, { text: "that" }],
    [{ text: "stay.", accent: true }],
  ],
  primaryCta: { label: "Start a project", href: "#contact" },
  secondaryCta: { label: "Watch showreel", href: "#showreel" },
  scrollCue: "Scroll — camera moves into the monitor",
};

/**
 * Camera metadata shown on the monitor.
 *
 * These are the values a real cine camera reports, not sci-fi decoration.
 * `timecode` is the START value — it runs at 24fps from there, live.
 */
export const CAMERA_STATUS = {
  fps: "24.000",
  shutter: "180.0",
  ei: "800",
  wb: "4300K",
  format: "HD 1920×1080",
  camera: "CAM A",
  reel: "A002",
  clip: "C005",
  lens: "32MM T1.5",
  batteryVolts: 14.2,
  cardHours: 0.34,
  timecode: { h: 1, m: 25, s: 47, f: 12 },
} as const;
