import { PLATES } from "@/lib/constants";
import { ARCHIVE_IMAGES, type Chapter } from "@/data/process";

import { SceneInk } from "./SceneInk";

/**
 * ONE SHEET ON THE WALL.
 *
 * Every chapter is a physical thing somebody pinned up: paper with a tack
 * through it, tape on two corners, a number written in the margin and a note in
 * the director's hand. The contents differ; the object does not.
 *
 * Chapter 04 is the exception that the whole section is built around. It holds
 * BOTH the drawing and the photograph of the same composition, stacked, and the
 * camera decides how much of each you see by writing `--ink` and `--real` on the
 * sheet. That way the sketch-becomes-footage transformation is a function of
 * where the camera is, not a one-shot animation — so it runs backwards when you
 * scroll backwards, which a triggered tween would not.
 */
export function ChapterSheet({ chapter }: { chapter: Chapter }) {
  return (
    <>
      <span className="pw-frame__tack" aria-hidden="true" />
      <span className="pw-frame__tape pw-frame__tape--l" aria-hidden="true" />
      <span className="pw-frame__tape pw-frame__tape--r" aria-hidden="true" />

      <div className="pw-frame__paper">
        <Contents chapter={chapter} />
      </div>

      <div className="pw-frame__foot">
        <span className="pw-frame__no">{chapter.index}</span>
        <span className="pw-frame__name">{chapter.title}</span>
        <span className="pw-frame__scrawl">{chapter.scrawl}</span>
      </div>
    </>
  );
}

function Contents({ chapter }: { chapter: Chapter }) {
  switch (chapter.id) {
    /* ---- 01 · the brief ------------------------------------------------- */
    case "discover":
      return (
        <div className="pw-brief">
          <p className="pw-brief__head">Creative Brief</p>
          <p className="pw-brief__title">A room that feels lived in</p>

          <div className="pw-brief__grid">
            <div>
              <span className="pw-brief__k">Audience</span>
              <span className="pw-rule" style={{ width: "88%" }} />
              <span className="pw-rule" style={{ width: "62%" }} />
            </div>
            <div>
              <span className="pw-brief__k">Objective</span>
              <span className="pw-rule pw-rule--mark" style={{ width: "74%" }} />
              <span className="pw-rule" style={{ width: "48%" }} />
            </div>
          </div>

          {/* Who it is for, drawn the way a planner draws it. */}
          <svg viewBox="0 0 300 74" className="pw-ink" aria-hidden="true">
            <g className="pw-ink__line">
              <circle cx="62" cy="38" r="27" />
              <circle cx="112" cy="38" r="27" />
              <circle cx="162" cy="38" r="27" />
              <path d="M212 24 h74 M212 38 h58 M212 52 h70" />
            </g>
            <circle cx="112" cy="38" r="27" className="pw-ink__fill" />
          </svg>

          <p className="pw-brief__foot">
            Not the shot list. Not yet.
          </p>
        </div>
      );

    /* ---- 02 · the sketch and the references ----------------------------- */
    case "ideate":
      return (
        <div className="pw-ideate">
          <div className="pw-ideate__draw">
            <SceneInk />
          </div>

          <div className="pw-strip" aria-hidden="true">
            {[ARCHIVE_IMAGES[1], ARCHIVE_IMAGES[4], ARCHIVE_IMAGES[5]].map((src, i) => (
              <span key={i} className="pw-strip__tile">
                <img src={src} alt="" loading="lazy" decoding="async" />
              </span>
            ))}
            <span className="pw-swatches">
              <i style={{ background: "#3a2a1c" }} />
              <i style={{ background: "#c08a3e" }} />
              <i style={{ background: "#e6dccb" }} />
              <i style={{ background: "#1b1512" }} />
            </span>
          </div>
        </div>
      );

    /* ---- 03 · the plan --------------------------------------------------- */
    case "pre":
      return (
        <div className="pw-pre">
          <div className="pw-pre__left">
          {/* Lighting, drawn from above the way a gaffer reads it. */}
          <svg viewBox="0 0 180 150" className="pw-ink pw-pre__diagram" aria-hidden="true">
            <g className="pw-ink__line pw-ink--firm">
              <circle cx="90" cy="82" r="12" />
              <path d="M90 70 v-8" />
              <rect x="24" y="30" width="26" height="16" rx="1" />
              <path d="M50 40 L78 72" markerEnd="url(#pw-tip)" />
              <rect x="130" y="34" width="26" height="16" rx="1" />
              <path d="M130 44 L102 74" markerEnd="url(#pw-tip)" />
              <rect x="74" y="126" width="30" height="14" rx="1" />
              <path d="M89 126 L89 98" markerEnd="url(#pw-tip)" />
            </g>
            <defs>
              <marker id="pw-tip" markerWidth="7" markerHeight="7" refX="5.5" refY="2.6" orient="auto">
                <path d="M0 0 L5.5 2.6 L0 5.2 z" />
              </marker>
            </defs>
            <text x="24" y="26" className="pw-ink__label">KEY</text>
            <text x="130" y="30" className="pw-ink__label">FILL</text>
            <text x="108" y="137" className="pw-ink__label">BACK</text>
          </svg>

            <span className="pw-polaroid pw-pre__recce">
              <img src={ARCHIVE_IMAGES[3]} alt="" loading="lazy" decoding="async" />
              <em>recce · unit 1</em>
            </span>
          </div>

          <ul className="pw-shots">
            <li><b>14A / 1</b><span>wide · 32mm · slow push</span></li>
            <li><b>14A / 2</b><span>mid · 50mm · static</span></li>
            <li><b>14B / 1</b><span>insert · 85mm · macro</span></li>
            <li><b>15A / 1</b><span>track left · 32mm</span></li>
            <li><b>15A / 3</b><span>tight · 85mm · rack</span></li>
          </ul>
        </div>
      );

    /* ---- 04 · the drawing becomes the shot ------------------------------- */
    case "production":
      return (
        <div className="pw-shoot">
          <img
            className="pw-shoot__real"
            src={PLATES.story.poster}
            alt={PLATES.story.label}
            loading="lazy"
            decoding="async"
          />
          <span className="pw-shoot__ink" aria-hidden="true">
            <SceneInk firm />
          </span>
          {/* The camera's own furniture is NOT here: it belongs to the
              viewport, not to the sheet. See .pw__hud in ProcessSequence —
              anchored to the paper it would scale with the push and fly off
              the edges of a phone long before the frame was full. */}
        </div>
      );

    /* ---- 05 · the suite -------------------------------------------------- */
    case "post":
      return (
        <div className="pw-post">
          <img
            className="pw-post__viewer"
            src={PLATES.story.poster}
            alt=""
            loading="lazy"
            decoding="async"
          />

          <span className="pw-post__wheels" aria-hidden="true">
            <i /><i /><i />
          </span>

          {/* Timeline and waveform: the shape of an edit, not a screenshot of one. */}
          <span className="pw-post__tl" aria-hidden="true">
            <b style={{ width: "18%" }} />
            <b style={{ width: "9%" }} />
            <b style={{ width: "27%", background: "var(--color-gold)" }} />
            <b style={{ width: "14%" }} />
            <b style={{ width: "22%" }} />
            <b style={{ width: "10%" }} />
          </span>
          <span className="pw-post__wave" aria-hidden="true">
            {WAVE.map((h, i) => (
              <i key={i} style={{ height: `${h}%` }} />
            ))}
          </span>
          <span className="pw-post__scope" aria-hidden="true" />
        </div>
      );

    /* ---- 06 · the master ------------------------------------------------- */
    case "delivery":
      return (
        <div className="pw-final">
          <img
            src={PLATES.story.poster}
            alt={PLATES.story.label}
            loading="lazy"
            decoding="async"
          />
          <span className="pw-final__bar" aria-hidden="true"><i /></span>
          <span className="pw-final__ratios" aria-hidden="true">
            {["16:9", "9:16", "1:1", "4:5"].map((r) => (
              <em key={r}>{r}</em>
            ))}
          </span>
          <span className="pw-final__tag" aria-hidden="true">Master · Delivered</span>
        </div>
      );
  }
}

/**
 * A fixed waveform.
 *
 * Deliberately a constant and not Math.random(): the sheet re-renders whenever
 * the chapter changes, and a waveform that reshuffled every time would read as
 * a glitch rather than as audio.
 */
const WAVE = [
  18, 34, 26, 52, 71, 44, 30, 62, 88, 57, 39, 24, 46, 68, 92, 61,
  35, 22, 41, 74, 58, 33, 49, 80, 66, 42, 27, 55, 76, 48, 31, 20,
];
