# Asset guide — WARRIORS ADVERTISEMENT

Everything visual is swappable by **replacing a file**. No component changes,
no code edits. This document is the contract.

---

## The one idea to protect

There are two plates in the hero and they must never show the same thing:

| Plate | Shows | Feels | File |
|---|---|---|---|
| **SET** | Reality — the room, the crew, the haze, the gear | Soft, dark, receding | `public/videos/hero-set.*` |
| **STORY** | The film — what the camera is pointing at | Sharp, lit, in focus | `public/videos/hero-story.*` |

The background is the world. The monitor is the story. Every later section is
built on that split — in the next milestone the viewport travels *into* the
monitor, which only means something if the monitor is somewhere else.

The current placeholders get this exactly right: the background is a set being
lit, and the monitor is that same set shot clean. Same universe, two truths.
Keep that relationship when you replace them.

---

## Current files

| Path | What it is | Size |
|---|---|---|
| `public/videos/hero-set.mp4` / `.webm` | Background plate, 1280×720, 14s loop | ~500 KB / ~400 KB |
| `public/videos/hero-story.mp4` / `.webm` | Monitor plate, 1920×1080, 18s loop | ~2.8 MB / ~1.0 MB |
| `public/images/hero-set-poster.jpg` | Background poster frame | ~56 KB |
| `public/images/hero-story-poster.jpg` | Monitor poster frame | ~200 KB |
| `source/home_background.png` | Source still for the set plate | — |
| `source/home_monitor.png` | Source still for the monitor plate | — |

`source/` is never served to the browser. It exists so the plates can be
regenerated.

---

## Replacing with real footage

### Background plate — "the set"

- **Content:** a working set. Practical tungsten, haze, crew moving slowly,
  gear in frame. Shallow depth of field.
- **Single continuous take. No cuts.** A cut behind the page shatters the
  illusion of a real room; the eye reads it as a slideshow instantly.
- **Duration:** 12–20s, and the last frame should be close to the first so the
  loop does not visibly snap.
- **Resolution: 1280×720 is correct — do not supply 4K.** This plate is blurred
  and darkened by design. Blurred 720p is visually identical to blurred 4K and
  a fraction of the weight.
- **Audio:** none. Strip the track entirely.
- **Target weight:** under 800 KB.

### Monitor plate — "the story"

- **Content:** Warriors' strongest actual work. This is the first real thing a
  client sees.
- **Resolution: 1920×1080 minimum, 2560×1440 preferred.** This plate scales up
  to fill the entire viewport during the enter-the-monitor move, so softness
  here is the one place it will be visible.
- **Duration:** 15–25s.
- **Locked-off or slow-moving shots work best.** Fast cutting fights the scroll.
- **Target weight:** under 3 MB.

### Both

- Supply **MP4 (H.264, yuv420p, `+faststart`)** *and* **WebM (VP9)**. The
  browser picks; WebM is typically 40–60% smaller where supported.
- Extract a **poster JPG** from frame one. It is what shows before the video
  decodes and under `prefers-reduced-motion`.
- Filenames must match exactly. Nothing else needs to change.

### Encoding recipe

```bash
# MP4
ffmpeg -i input.mov -an -c:v libx264 -profile:v high -pix_fmt yuv420p \
       -crf 27 -preset slow -movflags +faststart hero-story.mp4

# WebM
ffmpeg -i input.mov -an -c:v libvpx-vp9 -crf 36 -b:v 0 -row-mt 1 hero-story.webm

# Poster
ffmpeg -i input.mov -vframes 1 -q:v 4 hero-story-poster.jpg
```

---

## Regenerating plates from stills

If you only have a photograph, `tools/make-plates-from-stills.py` turns it into
a convincing loop. It adds the four things that make a locked-off cinema frame
read as footage rather than a JPEG: a slow camera breathe, drifting haze,
practical-lamp flicker, and grain. All motion is sinusoidal, so the loop is
seamless by construction.

```bash
python3 tools/make-plates-from-stills.py          # both
python3 tools/make-plates-from-stills.py set      # just the background
```

Drop a replacement into `source/` under the same filename and re-run.

---

## Where the words live

| File | Contains |
|---|---|
| `src/data/hero.ts` | Headline, body copy, CTA labels, camera metadata values |
| `src/lib/constants.ts` | Brand name, nav links, contact details, plate paths |

Nothing user-facing is hardcoded inside a component.

---

## Camera metadata

The HUD values in `src/data/hero.ts` are real cine-camera fields, not
decoration. Worth keeping accurate — production people notice:

- `EI` (Exposure Index), **not** ISO. Cinema cameras report EI.
- `SHUTTER 180.0` is shutter *angle*, the film-standard 180°.
- `A002 C005` is reel and clip.
- Timecode runs live at 24fps from the start value. Battery drains and card
  remaining decreases while the page is open.

---

## Fonts

Self-hosted variable fonts, no runtime request to Google:

| Role | Current | Upgrade path |
|---|---|---|
| Display | Oswald | Druk Condensed, Monument Extended (licensed) |
| Body/UI | Inter | — |
| HUD | Roboto Mono | any mono with **tabular figures** |

Tabular figures on the mono are not optional — without them the running
timecode visibly jitters as digit widths change.

To swap the display face: drop a `.woff2` into `src/app/fonts/` and change the
`src` in `src/app/layout.tsx`. Every component reads `var(--font-display)`, so
that one line is the whole change.
