/**
 * Global constants for the WARRIORS experience.
 *
 * Anything a client might reasonably want to change lives here or in /src/data,
 * never inline in a component.
 */

export const BRAND = {
  name: "WARRIORS",
  full: "WARRIORS ADVERTISEMENT",
  tagline: "ADVERTISING FILM PRODUCTION",
  footerLine: "IDEAS TODAY. ICONIC TOMORROW.",
} as const;

export const NAV_LINKS = [
  { label: "Home", href: "#hero" },
  { label: "Work", href: "#work" },
  { label: "Services", href: "#services" },
  { label: "Process", href: "#process" },
  { label: "About", href: "#about" },
  { label: "Awards", href: "#awards" },
  { label: "Contact", href: "#contact" },
] as const;

export const CONTACT = {
  whatsapp: "https://wa.me/910000000000",
  instagram: "https://instagram.com/",
  email: "hello@warriorsadvertisement.com",
  phone: "+91 00000 00000",
} as const;

/**
 * Media plates.
 *
 * `set`   — REALITY. The room the camera is standing in. Blurred by design.
 * `story` — THE FILM. What the monitor is showing. Must stay sharp: this plate
 *           scales up to fill the viewport during the enter-the-monitor move.
 *
 * Replace the files at these paths; no component changes required.
 * See ASSETS.md for the full spec.
 */
export const PLATES = {
  set: {
    mp4: "/videos/hero-set.mp4",
    webm: "/videos/hero-set.webm",
    poster: "/images/hero-set-poster.jpg",
    label: "Behind the scenes on a Warriors production set",
  },
  story: {
    mp4: "/videos/hero-story.mp4",
    webm: "/videos/hero-story.webm",
    poster: "/images/hero-story-poster.jpg",
    label: "Frame from a Warriors advertising film",
  },
} as const;

/** Breakpoint used by the JS layer. Keep in sync with Tailwind's `lg`. */
export const LG_QUERY = "(min-width: 1024px)";
