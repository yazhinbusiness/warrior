"use client";

import { forwardRef, useRef, type ReactNode } from "react";

import { MonitorHUD } from "./MonitorHUD";
import { Slate } from "./Slate";
import { CAMERA_STATUS } from "@/data/hero";
import { PLATES } from "@/lib/constants";
import { useVideoPlate } from "@/hooks/useVideoPlate";
import { DEFAULT_TAKE, type TakeState } from "@/hooks/useTakeCycle";

interface CameraMonitorProps {
  /** The shoot currently happening on the set behind. Falls back to standby. */
  take?: Partial<TakeState>;
  /** Hides the mounting arm — used once the monitor detaches and flies forward. */
  mounted?: boolean;
  /** Forces the record state. Without it, REC follows the take's phase. */
  rec?: boolean;
  /** Rendered inside the screen, above the plate. The Work section lives here. */
  children?: ReactNode;
  /** Ref to the screen itself, so the choreography can measure what must fill the viewport. */
  screenRef?: React.RefObject<HTMLDivElement | null>;
  /** Ref to the tilting inner rig, so the tilt can be straightened on entry. */
  rigRef?: React.RefObject<HTMLDivElement | null>;
  className?: string;
}

/**
 * A professional on-camera field monitor.
 *
 * Built entirely from layered gradients and box-shadows rather than an image,
 * for one specific reason: this element scales up until it fills the viewport.
 * A bitmap chassis would fall apart at that size; this stays razor sharp.
 *
 * The forwarded ref is the TRAVEL wrapper — the node the scroll choreography
 * drives. The whole illusion depends on this being the same element from the
 * hero, through Work, and back out again. Never a copy.
 */
export const CameraMonitor = forwardRef<HTMLDivElement, CameraMonitorProps>(
  function CameraMonitor(
    { take, rec, mounted = true, children, screenRef, rigRef, className = "" },
    ref,
  ) {
    const videoRef = useRef<HTMLVideoElement>(null);
    useVideoPlate(videoRef);

    // Normalise once, here. The monitor is driven by state that lives outside
    // it, and set dressing must never be able to take the page down over a
    // field it did not receive — it stands by instead.
    const shot: TakeState = { ...DEFAULT_TAKE, ...take };
    const setup = shot.setup ?? DEFAULT_TAKE.setup;
    const rolling = rec ?? shot.phase === "roll";

    return (
      <div ref={ref} className={`monitor-travel relative ${className}`}>
        <div ref={rigRef} className="monitor-rig relative">
          <div className="monitor-chassis">
            <div ref={screenRef} className="monitor-screen" data-phase={shot.phase}>
              {/* The plate. Reframed per setup — wide, medium, close — which is
                  what makes successive takes read as the same shoot rather
                  than the same clip playing again. */}
              <video
                ref={videoRef}
                className="plate monitor-plate"
                poster={PLATES.story.poster}
                preload="auto"
                muted
                loop
                playsInline
                autoPlay
                aria-label={PLATES.story.label}
                style={{
                  transform: `scale(${setup.scale}) translate(${setup.x}, ${setup.y})`,
                }}
              >
                <source src={PLATES.story.webm} type="video/webm" />
                <source src={PLATES.story.mp4} type="video/mp4" />
              </video>

              {/* Between takes the panel goes to bars — a monitor with no feed
                  is black, and black reads as broken. Bars read as standby. */}
              <div className="monitor-standby" aria-hidden="true" />

              {children}

              <div className="monitor-scanlines" />

              {/* Connector state, tucked inside the panel's left edge. */}
              <div className="monitor-ports">
                <span className="monitor-port hud-type">
                  <i className="led" style={{ ["--led" as string]: "#3f8f4d" }} />
                  SDI
                </span>
                <span className="monitor-port hud-type">
                  <i className="led" style={{ ["--led" as string]: "#8a6a2c" }} />
                  {CAMERA_STATUS.camera}
                </span>
                <span className="monitor-port hud-type">{CAMERA_STATUS.format}</span>
              </div>

              <MonitorHUD
                state={rolling ? "rec" : "stby"}
                clip={shot.clip}
                lens={setup.lens}
              />

              <Slate take={shot} />

              {/* The shutter. Keyed on take so the animation restarts cleanly. */}
              {shot.phase === "cut" && (
                <div key={shot.take} className="shutter" aria-hidden="true">
                  <span className="shutter__blade shutter__blade--top" />
                  <span className="shutter__blade shutter__blade--bottom" />
                </div>
              )}
              {shot.flash && <div className="shutter__flash" aria-hidden="true" />}

              <div className="monitor-glass" />
            </div>

            {/* Physical controls along the bottom lip. */}
            <div className="monitor-keys">
              {["MENU", "F1", "F2", "F3"].map((k) => (
                <span key={k} className="monitor-key hud-type">
                  {k}
                </span>
              ))}
              <span className="ml-auto flex items-center gap-[5px]">
                <i
                  className="led"
                  style={{ ["--led" as string]: rolling ? "#e0483a" : "#4a443c" }}
                />
                <span className="hud-type text-[7px] text-[#6d665c]">PWR</span>
              </span>
            </div>
          </div>

          {mounted && (
            <>
              <span className="monitor-mount" aria-hidden="true" />
              <span className="monitor-knuckle" aria-hidden="true" />
              <span className="monitor-arm" aria-hidden="true" />
              <span className="monitor-ground" aria-hidden="true" />
            </>
          )}
        </div>
      </div>
    );
  },
);
