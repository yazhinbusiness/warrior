#!/usr/bin/env python3
"""
WARRIORS ADVERTISEMENT — placeholder stills for the Work section.

Derives six visually distinct frames from the two source stills using different
crops, framings and grades, so the Work choreography can be built and judged
before real campaign media exists.

These are PLACEHOLDERS. Every one of them gets replaced by an actual campaign
frame — see ASSETS.md.

    python3 tools/make-work-stills.py

Requires: numpy, pillow
"""

from __future__ import annotations

import os

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "source")
OUT = os.path.join(ROOT, "public", "images")

# Grades, as a colourist would think about them rather than as filters.
GRADES = {
    "warm":  dict(gain=(1.06, 0.99, 0.88), lift=0.010, contrast=1.10, sat=1.02),
    "cool":  dict(gain=(0.90, 0.98, 1.14), lift=0.014, contrast=1.14, sat=0.92),
    "punch": dict(gain=(1.08, 1.00, 0.92), lift=-0.004, contrast=1.30, sat=1.10),
    "mono":  dict(gain=(1.00, 1.00, 1.00), lift=0.006, contrast=1.18, sat=0.0),
    "teal":  dict(gain=(0.94, 1.02, 1.08), lift=0.008, contrast=1.16, sat=0.88),
}

# (stem, source, crop as fractions (x0,y0,x1,y1), output size, grade)
ITEMS = [
    ("work-01-ad",        "home_monitor.png",    (0.06, 0.10, 0.98, 0.94), (1920, 1080), "warm"),
    ("work-02-brand",     "home_background.png", (0.00, 0.14, 0.62, 0.88), (1920, 1080), "teal"),
    ("work-03-product",   "home_monitor.png",    (0.58, 0.26, 0.92, 0.72), (1920, 1080), "punch"),
    ("work-04-digital",   "home_background.png", (0.30, 0.06, 1.00, 0.84), (1920, 1080), "cool"),
    ("work-05-social",    "home_monitor.png",    (0.30, 0.04, 0.66, 0.98), (1080, 1920), "warm"),
    ("work-06-photo",     "home_background.png", (0.14, 0.20, 0.70, 0.94), (1920, 1080), "mono"),
]


def grade(arr: np.ndarray, gain, lift, contrast, sat) -> np.ndarray:
    x = arr.astype(np.float32) / 255.0
    x = x * np.array(gain, dtype=np.float32)[None, None, :]
    x = (x - 0.5) * contrast + 0.5 + lift
    if sat != 1.0:
        luma = (x * np.array([0.2126, 0.7152, 0.0722], np.float32)).sum(axis=2, keepdims=True)
        x = luma + (x - luma) * sat
    return np.clip(x, 0, 1)


def vignette(w: int, h: int, strength: float = 0.32) -> np.ndarray:
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx, ny = (xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2)
    r = np.sqrt(nx * nx + ny * ny) / np.sqrt(2.0)
    return (1.0 - strength * np.clip(r, 0, 1) ** 2.0).astype(np.float32)


def main():
    os.makedirs(OUT, exist_ok=True)
    for stem, src, box, size, gname in ITEMS:
        path = os.path.join(SRC, src)
        if not os.path.exists(path):
            print(f"!! missing {path}")
            continue

        im = Image.open(path).convert("RGB")
        W, H = im.size
        x0, y0, x1, y1 = box

        # Honour the requested crop, then correct it to the output aspect so
        # nothing is ever stretched.
        cx0, cy0, cx1, cy1 = x0 * W, y0 * H, x1 * W, y1 * H
        cw, ch = cx1 - cx0, cy1 - cy0
        target = size[0] / size[1]
        if cw / ch > target:
            new_w = ch * target
            cx0 += (cw - new_w) / 2
            cx1 = cx0 + new_w
        else:
            new_h = cw / target
            cy0 += (ch - new_h) / 2
            cy1 = cy0 + new_h

        frame = im.resize(size, Image.LANCZOS, box=(cx0, cy0, cx1, cy1))
        arr = grade(np.asarray(frame), **GRADES[gname])
        arr *= vignette(size[0], size[1])[:, :, None]
        arr += np.random.default_rng(hash(stem) % 9999).normal(0, 0.006, (size[1], size[0], 1)).astype(np.float32)

        out = os.path.join(OUT, f"{stem}.jpg")
        Image.fromarray(np.clip(arr * 255, 0, 255).astype(np.uint8)).save(out, quality=82, optimize=True)
        print(f"  {os.path.relpath(out, ROOT)}  {size[0]}x{size[1]}  {gname}  ({os.path.getsize(out)/1024:.0f} KB)")


if __name__ == "__main__":
    main()
