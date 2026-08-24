"use client";

import { forwardRef } from "react";

import { ARCHIVE, CHAPTERS, WALL } from "@/data/process";

import { ChapterSheet } from "./ChapterSheet";

interface WallProps {
  /** One per chapter, so the camera can dim and defocus them individually. */
  frameRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
  /** Everything pinned outside the board, revealed only on the pull-back. */
  archiveRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * THE WALL.
 *
 * A single element in its own coordinate space (see WALL in the data), holding
 * six pinned sheets and, around them, the archive. The camera never moves the
 * sheets — it moves the wall, once, with one transform. That is what makes the
 * whole section read as one continuous shot rather than six animations: there
 * is only ever one thing moving.
 *
 * The wall is deliberately laid out in absolute wall units rather than in
 * percentages or viewport units. A frame's centre has to survive being solved
 * against, and a position that changes meaning when the browser resizes cannot
 * be solved against reliably — that lesson cost a day on the lens.
 */
export const StoryboardWall = forwardRef<HTMLDivElement, WallProps>(
  function StoryboardWall({ frameRefs, archiveRef }, ref) {
    return (
      <div
        ref={ref}
        className="pw-wall"
        style={{ width: WALL.w, height: WALL.h }}
      >
        {/* The board itself: cork and batten, lit from one side. */}
        <div className="pw-wall__board" aria-hidden="true" />

        {/* The archive, behind and around. Dark until the camera pulls out. */}
        <div ref={archiveRef} className="pw-archive" aria-hidden="true">
          {ARCHIVE.map((item, i) => (
            <div
              key={i}
              className={`pw-arch pw-arch--${item.kind}`}
              style={{
                left: item.x,
                top: item.y,
                width: item.w,
                transform: `translate(-50%, -50%) rotate(${item.rot}deg)`,
              }}
            >
              {item.src ? (
                <img src={item.src} alt="" loading="lazy" decoding="async" />
              ) : null}
              {item.label ? <em>{item.label}</em> : null}
            </div>
          ))}
        </div>

        {/* The six sheets. */}
        {CHAPTERS.map((c, i) => (
          <div
            key={c.id}
            ref={(el) => { frameRefs.current[i] = el; }}
            className="pw-frame"
            data-chapter={c.id}
            style={{
              left: c.x,
              top: c.y,
              width: c.w,
              height: c.h,
              transform: `translate(-50%, -50%) rotate(${c.rot}deg)`,
            }}
          >
            <ChapterSheet chapter={c} />
          </div>
        ))}
      </div>
    );
  },
);
