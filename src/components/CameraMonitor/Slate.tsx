"use client";

import { BRAND } from "@/lib/constants";
import { DEFAULT_TAKE, type TakeState } from "@/hooks/useTakeCycle";

/**
 * The clapperboard.
 *
 * Appears in the corner of the monitor while the camera is on standby, then
 * claps and clears as the take rolls. It is the single clearest signal that
 * what the monitor is showing is being SHOT, right now, in the room behind.
 *
 * Deliberately small and cornered: a full-frame slate would cover the plate,
 * and the plate is the point.
 */
export function Slate({ take }: { take?: Partial<TakeState> }) {
  const shot: TakeState = { ...DEFAULT_TAKE, ...take };
  const setup = shot.setup ?? DEFAULT_TAKE.setup;
  const visible = shot.phase === "slate";

  return (
    <div
      className={`slate ${visible ? "slate--in" : ""}`}
      data-clapped={!visible}
      aria-hidden="true"
    >
      <div className="slate__stick">
        <span className="slate__clap" />
      </div>
      <dl className="slate__body hud-type">
        <div>
          <dt>PROD</dt>
          <dd>{BRAND.name}</dd>
        </div>
        <div>
          <dt>SCENE</dt>
          <dd>14A</dd>
        </div>
        <div>
          <dt>TAKE</dt>
          <dd>{shot.take}</dd>
        </div>
        <div>
          <dt>SETUP</dt>
          <dd>{setup.shot}</dd>
        </div>
      </dl>
    </div>
  );
}
