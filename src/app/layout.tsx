import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import "./globals.css";
import { BRAND } from "@/lib/constants";
import { SmoothScroll } from "@/components/SmoothScroll";
import { FilmGrain } from "@/components/ui/FilmGrain";
import { Navigation } from "@/components/Navigation/Navigation";

/* ---------------------------------------------------------------------------
 * Type system
 *
 * display — condensed editorial grotesk for movie-title headlines
 * sans    — neutral UI and body
 * mono    — camera metadata. Tabular figures are non-negotiable: without them
 *           a running timecode visibly jitters as digits change width.
 *
 * All three are self-hosted variable fonts committed to /src/app/fonts and
 * served from our own origin: no request to Google at runtime, no third-party
 * dependency in the critical path, and one file per family instead of one per
 * weight.
 *
 * The files are VENDORED rather than read out of node_modules. Reaching across
 * a `../../node_modules/...` path couples the build to a package layout that
 * differs between npm versions, platforms and installers — and when it breaks
 * it breaks at build time, on someone else's machine. A committed woff2 cannot.
 *
 * To swap in a licensed face (Druk Condensed, Monument Extended…), drop the
 * woff2 into /src/app/fonts and change the `src` below. Nothing else in the
 * codebase changes — every component reads var(--font-display).
 * ------------------------------------------------------------------------- */
const display = localFont({
  src: "./fonts/oswald-variable.woff2",
  variable: "--font-display",
  display: "swap",
  weight: "200 700",
  // Metric-matched fallback: kills the layout shift when the webfont lands.
  fallback: ["Arial Narrow", "Helvetica Neue", "sans-serif"],
  adjustFontFallback: false,
});

const sans = localFont({
  src: "./fonts/inter-variable.woff2",
  variable: "--font-sans",
  display: "swap",
  weight: "100 900",
  fallback: ["system-ui", "-apple-system", "Segoe UI", "sans-serif"],
  adjustFontFallback: false,
});

const mono = localFont({
  src: "./fonts/roboto-mono-variable.woff2",
  variable: "--font-mono",
  display: "swap",
  weight: "100 700",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
  adjustFontFallback: false,
});

/* The director's hand. Used only for annotations on the storyboard wall —
   never for anything a screen reader has to make sense of. */
const hand = localFont({
  src: "./fonts/caveat-variable.woff2",
  variable: "--font-hand",
  display: "swap",
  weight: "400 700",
  fallback: ["Segoe Script", "Bradley Hand", "cursive"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: `${BRAND.full} — Advertising Film Production & Photography`,
  description:
    "A creative production house crafting powerful advertising films, brand stories and visual experiences for forward-thinking brands.",
  openGraph: {
    title: `${BRAND.full}`,
    description: "Advertising films, brand films, photography and digital campaigns.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#080706",
  colorScheme: "dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable} ${mono.variable} ${hand.variable}`}>
      <body className="antialiased">
        <a
          href="#hero"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-gold focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>
        <SmoothScroll>
          <Navigation />
          <main>{children}</main>
        </SmoothScroll>
        <FilmGrain />
      </body>
    </html>
  );
}
