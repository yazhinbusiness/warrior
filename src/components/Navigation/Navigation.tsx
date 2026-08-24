"use client";

import { useEffect, useState } from "react";

import { BRAND, NAV_LINKS } from "@/lib/constants";

/**
 * Minimal, elegant, deliberately not dominant.
 *
 * Condenses and takes on a translucent backing once the user leaves the hero,
 * so it stops competing with the footage. Mobile opens a full-screen cinematic
 * overlay rather than a dropdown.
 */
export function Navigation() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Escape closes the overlay, and the page underneath must not scroll while
  // it is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("lenis-stopped");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("lenis-stopped");
    };
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[80] transition-all duration-700 ${
          scrolled
            ? "bg-ink/70 py-3 backdrop-blur-md"
            : "bg-transparent py-5"
        }`}
        style={{ transitionTimingFunction: "var(--ease-cine)" }}
      >
        <nav
          aria-label="Primary"
          className="mx-auto flex w-full max-w-[var(--shell)] items-center gap-8 px-6 sm:px-10 xl:px-16"
        >
          {/* Wordmark */}
          <a href="#hero" className="flex items-center gap-3" aria-label={`${BRAND.full} home`}>
            <svg
              viewBox="0 0 40 34"
              className={`text-gold transition-all duration-700 ${scrolled ? "h-6" : "h-7"}`}
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M2 2 L11 30 L20 11 L29 30 L38 2"
                stroke="currentColor"
                strokeWidth="2.6"
                strokeLinecap="square"
                strokeLinejoin="miter"
              />
            </svg>
            <span className="leading-none">
              <span className="display block text-bone [font-size:clamp(.95rem,1.2vw,1.15rem)] [letter-spacing:.14em]">
                {BRAND.name}
              </span>
              <span
                className={`hud-type block overflow-hidden text-[0.5rem] text-ash-dim transition-all duration-700 ${
                  scrolled ? "max-h-0 opacity-0" : "mt-1 max-h-4 opacity-100"
                }`}
              >
                {BRAND.tagline}
              </span>
            </span>
          </a>

          {/* Desktop: the links themselves. A hamburger next to visible links
              is a second door into the same room. */}
          <ul className="ml-auto hidden items-center gap-9 lg:flex">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="hud-type group relative block py-1 text-[0.63rem] text-ash transition-colors duration-500 hover:text-bone"
                >
                  {l.label}
                  <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-gold transition-all duration-500 group-hover:w-full" />
                </a>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex items-center gap-4 lg:ml-0">
            <a
              href="#contact"
              className="hud-type hidden border border-bone/20 px-4 py-2.5 text-[0.6rem] text-bone transition-colors duration-500 hover:border-gold hover:text-gold sm:inline-block"
            >
              Start a project
            </a>

            {/* Mobile and tablet only — on desktop the links are already there. */}
            <button
              type="button"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              aria-expanded={open}
              className="flex items-center gap-2.5 py-2 text-ash transition-colors duration-500 hover:text-bone lg:hidden"
            >
              <span className="hud-type hidden text-[0.6rem] sm:inline">Menu</span>
              <span className="flex flex-col gap-[5px]" aria-hidden="true">
                <span className="block h-px w-5 bg-current" />
                <span className="block h-px w-5 bg-current" />
              </span>
            </button>
          </div>
        </nav>
      </header>

      {/* ---------------- Full-screen overlay ---------------- */}
      <div
        className={`fixed inset-0 z-[95] transition-opacity duration-700 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        style={{ transitionTimingFunction: "var(--ease-cine)" }}
        aria-hidden={!open}
      >
        <div className="absolute inset-0 bg-ink/97 backdrop-blur-xl" />
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(70% 60% at 78% 22%, rgba(217,164,65,.13), transparent 68%)",
          }}
        />

        <div className="relative flex h-full flex-col px-6 py-6 sm:px-10 xl:px-16">
          <div className="flex items-center justify-end">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="hud-type flex items-center gap-3 py-2 text-[0.62rem] text-ash transition-colors hover:text-gold"
            >
              Close
              <span aria-hidden="true" className="text-base leading-none">
                ✕
              </span>
            </button>
          </div>

          <ul className="mt-auto mb-auto space-y-1">
            {NAV_LINKS.map((l, i) => (
              <li key={l.href} className="flex items-baseline gap-5">
                <span className="hud-type w-6 text-[0.6rem] text-gold-dim">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="display block text-bone transition-colors duration-500 hover:text-gold [font-size:clamp(2.2rem,7vw,4.5rem)]"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          <p className="hud-type text-[0.58rem] text-ash-dim">{BRAND.footerLine}</p>
        </div>
      </div>
    </>
  );
}
