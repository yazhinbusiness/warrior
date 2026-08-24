"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { CameraMonitor } from "@/components/CameraMonitor/CameraMonitor";
import { HeroCopy } from "@/components/Hero/HeroCopy";
import { SetBackdrop } from "@/components/Hero/SetBackdrop";
import { WorkIndex } from "@/components/Work/WorkIndex";
import { WorkMedia } from "@/components/Work/WorkMedia";
import { RigReveal } from "./RigReveal";
import { LensAssembly, LensChrome } from "@/components/Services/LensAssembly";
import { ServicePanel } from "@/components/Services/ServicePanel";
import { WORK } from "@/data/work";
import { SERVICES } from "@/data/services";
import { useTakeCycle } from "@/hooks/useTakeCycle";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";

if (typeof window !== "undefined") gsap.registerPlugin(ScrollTrigger);

/* ---------------------------------------------------------------------------
 * Scroll budget, in viewport heights. These are the only numbers that set the
 * pacing of the whole sequence — the timeline uses the same units, so scroll
 * distance and animation duration can never drift apart.
 * ------------------------------------------------------------------------- */
const ENTRY_VH = 130;                       // travelling into the monitor
const SEG_VH = 70;                          // each of the six work segments
const PULL_VH = 120;                        // pulling back out of the camera
const SVC_VH = 52;                          // each service in the lens
const OUTRO_VH = 118;                       // lens pulls back, the rig is revealed

const WORK_START = ENTRY_VH;
const PULL_START = WORK_START + SEG_VH * WORK.length;
const SVC_START = PULL_START + PULL_VH;
const OUTRO_START = SVC_START + SVC_VH * SERVICES.length;
const TOTAL = OUTRO_START + OUTRO_VH;

/** Fraction of a segment spent on the cut itself; the rest is hold. */
const CUT_RATIO = 0.42;

/** Degrees between neighbours on the service ring. */
const RING_STEP = 360 / SERVICES.length;

/**
 * HERO → ENTER THE MONITOR → WORK.
 *
 * One pinned, scrubbed sequence in a single shared camera space. The monitor
 * that fills the viewport during Work is the SAME DOM node that sits on the
 * rig in the hero — it is never swapped, faded to, or replaced. That is the
 * entire trick, and everything else here exists to protect it.
 */
export function ReelSequence() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const travelRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef<HTMLDivElement>(null);
  const shutterRef = useRef<HTMLDivElement>(null);
  const bladeTop = useRef<HTMLSpanElement>(null);
  const bladeBottom = useRef<HTMLSpanElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lensRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const blackRef = useRef<HTMLDivElement>(null);
  const rigRevealRef = useRef<HTMLDivElement>(null);
  const studioRef = useRef<HTMLDivElement>(null);
  const chromeRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);

  /**
   * Where we are in the one continuous move.
   *   hero — outside, looking at the monitor on its arm
   *   work — the viewport IS the monitor
   *   rig  — back outside, and now we can see the camera holding it
   */
  const [stage, setStage] = useState<"hero" | "work" | "rig">("hero");
  /** -1 while outside the monitor; 0–5 once inside it. */
  const [active, setActive] = useState(-1);
  /** Which service is at the front of the ring. */
  const [service, setService] = useState(0);
  const reduced = usePrefersReducedMotion();

  // The shoot only runs while we are outside looking in, before the pullback.
  // A slate popping up mid-Work, or while the rig is the selector, would be
  // nonsense — the camera is not between takes then.
  const take = useTakeCycle(stage === "hero");

  /**
   * Jump the reel to a given service.
   *
   * Everything is scroll-derived, so "select service N" is really "scroll to
   * the position where service N is showing" — which keeps the arrows, the
   * next-row and the scrollbar as one source of truth instead of three.
   */
  const goToService = (n: number) => {
    const section = sectionRef.current;
    if (!section) return;
    const scrollable = section.offsetHeight - window.innerHeight;
    const vh = SVC_START + (n + 0.5) * SVC_VH;
    const y = section.offsetTop + (vh / TOTAL) * scrollable;
    const lenis = (window as unknown as { __lenis?: { scrollTo: (t: number, o?: object) => void } }).__lenis;
    if (lenis) lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  useEffect(() => {
    if (reduced) return;
    const section = sectionRef.current;
    const pin = pinRef.current;
    const travel = travelRef.current;
    const rig = rigRef.current;
    const screen = screenRef.current;
    if (!section || !pin || !travel || !rig || !screen) return;

    /* --------------------------------------------------------------------
     * Measurement.
     *
     * Rather than guessing a scale that "looks about right", we compute the
     * exact transform that lands the SCREEN precisely over the viewport, at
     * any window size. Everything is measured relative to the pin box, so the
     * result is independent of where the page happens to be scrolled when
     * ScrollTrigger refreshes.
     * ------------------------------------------------------------------ */
    /* Raw pin-relative geometry, refreshed on every resize.
       Nothing here is a finished transform — the transform is SOLVED from this
       every frame in onUpdate. Handing measured values to GSAP as
       function-based tween targets does not survive a resize: the timeline
       caches what those functions returned the first time, and neither
       `invalidateOnRefresh` nor an explicit invalidate + forced render
       re-evaluates them. Deriving the transform per frame cannot go stale. */
    const geo = {
      ready: false,
      sx: 0, sy: 0,       // screen centre, relative to the pin centre
      tx: 0, ty: 0,       // travel-wrapper centre, same frame of reference
      screenW: 1, screenH: 1,
      pinW: 1, pinH: 1,
      glassDx: 0, glassDy: 0, glassW: 1, glassH: 1,
      lensDx: 0, lensDy: 0,
    };

    /** Clip radii, in the screen's own unscaled pixels. */
    const glassTarget = { rx: 4000, ry: 4000 };

    /**
     * Translate that lands the screen's centre on `dest`, for a scale applied
     * about the travel wrapper's centre. Pin-relative, so the answer holds
     * wherever the page happens to be scrolled.
     */
    const solveXY = (scale: number, destX: number, destY: number) => ({
      x: destX - (geo.tx + (geo.sx - geo.tx) * scale),
      y: destY - (geo.ty + (geo.sy - geo.ty) * scale),
    });

    /** Fill the viewport. 1.02 of overscale hides sub-pixel seams. */
    const entryScale = () =>
      Math.max(geo.pinW / geo.screenW, geo.pinH / geo.screenH) * 1.02;

    /** Cover the elliptical front element, on whichever axis demands more. */
    const glassScale = () =>
      Math.max(geo.glassW / geo.screenW, geo.glassH / geo.screenH) * 1.04;

    const measure = () => {
      /* Every transform the timeline owns must be neutral before anything is
         measured. ScrollTrigger refreshes on resize — including a phone's
         address bar sliding away mid-scroll — and if the lens still carries the
         scale from an in-flight tween at that moment, the glass is measured at
         the wrong size and the picture is clipped to a shape that no longer
         matches the ring. */
      gsap.set(travel, { scale: 1, x: 0, y: 0 });
      gsap.set(rig, { rotateY: 0, rotateZ: 0 });
      gsap.set([lensRef.current, chromeRef.current].filter(Boolean), {
        scale: 1, x: 0, y: 0,
      });

      const p = pin.getBoundingClientRect();
      const s = screen.getBoundingClientRect();
      const t = travel.getBoundingClientRect();
      if (!s.width || !p.width) return;

      const pcx = p.left + p.width / 2;
      const pcy = p.top + p.height / 2;

      geo.pinW = p.width;
      geo.pinH = p.height;
      geo.screenW = s.width;
      geo.screenH = s.height;
      geo.sx = s.left + s.width / 2 - pcx;
      geo.sy = s.top + s.height / 2 - pcy;
      geo.tx = t.left + t.width / 2 - pcx;
      geo.ty = t.top + t.height / 2 - pcy;

      /* WHERE THE LENS ITSELF IS.
         It is NOT in the middle of the pin — the Services layout puts the
         barrel to the right of the index — and it scales about its OWN centre.
         So when the lens shrinks, its glass moves toward the lens's centre,
         not toward the pin's. Without this the picture drifts out of the
         front element on the pull-back, which is exactly what it did. */
      const lensEl = lensRef.current;
      if (lensEl) {
        const l = lensEl.getBoundingClientRect();
        if (l.width) {
          geo.lensDx = l.left + l.width / 2 - pcx;
          geo.lensDy = l.top + l.height / 2 - pcy;
        }
      }

      /* The glass is an ELLIPSE — the barrel is turned three-quarters away — so
         the clip is an ellipse too. Both radii are expressed in the screen's
         own unscaled pixels, which is why they stay constant across a resize:
         the scale compensates. */
      const glassEl = glassRef.current;
      if (glassEl) {
        const g = glassEl.getBoundingClientRect();
        if (g.width) {
          geo.glassW = g.width;
          geo.glassH = g.height;
          geo.glassDx = g.left + g.width / 2 - pcx;
          geo.glassDy = g.top + g.height / 2 - pcy;
          const sc = glassScale();
          glassTarget.rx = g.width / 2 / sc;
          glassTarget.ry = g.height / 2 / sc;
        }
      }

      geo.ready = true;
    };

    /* --------------------------------------------------------------------
     * The travelling picture, solved per frame.
     *
     * Three resting states, lerped in (scale, destination) space rather than
     * in raw transform values — so the screen's centre lands exactly where it
     * should at every point in between:
     *
     *   hero   scale 1, sitting where layout put it
     *   work   filling the viewport
     *   lens   covering the front element
     * ------------------------------------------------------------------ */
    /**
     * THE LENS'S OWN SCALE — one owner, one function.
     *
     * It does two things over the section: it arrives slightly large and
     * settles, which reads as the barrel coming toward us rather than fading
     * up; and at the end it pulls away from us to reveal the rig.
     *
     * Both used to be tweens. That was a bug waiting to happen and it happened:
     * a timeline tween does not stop writing when it finishes, it re-applies
     * its end value on every tick, so a per-frame `set` on the same property
     * fights it and wins or loses depending on which ran last. The picture
     * clipped inside the glass is solved from this number, so the moment the
     * two disagreed the shot slid out of the lens. Anything the picture depends
     * on has to be solved here, with the picture.
     */
    const LENS_IN_0 = PULL_START + PULL_VH * 0.24;
    const LENS_IN_1 = LENS_IN_0 + PULL_VH * 0.5;

    const lensScale = (p: number) => {
      let k = 1;
      if (p < LENS_IN_0) {
        k = 1.22;
      } else if (p < LENS_IN_1) {
        const u = (p - LENS_IN_0) / (LENS_IN_1 - LENS_IN_0);
        k = 1.22 + (1 - 1.22) * (1 - (1 - u) * (1 - u)); // power2.out
      }
      if (p >= OUTRO_START) {
        const u = Math.min(1, Math.max(0, (p - OUTRO_START) / (OUTRO_VH * 0.52)));
        // Accelerating away, the way a dolly leaves a mark.
        k *= 1 - 0.68 * (u * u);
      }
      return k;
    };

    const applyTravel = (p: number) => {
      if (!geo.ready) return;

      // Identity is simply "scale 1, destination = wherever layout put it".
      let sc = 1;
      let dx = geo.sx;
      let dy = geo.sy;

      const eScale = entryScale();
      const gScale = glassScale();

      if (p < WORK_START) {
        // Accelerating in: barely moves at first, then builds like a dolly.
        const u = Math.min(1, Math.max(0, p / ENTRY_VH));
        const e = u * u;
        sc = 1 + (eScale - 1) * e;
        dx = geo.sx * (1 - e);
        dy = geo.sy * (1 - e);
      } else if (p < PULL_START) {
        sc = eScale;
        dx = 0;
        dy = 0;
      } else {
        /* Inside the lens, or on the way in.
           `e` is how far the picture has arrived at the glass: 0 while it is
           still filling the viewport, 1 once it is the front element.

           The lens's own scale is applied in proportion to `e`, so it has no
           effect while the picture belongs to the viewport and full effect once
           the picture belongs to the lens. Because the lens scales about the
           pin's centre and the glass sits at a fixed offset from it, scaling
           BOTH the size and the destination by the same k is the identical
           similarity transform applied twice — and two copies of one number
           cannot disagree. */
        let e = 1;
        if (p < SVC_START) {
          // Decelerating out, mirroring the way we came in.
          const u = Math.min(1, Math.max(0, (p - PULL_START) / PULL_VH));
          e = 1 - (1 - u) * (1 - u);
        }

        /* Where the glass actually is once the lens is at scale k, solved from
           the lens's own centre rather than the pin's. Then lerp the picture
           from "filling the viewport" to "sitting in that glass" by e. Both
           ends of the lerp are real positions, so every point between them is
           one too. */
        const k = lensScale(p);
        const gx = geo.lensDx + k * (geo.glassDx - geo.lensDx);
        const gy = geo.lensDy + k * (geo.glassDy - geo.lensDy);

        sc = eScale + (gScale * k - eScale) * e;
        dx = gx * e;
        dy = gy * e;
      }

      /* --- The iris, solved from the same geometry ---
         Radii are in the screen's own unscaled pixels; the scale above does the
         rest. Deriving them here rather than tweening them keeps the clip and
         the transform impossible to disagree with each other. */
      let rx = geo.screenW * 0.75;
      let ry = geo.screenH * 0.75;

      if (p >= PULL_START) {
        const open = Math.min(
          1,
          Math.max(0, (p - (PULL_START + PULL_VH * 0.16)) / (PULL_VH * 0.72)),
        );
        // Smooth in and out, so the rectangle closes down without a hard stop.
        const e = open < 0.5 ? 2 * open * open : 1 - 2 * (1 - open) * (1 - open);
        rx = rx + (glassTarget.rx - rx) * e;
        ry = ry + (glassTarget.ry - ry) * e;
      }

      if (p >= SVC_START) {
        rx = glassTarget.rx;
        ry = glassTarget.ry;

        /* ONE SERVICE AT A TIME: at every boundary the aperture closes to a
           pinpoint and opens on the next piece of work. Measured as distance
           to the nearest boundary, so scrubbing backwards behaves identically. */
        const tSvc = (p - SVC_START) / SVC_VH;
        const nearest = Math.round(tSvc);
        const d = Math.abs(tSvc - nearest);
        const half = CUT_RATIO / 2;
        if (nearest > 0 && nearest < SERVICES.length && d < half) {
          const pinch = 0.02 + 0.98 * Math.pow(d / half, 0.75);
          rx *= pinch;
          ry *= pinch;
        }
      }

      gsap.set(travel, { scale: sc, ...solveXY(sc, dx, dy) });
      screen.style.setProperty("--clip-rx", String(rx));
      screen.style.setProperty("--clip-ry", String(ry));

      // The lens and its furniture ride exactly the number the picture rode.
      gsap.set([lensRef.current, chromeRef.current].filter(Boolean), {
        scale: lensScale(p),
      });
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          pin,
          scrub: 1,
          invalidateOnRefresh: true,
          /* An early pass so ScrollTrigger's own pin maths sees neutral
             transforms. The authoritative measurement is in onRefresh. */
          onRefreshInit: measure,
          /* Re-render the timeline against the freshly measured values.
             invalidate() clears the cached start/end values, but nothing
             repaints until the next scroll event — so on an orientation change
             the picture keeps the transform the OLD geometry produced until
             you move. Forcing a render closes that gap. */
          /* Measure HERE, not only in onRefreshInit.
             onRefreshInit runs before ScrollTrigger has re-sized the pinned
             element, so the pin box is still the previous viewport's. Anything
             derived from it — the glass's position, which is a percentage of
             the pin — comes out stale, while width-derived values (the lens is
             sized in vw) update. That mismatch is what left the picture sitting
             a viewport-delta away from the ring after a resize. */
          onRefresh: (self) => {
            measure();
            applyTravel(self.progress * TOTAL);
          },
          onUpdate: (self) => {
            const p = self.progress * TOTAL;
            applyTravel(p);

            // The pullback flips REC to STBY a little after it begins — the
            // camera stops rolling first, then the move starts.
            const nextStage =
              p < WORK_START ? "hero"
                : p < PULL_START + PULL_VH * 0.15 ? "work"
                  : "rig";
            setStage((prev) => (prev === nextStage ? prev : nextStage));

            const idx = nextStage !== "work"
              ? -1
              : Math.min(WORK.length - 1, Math.floor((p - WORK_START) / SEG_VH));
            setActive((prev) => (prev === idx ? prev : idx));

            /* Services. Driven straight from scroll position rather than from
               a proxy tween, so the focus ring, the active row and the player
               chrome are all derived from one number and can never disagree. */
            const raw = (p - SVC_START) / (SVC_VH * SERVICES.length);
            const t = Math.min(1, Math.max(0, raw));
            const n = Math.min(SERVICES.length - 1, Math.floor(t * SERVICES.length));
            setService((prev) => (prev === n ? prev : n));

            // Clockwise, a little over half a turn across all six.
            if (ringRef.current) {
              ringRef.current.style.transform = `rotate(${t * 300}deg)`;
            }

            // Player chrome: the bar fills across each service in turn.
            const within = t * SERVICES.length - n;
            if (barRef.current) {
              barRef.current.style.width = `${Math.min(100, within * 100)}%`;
            }
            if (timeRef.current) {
              const secs = Math.floor(within * SERVICES[n].duration);
              timeRef.current.textContent =
                `${String(Math.floor(secs / 60)).padStart(2, "0")}:${String(secs % 60).padStart(2, "0")}`;
            }
          },
        },
      });

      /* Pin the timeline's duration to the scroll budget.
         Without this, the timeline is only as long as its last tween ends —
         so scroll position and timeline position drift apart, and every
         position below lands somewhere other than the vh mark it names. This
         empty tween makes the mapping exactly 1:1, and keeps it that way when
         tweens are added or removed at the end. */
      tl.to({}, { duration: TOTAL }, 0);

      /* ---------------- ENTER THE MONITOR ---------------- */

      // power2.in on the travel: barely moves at first, then accelerates. It
      // reads as a dolly building speed, and it keeps the HUD near its true
      // size during the window where it is still visible.

      // The rig straightens as we arrive: the monitor turns to face us.
      tl.to(rig, { rotateY: 0, duration: ENTRY_VH * 0.8 }, 0);

      // Reality falls away. Targeted by class because the copy is two grid
      // areas — headline above the monitor, buttons below it on mobile.
      tl.to(".hero-copy", {
        y: -70, opacity: 0, duration: ENTRY_VH * 0.34,
      }, 0);
      tl.to(backdropRef.current, {
        opacity: 0, scale: 1.14, duration: ENTRY_VH * 0.8,
      }, ENTRY_VH * 0.05);

      // The monitor's own furniture hands over to the full-viewport Work HUD.
      // Both the HUD and the connector tags live INSIDE the screen, so they
      // scale with it — they have to be gone well before the screen is large
      // enough for that scaling to read as ballooning text.
      tl.to([".hud", ".monitor-ports"], {
        opacity: 0, duration: ENTRY_VH * 0.2,
      }, ENTRY_VH * 0.16);
      tl.fromTo(indexRef.current,
        { opacity: 0, y: 26 },
        { opacity: 1, y: 0, duration: ENTRY_VH * 0.3 },
        ENTRY_VH * 0.68,
      );

      /* ---------------- THE EDIT ---------------- */

      const cutDur = SEG_VH * CUT_RATIO;

      WORK.forEach((item, i) => {
        if (i === 0) return;                       // segment 01 is the plate
        const at = ENTRY_VH + i * SEG_VH - cutDur * 0.5;
        const layer = layerRefs.current[i];
        if (!layer) return;

        switch (item.cut) {
          /* Blades close, the clip changes behind them, blades open. The
             house cut — decisive, and it reads at any scrub speed. */
          case "shutter": {
            tl.fromTo(bladeTop.current, { height: "0%" },
              { height: "50.5%", duration: cutDur * 0.5 }, at);
            tl.fromTo(bladeBottom.current, { height: "0%" },
              { height: "50.5%", duration: cutDur * 0.5 }, at);
            tl.set(layer, { opacity: 1 }, at + cutDur * 0.5);
            tl.to(bladeTop.current, { height: "0%", duration: cutDur * 0.5 },
              at + cutDur * 0.5);
            tl.to(bladeBottom.current, { height: "0%", duration: cutDur * 0.5 },
              at + cutDur * 0.5);
            break;
          }

          /* The frame pulls up through the gate, the next one drops in —
             a reel advancing. The black band is the frame line. */
          case "reel": {
            tl.set(layer, { opacity: 1 }, at);
            tl.fromTo(layer,
              { yPercent: 104 },
              { yPercent: 0, duration: cutDur, ease: "power2.inOut" }, at);
            tl.fromTo(layer.querySelector(".work-layer__gate"),
              { opacity: 1 },
              { opacity: 0, duration: cutDur * 0.28 }, at + cutDur * 0.72);
            break;
          }

          /* A blade sweeps across. Used exactly once so it stays a
             punctuation mark rather than a tic. */
          case "wipe": {
            tl.set(layer, { opacity: 1 }, at);
            tl.fromTo(layer,
              { clipPath: "inset(0% 100% 0% 0%)" },
              { clipPath: "inset(0% 0% 0% 0%)", duration: cutDur, ease: "power2.inOut" },
              at);
            break;
          }

          /* Stills get time. No mechanism, just light changing. */
          case "dissolve": {
            tl.fromTo(layer,
              { opacity: 0, scale: 1.06 },
              { opacity: 1, scale: 1, duration: cutDur * 1.6, ease: "power1.inOut" },
              at - cutDur * 0.3);
            break;
          }
        }
      });

      // Photography breathes rather than cuts — a slow push that runs for the
      // whole of its own segment.
      const last = layerRefs.current[WORK.length - 1];
      if (last) {
        tl.to(last.querySelector("img"), {
          scale: 1.08, duration: SEG_VH, ease: "none",
        }, WORK_START + (WORK.length - 1) * SEG_VH);
      }

      /* ---------------- THE PULLBACK ----------------
         The reveal the whole site has been building to: the viewport stops
         being the picture and becomes a monitor again, and the camera that was
         holding it all along assembles into view.

         power2.out mirrors the entry's power2.in — decelerating out of the
         shot the way the entry accelerated into it. */


      /* The rectangle becomes the front element.
         Clipping the screen to a shrinking circle — rather than fading one
         thing out and another in — is what makes "screen to camera" a single
         continuous object instead of a cut. The radius is driven through a
         custom property because GSAP interpolates a bare number far more
         reliably than a clip-path function string. */
      // The metal dissolves as the circle closes, leaving only the picture to
      // become the front element.
      tl.to(".monitor-chassis", {
        "--bezel-a": 0, duration: PULL_VH * 0.34,
      }, PULL_START + PULL_VH * 0.2);


      // Straighten the hero's tilt as the picture arrives on the lens axis.
      tl.to(rig, {
        rotateY: 0, rotateZ: 0, duration: PULL_VH * 0.6,
      }, PULL_START + PULL_VH * 0.2);

      /* Reset the reel's layers so the glass arrives on service 01.
         The same six media layers that carried the Work edit now carry
         Services — one asset set, two uses — so they are rewound rather than
         hidden, and revealed again one aperture at a time below. */
      layerRefs.current.forEach((layer, i) => {
        if (i > 0 && layer) tl.set(layer, { opacity: 0, clearProps: "clipPath,yPercent" }, PULL_START + PULL_VH * 0.1);
      });

      // Reality comes back behind the glass — the room the camera stands in.
      tl.to(backdropRef.current, {
        opacity: 0.62, scale: 1.1, duration: PULL_VH * 0.6,
      }, PULL_START + PULL_VH * 0.1);

      // The edit's furniture clears first — we are leaving the picture.
      tl.to([indexRef.current, ".work-hud"], {
        opacity: 0, duration: PULL_VH * 0.22,
      }, PULL_START);

      // The studio behind the camera comes up as the picture recedes.
      tl.to(studioRef.current, {
        opacity: 1, duration: PULL_VH * 0.55,
      }, PULL_START + PULL_VH * 0.12);

      // The barrel builds around the picture. Opacity only — its SCALE is
      // solved in applyTravel alongside the picture it has to agree with.
      tl.fromTo(lensRef.current,
        { opacity: 0 },
        { opacity: 1, ease: "power2.out", duration: PULL_VH * 0.6 },
        PULL_START + PULL_VH * 0.24,
      );

      tl.to([panelRef.current, chromeRef.current], {
        opacity: 1, duration: PULL_VH * 0.3,
      }, PULL_START + PULL_VH * 0.7);

      /* ---------------- THE APERTURE ----------------
         One service at a time. Between each, the iris closes to a pinpoint and
         opens again on the next piece of work — the aperture doing the cut,
         which is the only transition a lens can honestly make. The focus ring
         is turning throughout, so the two read as one mechanism. */
      const apDur = SVC_VH * 0.44;

      for (let i = 1; i < SERVICES.length; i++) {
        const at = SVC_START + i * SVC_VH - apDur / 2;
        const layer = layerRefs.current[i];

        // The aperture itself is solved per frame; the timeline only needs to
        // swap the work behind it, exactly at the pinch.
        if (layer) tl.set(layer, { opacity: 1 }, SVC_START + i * SVC_VH);
      }

      /* ---------------- OUT TO PROCESS ----------------
         Not a cut. The camera pulls off its own lens; the rig it was mounted
         on comes out of the dark around it; the crew resolve behind that; then
         the key falls away and leaves the room black, which is exactly where
         the storyboard wall picks the shot up. The scale of the pull is solved
         per frame in applyTravel — everything below is only light. */

      // The service furniture steps off first: it belongs to the close-up.
      tl.to([panelRef.current, chromeRef.current], {
        opacity: 0, duration: OUTRO_VH * 0.22,
      }, OUTRO_START);

      // The set behind the lens comes back up as we retreat into the room.
      tl.to(studioRef.current, {
        opacity: 0.55, ease: "power1.out", duration: OUTRO_VH * 0.3,
      }, OUTRO_START + OUTRO_VH * 0.05);

      // The rig, then the crew standing behind it.
      tl.fromTo(rigRevealRef.current,
        { opacity: 0, scale: 1.16 },
        { opacity: 1, scale: 1, ease: "power2.out", duration: OUTRO_VH * 0.42 },
        OUTRO_START + OUTRO_VH * 0.1,
      );

      // Then the key goes out. The room, not a cut to black.
      tl.to(rigRevealRef.current, {
        opacity: 0, ease: "power2.in", duration: OUTRO_VH * 0.24,
      }, OUTRO_START + OUTRO_VH * 0.68);

      tl.to(blackRef.current, {
        opacity: 1, ease: "power2.inOut", duration: OUTRO_VH * 0.3,
      }, OUTRO_START + OUTRO_VH * 0.66);

      /* ---------------- THE RING ----------------
         Scroll turns the rig. Each service comes to the front of the ellipse in
         turn, and the one at the front is the one the lens is pointed at.

         One full turn minus a step, so the last service lands at the front
         rather than wrapping past it. */

    }, sectionRef);

    return () => ctx.revert();
  }, [reduced]);

  /* ------------------------------------------------------------------ */

  // Reduced motion gets the same content with none of the choreography: the
  // hero at rest, then the work as an ordinary, readable list. Simplified
  // transitions, not a stripped page.
  if (reduced) return <ReelStatic take={take} />;

  const currentClip = active >= 0 ? WORK[active].clip : take.clip;
  const svc = Math.max(0, service);

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="reel"
      style={reduced ? undefined : { height: `${100 + TOTAL}svh` }}
    >
      <div ref={pinRef} className="reel__pin">
        <SetBackdrop ref={backdropRef} phase={take.phase} />

        {/* The studio the camera is standing in. Black until the pullback. */}
        <div ref={studioRef} className="studio" aria-hidden="true" />

        <div className="reel__layout">
          <HeroCopy />

          <div className="reel__stage monitor-stage">
            <CameraMonitor
              ref={travelRef}
              rigRef={rigRef}
              screenRef={screenRef}
              take={stage === "hero" ? take : { ...take, phase: "roll", clip: currentClip }}
              // STBY once we are back outside: the take is in the can, and the
              // brief calls for REC to change on the pullback.
              rec={stage !== "rig"}
              // The hero's arm belongs to the hero. On the rig the monitor is
              // mounted to the camera's own handle instead.
              mounted={stage === "hero"}
            >
              <WorkMedia layerRefs={layerRefs} />

              {/* The cut shutter. Lives inside the screen so it scales with
                  it and is clipped by it — at full size it spans the viewport. */}
              <div ref={shutterRef} className="cut-shutter" aria-hidden="true">
                <span ref={bladeTop} className="cut-shutter__blade cut-shutter__blade--top" />
                <span ref={bladeBottom} className="cut-shutter__blade cut-shutter__blade--bottom" />
              </div>
            </CameraMonitor>
          </div>
        </div>

        {/* The lens that was holding the picture all along. Its glass is empty —
            the monitor flies into it and is clipped to that circle. */}
        <LensAssembly
          ref={lensRef}
          glassRef={glassRef}
          ringRef={ringRef}
          active={svc}
        />
        <LensChrome ref={chromeRef} barRef={barRef} timeRef={timeRef} active={svc} />
        <ServicePanel ref={panelRef} active={svc} onGo={goToService} />

        {/* Photography is the final frame. Then the camera backs off it and
            the rig it was mounted on is standing there in the dark. */}
        <RigReveal ref={rigRevealRef} />
        <div ref={blackRef} className="svc-blackout" aria-hidden="true" />

        <WorkIndex ref={indexRef} active={Math.max(0, active)} />

        {/* Full-viewport camera furniture, once we are inside. */}
        <div className="work-hud" data-in={active >= 0} aria-hidden="true">
          <span className="work-hud__rec">
            <i /> REC
          </span>
          <span className="hud-type">A002 {currentClip}</span>
          <span className="hud-type ml-auto">
            {String(Math.max(1, active + 1)).padStart(2, "0")} / {String(WORK.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </section>
  );
}

/**
 * The reduced-motion path.
 *
 * Same story, told without the camera move: the hero at rest, then the reel as
 * an ordinary list anyone can read at their own pace. The rule is simplified
 * choreography, never removed content.
 */
function ReelStatic({ take }: { take: ReturnType<typeof useTakeCycle> }) {
  return (
    <>
      <section id="hero" className="reel">
        <div className="reel__pin">
          <SetBackdrop phase={take.phase} />
          <div className="reel__layout">
            <HeroCopy />
            <div className="reel__stage monitor-stage">
              <CameraMonitor take={take} />
            </div>
          </div>
        </div>
      </section>

      <section id="work" className="mx-auto max-w-[var(--shell)] px-6 py-24 sm:px-10 xl:px-16">
        <p className="eyebrow flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold/70" />
          Selected Work
        </p>
        <ul className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {WORK.map((item) => (
            <li key={item.id}>
              <div className="relative aspect-video overflow-hidden bg-ink-2">
                {item.kind === "motion" ? (
                  <video
                    className="h-full w-full object-cover"
                    poster="/images/hero-story-poster.jpg"
                    muted
                    playsInline
                    preload="none"
                    aria-label={item.title}
                  />
                ) : (
                  <img
                    src={item.src}
                    alt={`${item.title} — ${item.category} for ${item.client}`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <p className="hud-type mt-4 text-[0.58rem] text-gold">{item.index}</p>
              <h3 className="display mt-1 text-xl text-bone">{item.title}</h3>
              <p className="hud-type mt-1 text-[0.58rem] text-ash">
                {item.category} <span className="text-gold-dim">/</span> {item.client}{" "}
                <span className="text-gold-dim">/</span> {item.year}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section id="services" className="mx-auto max-w-[var(--shell)] px-6 py-24 sm:px-10 xl:px-16">
        <p className="eyebrow flex items-center gap-3">
          <span className="inline-block h-px w-8 bg-gold/70" />
          What we do
        </p>
        <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s) => (
            <li key={s.id}>
              <p className="hud-type text-[0.58rem] text-gold">{s.index}</p>
              <h3 className="display mt-2 text-xl text-bone">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ash">{s.copy}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
