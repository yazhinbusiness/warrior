"use client";

import type { ReactNode } from "react";

import { useLenis } from "@/hooks/useLenis";

/**
 * Mounts Lenis once, at the root, and wires it to the GSAP ticker.
 *
 * Deliberately renders no wrapper element — a transformed or scroll-containing
 * ancestor would break `position: fixed` and ScrollTrigger pinning later on.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  useLenis();
  return <>{children}</>;
}
