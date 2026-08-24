#!/usr/bin/env python3
"""
WARRIORS ADVERTISEMENT — turn a still into a living, seamlessly-looping plate.

A locked-off cinema frame is never completely static: the camera breathes, haze
drifts through the light, practicals flicker, and there is always grain. This
script adds exactly those four things to a still image and encodes a loop, so a
photograph reads as footage.

    python3 tools/make-plates-from-stills.py            # both plates
    python3 tools/make-plates-from-stills.py set        # just the background

Sources live in /source and are never shipped. Outputs land in /public.
Drop a replacement still in with the same name and re-run.

Requires: numpy, pillow, ffmpeg
"""

from __future__ import annotations

import math
import os
import shutil
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC_DIR = os.path.join(ROOT, "source")
VIDEO_DIR = os.path.join(ROOT, "public", "videos")
IMAGE_DIR = os.path.join(ROOT, "public", "images")
FPS = 24

WARM = np.array([1.00, 0.74, 0.42], dtype=np.float32)


def haze_periodic(w: int, h: int, seed: int, terms: int = 7) -> np.ndarray:
    """Cloud field, exactly periodic in x so horizontal drift never seams."""
    rng = np.random.default_rng(seed)
    xx = np.arange(w, dtype=np.float32)[None, :] / w
    yy = np.arange(h, dtype=np.float32)[:, None] / h
    acc = np.zeros((h, w), dtype=np.float32)
    for _ in range(terms):
        n = int(rng.integers(1, 5))
        m = rng.uniform(0.4, 2.2)
        warp = rng.uniform(0.3, 1.4) * np.sin(2 * np.pi * m * yy + rng.uniform(0, 6.28))
        acc += (1.0 / n) * np.sin(2 * np.pi * n * xx + warp + rng.uniform(0, 6.28))
    acc -= acc.min()
    acc /= max(float(acc.max()), 1e-6)
    return acc.astype(np.float32)


def crop_169(im: Image.Image, y_bias: float = 0.5) -> Image.Image:
    """Centre-crop to 16:9. `y_bias` shifts the crop window vertically (0 = top)."""
    w, h = im.size
    target = w / (16 / 9)
    if target <= h:
        top = int((h - target) * y_bias)
        return im.crop((0, top, w, int(top + target)))
    target_w = int(h * (16 / 9))
    left = (w - target_w) // 2
    return im.crop((left, 0, left + target_w, h))


def build(
    stem: str,
    source: str,
    out_w: int,
    out_h: int,
    seconds: float,
    *,
    y_bias: float = 0.5,
    zoom: float = 0.045,       # how much the frame breathes
    pan: float = 0.010,        # lateral drift, as a fraction of width
    haze_gain: float = 0.0,    # atmosphere strength
    flicker: float = 0.0,      # practical-lamp instability
    grain: float = 0.008,
    blur: float = 0.0,         # baked softness (background plate only)
    crf_h264: int = 24,
    crf_vp9: int = 33,
):
    path = os.path.join(SRC_DIR, source)
    if not os.path.exists(path):
        print(f"!! missing source: {path}")
        return

    base = crop_169(Image.open(path).convert("RGB"), y_bias)
    bw, bh = base.size
    frames = int(round(seconds * FPS))
    haze = haze_periodic(out_w, out_h, seed=abs(hash(stem)) % 9999) if haze_gain else None

    print(f"\n{stem}: {out_w}x{out_h}, {seconds}s, {frames} frames  <- {source} ({bw}x{bh})")
    tmp = tempfile.mkdtemp(prefix=f"warriors-{stem}-")
    try:
        for i in range(frames):
            t = i / frames                       # normalised, loop-safe
            phase = 2 * math.pi * t

            # --- camera breathe: sinusoidal so first and last frame match ---
            z = 1.0 + zoom * (0.5 - 0.5 * math.cos(phase))     # 1 → 1+zoom → 1
            cw, ch = bw / z, bh / z
            dx = pan * bw * math.sin(phase)
            dy = pan * 0.45 * bh * math.sin(phase + 1.1)
            left = (bw - cw) / 2 + dx
            top = (bh - ch) / 2 + dy
            left = min(max(left, 0.0), bw - cw)
            top = min(max(top, 0.0), bh - ch)

            frame = base.resize(
                (out_w, out_h),
                Image.LANCZOS,
                box=(left, top, left + cw, top + ch),
            )
            arr = np.asarray(frame, dtype=np.float32) / 255.0

            # --- atmosphere: only visible where light already is ---
            if haze is not None:
                sh = int(0.09 * math.sin(phase + 0.6) * out_w)
                luma = arr.mean(axis=2)
                arr += (np.roll(haze, sh, axis=1) * luma * haze_gain)[:, :, None] * WARM[None, None, :]

            # --- practicals are never perfectly steady ---
            if flicker:
                f = 1.0 + flicker * (
                    math.sin(phase * 7.0) * 0.6 + math.sin(phase * 17.0 + 1.3) * 0.4
                )
                warm_mask = np.clip(arr[:, :, 0] - arr[:, :, 2], 0, 1)[:, :, None]
                arr *= 1.0 + (f - 1.0) * warm_mask

            arr = np.clip(arr, 0, 1)
            arr += np.random.default_rng(7000 + i).normal(0, grain, (out_h, out_w, 1)).astype(np.float32)
            img = Image.fromarray(np.clip(arr * 255.0, 0, 255).astype(np.uint8))

            # Baked softness beats a runtime CSS blur: a full-viewport blur
            # filter is one of the most expensive things a compositor can do.
            if blur:
                img = img.filter(ImageFilter.GaussianBlur(radius=blur))

            img.save(os.path.join(tmp, f"f{i:05d}.png"), compress_level=1)
            if i % 60 == 0:
                print(f"  {stem}: {i}/{frames}", flush=True)

        encode(tmp, stem, crf_h264, crf_vp9)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


def encode(framedir: str, stem: str, crf_h264: int, crf_vp9: int):
    os.makedirs(VIDEO_DIR, exist_ok=True)
    os.makedirs(IMAGE_DIR, exist_ok=True)
    mp4 = os.path.join(VIDEO_DIR, f"{stem}.mp4")
    webm = os.path.join(VIDEO_DIR, f"{stem}.webm")
    poster = os.path.join(IMAGE_DIR, f"{stem}-poster.jpg")
    pattern = os.path.join(framedir, "f%05d.png")

    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", pattern,
         "-an", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p",
         "-crf", str(crf_h264), "-preset", "slow", "-g", str(FPS * 2),
         "-movflags", "+faststart", mp4],
        check=True,
    )
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", pattern,
         "-an", "-c:v", "libvpx-vp9", "-crf", str(crf_vp9), "-b:v", "0",
         "-row-mt", "1", "-deadline", "good", "-cpu-used", "2", webm],
        check=True,
    )
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(framedir, "f00000.png"),
         "-q:v", "4", poster],
        check=True,
    )
    for p in (mp4, webm, poster):
        print(f"  wrote {os.path.relpath(p, ROOT)}  ({os.path.getsize(p)/1024:.0f} KB)")


def main():
    only = sys.argv[1] if len(sys.argv) > 1 else None

    # REALITY — the working set. Blurred and darkened by design, so 720p is
    # deliberate: at this softness extra pixels are pure page weight.
    if only in (None, "set"):
        build(
            "hero-set", "home_background.png",
            1280, 720, 14,
            y_bias=0.46, zoom=0.05, pan=0.012,
            haze_gain=0.28, flicker=0.05, grain=0.010, blur=2.6,
            crf_h264=27, crf_vp9=36,
        )

    # THE STORY — what the monitor is showing. Must stay sharp: this plate
    # scales up to fill the viewport during the enter-the-monitor move.
    if only in (None, "story"):
        build(
            "hero-story", "home_monitor.png",
            1920, 1080, 18,
            y_bias=0.52, zoom=0.038, pan=0.006,
            haze_gain=0.0, flicker=0.055, grain=0.006, blur=0.0,
            # crf 27 keeps this under ~2.9 MB. Lower numbers look marginally
            # cleaner but the hero plate is on the critical path — weight wins.
            crf_h264=27, crf_vp9=36,
        )

    print("\nDone.")


if __name__ == "__main__":
    main()
