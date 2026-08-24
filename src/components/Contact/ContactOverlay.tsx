"use client";

import { useEffect, useRef, useState } from "react";

import { CONTACT } from "@/lib/constants";

/* The form, short on purpose. Every field past six costs completions. */
const FIELDS = [
  { id: "type", label: "Project type", kind: "select" as const, required: true,
    options: ["Advertising film", "Brand film", "Product film", "Digital campaign", "Photography", "Something else"] },
  { id: "name", label: "Name", kind: "text" as const, required: true, autoComplete: "name" },
  { id: "email", label: "Email", kind: "email" as const, required: true, autoComplete: "email" },
  { id: "phone", label: "Phone / WhatsApp", kind: "tel" as const, required: false, autoComplete: "tel" },
  { id: "company", label: "Company", kind: "text" as const, required: false, autoComplete: "organization" },
  { id: "details", label: "Project details", kind: "textarea" as const, required: true },
  { id: "budget", label: "Budget range", kind: "select" as const, required: false,
    options: ["Not sure yet", "Under ₹5L", "₹5L – ₹15L", "₹15L – ₹40L", "₹40L+"] },
  { id: "timeline", label: "Timeline", kind: "select" as const, required: false,
    options: ["Exploring", "Within a month", "1–3 months", "3 months+"] },
];

/**
 * 11 — CONTACT, as a control room appearing over the scene.
 *
 * Not a page and not a rounded modal. The film behind it keeps its place — it
 * is only pushed out of focus, the way a rack focus works — and the interface
 * is drawn on top of it with a thin gold line, hard corners and generous
 * targets.
 *
 * The submit handler is deliberately a NO-OP that only changes state. There is
 * no endpoint here, and wiring this to an arbitrary form service would be
 * making a decision about where a client's leads go on their behalf. See
 * README for the two-line change that connects it.
 */
export function ContactOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [sent, setSent] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLButtonElement>(null);

  /* Escape closes, the page underneath must not scroll, and focus has to move
     into the overlay or a keyboard user is left behind the scene. */
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab") return;
      // Trap: an overlay you can tab out of is a dialog only for mouse users.
      const focusables = panelRef.current?.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("lenis-stopped");
    const t = window.setTimeout(() => firstRef.current?.focus(), 260);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("lenis-stopped");
      window.clearTimeout(t);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) setSent(false);
  }, [open]);

  if (!open) return null;

  return (
    <div className="co" role="dialog" aria-modal="true" aria-label="Start a project">
      <div className="co__scrim" aria-hidden="true" />
      {/* The line that draws itself across the screen before the room appears. */}
      <span className="co__line" aria-hidden="true" />

      <div ref={panelRef} className="co__panel">
        <button ref={firstRef} type="button" className="co__close hud-type" onClick={onClose}>
          × Close
        </button>

        {sent ? (
          <div className="co-done">
            <p className="hud-type co-done__rec"><em />REC</p>
            <h2 className="display co-done__title">Message received.<span>We&rsquo;ll be in touch.</span></h2>
            <span className="co-done__bar" aria-hidden="true"><i /></span>
            <button type="button" className="co-cta co-cta--ghost" onClick={onClose}>
              Back to the film →
            </button>
          </div>
        ) : (
          <>
            <header className="co__head">
              <h2 className="display co__title">Let&rsquo;s talk.</h2>
              <p className="co__sub">
                Tell us a little about the story you&rsquo;re trying to create.
              </p>
            </header>

            <form
              className="co__form"
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
            >
              {FIELDS.map((f, i) => (
                <label
                  key={f.id}
                  className={`co-field co-field--${f.kind}`}
                  style={{ animationDelay: `${0.14 + i * 0.06}s` }}
                >
                  <span className="hud-type co-field__label">
                    {f.label}
                    {f.required ? <i aria-hidden="true">*</i> : null}
                  </span>

                  {f.kind === "textarea" ? (
                    <textarea name={f.id} rows={4} required={f.required} />
                  ) : f.kind === "select" ? (
                    <select name={f.id} required={f.required} defaultValue="">
                      <option value="" disabled>Select…</option>
                      {f.options?.map((o) => <option key={o} value={o}>{o}</option>)}
                    </select>
                  ) : (
                    <input
                      type={f.kind}
                      name={f.id}
                      required={f.required}
                      autoComplete={"autoComplete" in f ? f.autoComplete : undefined}
                    />
                  )}
                </label>
              ))}

              <button type="submit" className="co-cta">Send project inquiry →</button>
            </form>

            <div className="co__direct">
              <p className="hud-type co__direct-label">Or reach us directly</p>
              <div className="co__direct-row">
                <a className="co-tile" href={CONTACT.whatsapp} target="_blank" rel="noreferrer noopener">
                  <Icon kind="whatsapp" />
                  <span>WhatsApp</span>
                </a>
                <a className="co-tile" href={CONTACT.instagram} target="_blank" rel="noreferrer noopener">
                  <Icon kind="instagram" />
                  <span>Instagram DM</span>
                </a>
                <a className="co-tile" href={`mailto:${CONTACT.email}`}>
                  <Icon kind="mail" />
                  <span>Email</span>
                </a>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Icon({ kind }: { kind: "whatsapp" | "instagram" | "mail" }) {
  const common = { viewBox: "0 0 24 24", "aria-hidden": true as const, className: "co-tile__icon" };
  if (kind === "whatsapp") {
    return (
      <svg {...common} fill="currentColor">
        <path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.1 14.9l-.3-.2-2.6.7.7-2.5-.2-.3A8 8 0 0 1 12 4zm-3.3 4.3c-.2 0-.5.1-.7.4-.2.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.7 2.8 4.3 3.8 2.1.8 2.5.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.6-.3-1.6-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.2.2-.3.2-.5.1-.3-.1-1.2-.5-2.2-1.4-.8-.7-1.4-1.6-1.5-1.9-.2-.3 0-.4.1-.5l.4-.5.3-.5v-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4z" />
      </svg>
    );
  }
  if (kind === "instagram") {
    return (
      <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.7">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg {...common} fill="none" stroke="currentColor" strokeWidth="1.7">
      <rect x="2.5" y="5" width="19" height="14" rx="2" />
      <path d="M3 7l9 6 9-6" />
    </svg>
  );
}
