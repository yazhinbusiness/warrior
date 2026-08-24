"use client";

import { forwardRef } from "react";

import { WORK } from "@/data/work";

/**
 * The six media layers of the edit, stacked inside the monitor screen.
 *
 * Segment 01's media is the plate already playing behind this stack, so only
 * layers 02–06 exist here. Each one sits above the last: cutting forward means
 * revealing the next layer, cutting back means hiding it again. That ordering
 * is what makes the sequence reversible — scrubbing up runs the edit backwards
 * exactly, which a crossfade between arbitrary pairs could never do.
 *
 * Refs are handed to the timeline; nothing here animates itself.
 */
interface WorkMediaProps {
  layerRefs: React.MutableRefObject<(HTMLDivElement | null)[]>;
}

export const WorkMedia = forwardRef<HTMLDivElement, WorkMediaProps>(
  function WorkMedia({ layerRefs }, ref) {
    return (
      <div ref={ref} className="work-media" aria-hidden="true">
        {WORK.slice(1).map((item, i) => (
          <div
            key={item.id}
            ref={(el) => {
              layerRefs.current[i + 1] = el;
            }}
            className="work-layer"
            data-cut={item.cut}
            style={{ zIndex: i + 1 }}
          >
            {/* The frame line — the black band between two frames of film.
                Only the reel cut reveals it. */}
            <span className="work-layer__gate" aria-hidden="true" />

            {item.vertical ? (
              // 9:16 work is letterboxed into its own aspect rather than
              // cropped to 16:9 — cropping a vertical campaign destroys the
              // framing decision that made it vertical.
              <div className="work-layer__vertical">
                <img src={item.src} alt="" loading="lazy" decoding="async" />
              </div>
            ) : (
              <img src={item.src} alt="" loading="lazy" decoding="async" className="work-layer__fill" />
            )}
          </div>
        ))}
      </div>
    );
  },
);
