<<<<<<< HEAD
# WARRIORS ADVERTISEMENT

A cinematic interactive portfolio for an advertising film production house.

**Milestone 3 complete:** `HERO → [enter the monitor] → WORK → [pull back] →
SERVICES → [cut to black]`, as one pinned, scrubbed sequence sharing a single
camera space. CREATIVE PROCESS attaches to the end of this same sequence next.

---

## Run it

Requires **Node 20+**.

```bash
npm install
npm run dev          # http://localhost:3000
```

```bash
npm run build && npm start    # production
```

### If `npm install` fails

No `package-lock.json` ships with this project, and that is deliberate. The
lockfile is generated per machine because several dependencies resolve to
**platform-specific native binaries** — `@tailwindcss/oxide`, Next's SWC
compiler, `sharp`. A lockfile written on Linux pins the Linux builds of those,
and installing it on Windows or macOS asks npm for binaries that do not exist
for that platform.

If you hit an install error, clear everything and let npm resolve fresh:

```bash
npm run clean
rmdir /s /q node_modules        &:: Windows
rm -rf node_modules             #   macOS / Linux
del package-lock.json           &:: Windows, if one exists
npm install
```

Fonts are committed to `src/app/fonts/`, so nothing in the type system depends
on a package being installed at a particular path.

### Dropping a new build over an old checkout

Unzipping a newer milestone over an existing folder leaves the previous
`.next` build cache in place, and a stale cache can serve chunks from the old
module graph alongside the new HTML — which surfaces as phantom runtime errors
about props that look fine in the source. Clear it first:

```bash
npm run clean && npm run dev
```

---

## The idea

Two plates, and they must never show the same thing:

> The background is **reality** — the room, the crew, the haze.
> The monitor is **the story** — sharp, lit, the only thing in true focus.

If the monitor showed the room it stands in, travelling *into* it would take
the viewer somewhere they already are, and the whole conceit collapses.

### The shoot

A monitor playing a clip on a loop is a television. This one runs a **take
cycle**, which is what makes it a camera:

| Phase | What happens |
|---|---|
| `SLATE` | Clapper up, camera on standby, panel drops to bars |
| `ROLL` | REC — and the key light comes up on the set behind |
| `CUT` | Shutter closes, clip is banked, back to standby |

Each take reframes (wide → medium → close → tracking), advances the clip
number and changes the lens. The lighting change on the backdrop is the causal
link: the room and the picture are one event, seen twice.

### The travel

Scroll pins the sequence and carries the viewport into the monitor. The
monitor that fills the screen during Work is the **same DOM node** that sits on
the rig in the hero — never swapped, faded to, or replaced.

The scale is computed, not guessed: on every ScrollTrigger refresh the screen
is measured against the pin box and the exact transform that lands it over the
viewport is solved. Correct at any window size.

### The edit

Six segments, four cut types, all scrubbed — so scrolling back up runs the edit
backwards exactly:

- **shutter** — blades close, the clip changes behind them, blades open
- **reel** — the frame advances through the gate, black frame line and all
- **wipe** — used exactly once, so it stays punctuation rather than a tic
- **dissolve** — stills get time, then breathe for the rest of their segment

### The lens

At the end of the reel the picture does not fade into the lens — the
rectangle **closes down into the front element**. A clip-path ellipse shrinks on
the same travelling node while the monitor's machined body dissolves around it,
so "screen to camera" stays one continuous object rather than a cut.

Services then run one at a time inside the glass. The cut between them is the
**aperture**: the iris closes to a pinpoint, the work changes behind it, and it
opens on the next piece — the only transition a lens can honestly make. The
focus ring turns clockwise throughout, so the two read as one mechanism.

The six media layers that carry the Work edit are the same six that carry
Services. One asset set, two uses.

---

## Architecture

```
src/
  app/
    layout.tsx            fonts, metadata, chrome
    page.tsx              section composition
    globals.css           design tokens + the monitor's physical CSS
  components/
    Navigation/           links on desktop, full-screen overlay below lg
    Reel/ReelSequence.tsx the pinned master timeline — hero, entry, edit
    Hero/
      HeroCopy.tsx        headline + CTAs, as two grid areas
      SetBackdrop.tsx     reality; answers to the shoot
    CameraMonitor/
      CameraMonitor.tsx   chassis, mount, screen
      MonitorHUD.tsx      live camera overlay
      Slate.tsx           the clapperboard
    Work/
      WorkIndex.tsx       the static left index
      WorkMedia.tsx       the six stacked media layers
    Services/
      LensAssembly.tsx    the barrel, focus ring and front element
      ServicePanel.tsx    the index, arrows and mobile next-row
    app/fonts/            vendored variable woff2 — never read from node_modules
  hooks/
    useLenis.ts           smooth scroll ↔ GSAP ticker
    useTakeCycle.ts       the shoot
    useVideoPlate.ts      playback policy for background video
    useMediaQuery.ts / usePrefersReducedMotion.ts
  data/hero.ts            hero copy + camera metadata
  data/work.ts            the six reel segments
  data/services.ts        the six disciplines
source/                   source stills (never served)
tools/                    plate generation + screenshot harnesses
```

### Decisions worth knowing

**Pacing lives in five constants.** `ENTRY_VH`, `SEG_VH`, `PULL_VH`, `SVC_VH`
and `OUTRO_VH` at the top of `ReelSequence.tsx` drive both scroll distance and
animation duration, in the same units — so they can never drift apart. The
timeline's duration is pinned to that total with an empty tween; without it a
timeline is only as long as its last tween ends, and every position silently
lands somewhere other than the mark it names.

**Fonts are vendored, not resolved.** The woff2 files live in `src/app/fonts`
rather than being read across a `../../node_modules/...` path. That path is a
build-time dependency on a package layout which differs between npm versions
and platforms — and when it breaks, it breaks on someone else's machine.

**The HUD is DOM, not baked into the video.** It stays sharp when the monitor
scales, the timecode actually runs, and `REC → STBY` is a prop change rather
than a re-encode.

**Everything that ticks writes straight to the DOM through refs.** A 24fps
React re-render would contend with the scrubbed GSAP timelines.

**The monitor cannot crash the page.** It normalises its `take` against a
`DEFAULT_TAKE` resting state — set dressing driven by external state should
stand by when that state is malformed, not white-screen.

**Media layers stack rather than crossfade in pairs.** Cutting forward reveals
the next layer, cutting back hides it. That ordering is what makes the sequence
exactly reversible under scrub.

**Lenis runs on the GSAP ticker, not its own rAF loop.** Two independent loops
produce visible jitter in scrubbed animations.

**Blur is baked into the background plate, not applied in CSS.** A heavy
full-viewport blur is one of the most expensive things a compositor can be
asked to do.

**No Three.js.** These moves are perspective, scale and translate on a handful
of layers — work the compositor does at 60fps far more reliably than a WebGL
scene would. WebGL gets introduced only where it earns its place.

---

## Reviewing choreography

Screenshots beat guessing. Two harnesses, both against a running server.

They need Playwright, which is deliberately NOT a project dependency — a design
build should not carry a browser-automation package into production installs:

```bash
npm install --no-save playwright
npx playwright install chromium
```

Then, with `npm start` running:

```bash
node tools/shoot.mjs                              # four viewports, static
node tools/shoot-scroll.mjs http://localhost:3000 mobile
node tools/shoot-scroll.mjs http://localhost:3000 desktop
```

`shoot-scroll` parks the pinned timeline at exact progress values — entry
quarter points, each segment, mid-cut — and writes them to `/tmp/scroll`. Run
it after any timing change.

---

## Performance & accessibility

Media is ~6 MB total, WebM with MP4 fallback. Videos are muted, `playsInline`,
poster-backed, paused offscreen and when the tab is hidden, and never played
under reduced motion.

`prefers-reduced-motion` swaps the whole pinned sequence for the hero at rest
plus the reel as an ordinary readable list — simplified choreography, never
removed content.

---

## Assets

See [ASSETS.md](./ASSETS.md). Replacing footage is a filename swap — no code
changes.

## Checking a change

```bash
npm run build && npx next start -p 3210
node tools/qa.mjs http://localhost:3210          # numbers, six viewports
node tools/qa.mjs http://localhost:3210 --shots  # …and screenshots in /tmp/qa
```

`tools/qa.mjs` walks the whole timeline at 2560, 1920, 1440, 768, 390 and 360
wide and asserts the geometry rather than eyeballing it: the picture stays
seated in the lens at every scale, each storyboard sheet lands on its mark and
fits the frame, chapter 04's paper covers the viewport with no border in shot,
nothing overflows horizontally, and the console is clean. It also resizes the
window mid-scroll and re-checks — that is the case that has broken twice, and a
fresh page load proves nothing about it.

Playwright is deliberately NOT a dependency of this project. Install it in the
checkout when you want to run the harnesses:

```bash
npm i --no-save playwright
```

The other harnesses (`shoot-scroll`, `shoot-process`, `shoot-handoff`) park the
timeline at named beats and screenshot them, for judging composition.


## The back half (sections 05–11)

`src/app/page.tsx` is the running order. Each section is a pinned camera scene
that ends exactly where the next one begins, so nothing is ever cut *to* —
except twice, both shutters, both at the moment the film leaves the building
it has been walking through since the first frame.

Every section from About onward picks its composition from `useStage()`:
`desktop` gets a camera move, `touch` gets a separately directed vertical film,
and `prefers-reduced-motion` gets a static layout with all the same content.
These are three different components, not one layout with breakpoints — a
storyboard wall tracked sideways is meaningless on a 390px screen, and the
brief is explicit that mobile is not a collapsed desktop.

### Before this goes live

Four data files carry placeholders that are **claims**, and each one says so at
the top of the file:

| File | What has to be replaced |
| --- | --- |
| `src/data/about.ts` | Every `year` and `label`. These are structure, not history. |
| `src/data/awards.ts` | Every award title, body and year, and the four figures in `TALLY` — those came from the brief, so they are Warriors' own numbers, but a wall that says 35+ AWARDS is a factual assertion however it is lit. |
| `src/data/clients.ts` | Every `name`. They are invented wordmarks precisely so that no real brand is claimed as a client. Drop supplied logo artwork into `logo` and the wall projects it instead. |
| `src/data/testimonials.ts` | Every quote, name and role. Nobody said these things. |

`audio` on a testimonial is undefined everywhere on purpose: with no file, no
voice control renders and no waveform is drawn. Never fabricate a waveform for
a recording that does not exist — this section is about evidence.

### Wiring the contact form

`ContactOverlay`'s submit handler only changes state; there is no endpoint.
Choosing where a client's leads go is not a decision to make on their behalf.
To connect it, replace the body of the `onSubmit` in
`src/components/Contact/ContactOverlay.tsx` with a `fetch` to your endpoint and
call `setSent(true)` on success.

### Images

The placeholders in `public/images` are 1920×1080. Several moments push a
single photograph to fill the screen, so supply real production frames at
**2560px wide or better** or they will soften on a large display.
#   w a r r i o r  
 #   w a r r i o r  
 
=======
Test
>>>>>>> 7e9f07e9f2146edcc3af5ef09c5c043fa1162cc9
