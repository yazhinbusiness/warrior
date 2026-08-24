/**
 * SELECTED WORK — the six segments of the edit.
 *
 * Scroll drives this list like a timeline. Each entry owns its media, its
 * metadata, and the transition used to CUT INTO it.
 *
 * All media here is placeholder. Swap the `src` values for real campaign
 * frames; nothing else changes. See ASSETS.md.
 */

/** How the edit cuts into this segment. */
export type CutType =
  /** Shutter blades close and open. The house style. */
  | "shutter"
  /** Frame slides up through the gate, like a reel advancing. */
  | "reel"
  /** Blade sweeps across. Used once, so it stays a punctuation mark. */
  | "wipe"
  /** Slow dissolve. Stills deserve time. */
  | "dissolve";

export interface WorkItem {
  id: string;
  index: string;
  category: string;
  title: string;
  client: string;
  year: string;
  /** `still` breathes slowly; `motion` plays. */
  kind: "motion" | "still";
  src: string;
  /** 9:16 media is letterboxed into a phone-shaped frame rather than cropped. */
  vertical?: boolean;
  cut: CutType;
  /** Advances on the camera HUD as the edit moves. */
  clip: string;
}

export const WORK: WorkItem[] = [
  {
    id: "ad",
    index: "01",
    category: "Ad Films",
    title: "The Night Drive",
    client: "Automotive",
    year: "2026",
    kind: "motion",
    src: "/videos/hero-story.mp4",
    cut: "shutter",
    clip: "C005",
  },
  {
    id: "brand",
    index: "02",
    category: "Brand Films",
    title: "Made By Hand",
    client: "Heritage Brand",
    year: "2025",
    kind: "still",
    src: "/images/work-02-brand.jpg",
    cut: "reel",
    clip: "C012",
  },
  {
    id: "product",
    index: "03",
    category: "Product Films",
    title: "First Light",
    client: "Consumer Tech",
    year: "2025",
    kind: "still",
    src: "/images/work-03-product.jpg",
    cut: "shutter",
    clip: "C019",
  },
  {
    id: "digital",
    index: "04",
    category: "Digital Campaigns",
    title: "Everything Moves",
    client: "Fintech",
    year: "2025",
    kind: "still",
    src: "/images/work-04-digital.jpg",
    cut: "wipe",
    clip: "C026",
  },
  {
    id: "social",
    index: "05",
    category: "Social Campaigns",
    title: "Nine Sixteen",
    client: "Lifestyle",
    year: "2024",
    kind: "still",
    src: "/images/work-05-social.jpg",
    vertical: true,
    cut: "reel",
    clip: "C033",
  },
  {
    id: "photo",
    index: "06",
    category: "Photography",
    title: "Stills From The Floor",
    client: "Editorial",
    year: "2024",
    kind: "still",
    src: "/images/work-06-photo.jpg",
    cut: "dissolve",
    clip: "C041",
  },
];
