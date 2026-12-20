"""Cut stickers out of the Pinterest reference images.

Usage: python3 scripts/extract-stickers.py [source_dir]
Default source: ~/Pictures/Pinterest_All. Output: public/stickers/*.webp

Background removal is a flood fill from the image border over pixels that
match the background rule, so interior pixels of the same colour (white
sticker borders, white paper) are kept. Sheets are split into connected
components; each one becomes its own sticker. Needs Pillow + numpy only.
"""

from __future__ import annotations

import os
import sys
from collections import deque

import numpy as np
from PIL import Image, ImageFilter

SRC = os.path.expanduser(sys.argv[1] if len(sys.argv) > 1 else "~/Pictures/Pinterest_All")
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "stickers")
MAX_SIDE = 900  # longest side of an exported sticker, px


def rgb(path: str) -> np.ndarray:
    return np.asarray(Image.open(os.path.join(SRC, path)).convert("RGB")).astype(np.int16)


def dilate(m: np.ndarray, r: int = 1) -> np.ndarray:
    out = m.copy()
    for _ in range(r):
        o = out.copy()
        o[1:] |= out[:-1]
        o[:-1] |= out[1:]
        o[:, 1:] |= out[:, :-1]
        o[:, :-1] |= out[:, 1:]
        out = o
    return out


def erode(m: np.ndarray, r: int = 1) -> np.ndarray:
    return ~dilate(~m, r)


def flood(seed: np.ndarray, cand: np.ndarray) -> np.ndarray:
    """Pixels of `cand` 4-connected to `seed`."""
    filled = seed & cand
    while True:
        nxt = filled
        for _ in range(16):
            nxt = dilate(nxt) & cand
        if nxt.sum() == filled.sum():
            return nxt
        filled = nxt


def flood_from_border(cand: np.ndarray) -> np.ndarray:
    seed = np.zeros_like(cand)
    seed[0, :] = seed[-1, :] = True
    seed[:, 0] = seed[:, -1] = True
    return flood(seed, cand)


def components(fg: np.ndarray, min_area: int, scale: int = 4) -> list[np.ndarray]:
    """Split a foreground mask into component masks (labelled at 1/scale)."""
    h, w = fg.shape
    small = fg[: h - h % scale, : w - w % scale].reshape(h // scale, scale, w // scale, scale).any(axis=(1, 3))
    labels = np.zeros(small.shape, np.int32)
    sh, sw = small.shape
    n = 0
    for y in range(sh):
        for x in range(sw):
            if small[y, x] and not labels[y, x]:
                n += 1
                labels[y, x] = n
                q = deque([(y, x)])
                while q:
                    cy, cx = q.popleft()
                    for ny, nx in ((cy + 1, cx), (cy - 1, cx), (cy, cx + 1), (cy, cx - 1)):
                        if 0 <= ny < sh and 0 <= nx < sw and small[ny, nx] and not labels[ny, nx]:
                            labels[ny, nx] = n
                            q.append((ny, nx))
    big = np.repeat(np.repeat(labels, scale, 0), scale, 1)
    full = np.zeros((h, w), np.int32)
    full[: big.shape[0], : big.shape[1]] = big
    out = []
    for i in range(1, n + 1):
        m = (full == i) & fg
        if m.sum() >= min_area:
            out.append(m)
    # Reading order: top to bottom, then left to right.
    def key(m):
        ys, xs = np.nonzero(m)
        return (int(ys.min()) // 120, int(xs.min()))
    return sorted(out, key=key)


def save(img: np.ndarray, mask: np.ndarray, name: str, pad: int = 6) -> None:
    ys, xs = np.nonzero(mask)
    y0, y1 = max(ys.min() - pad, 0), min(ys.max() + pad + 1, mask.shape[0])
    x0, x1 = max(xs.min() - pad, 0), min(xs.max() + pad + 1, mask.shape[1])
    alpha = Image.fromarray((mask[y0:y1, x0:x1] * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8))
    rgba = Image.fromarray(img[y0:y1, x0:x1].astype(np.uint8)).convert("RGBA")
    rgba.putalpha(alpha)
    rgba.thumbnail((MAX_SIDE, MAX_SIDE), Image.LANCZOS)
    rgba.save(os.path.join(OUT, f"{name}.webp"), "WEBP", quality=88, method=6)
    print(f"  {name}.webp {rgba.size}")


def sat(a: np.ndarray) -> np.ndarray:
    return a.max(axis=2) - a.min(axis=2)


def near(a: np.ndarray, color: tuple[int, int, int], tol: int) -> np.ndarray:
    return (np.abs(a - np.array(color)).max(axis=2)) <= tol


def cut(path, cand_fn, names, min_area=4000, close=2, scale=4):
    print(path)
    a = rgb(path)
    bg = flood_from_border(cand_fn(a))
    fg = erode(dilate(~bg, close), close)  # close pinholes from JPEG noise
    fg = erode(fg, 1)  # drop the 1px halo of background colour
    parts = components(fg, min_area, scale)
    if len(parts) != len(names):
        print(f"  ! expected {len(names)} parts, found {len(parts)}")
        names = names + [f"{os.path.splitext(path)[0][:12]}-{i}" for i in range(len(names), len(parts))]
    for m, name in zip(parts, names):
        if name:
            save(a, m, name)
    return a, parts


def main() -> None:
    os.makedirs(OUT, exist_ok=True)
    white = lambda a: (a.min(axis=2) >= 236) & (sat(a) <= 14)
    dark_checker = lambda a: (a.max(axis=2) <= 105) & (sat(a) <= 12)
    light_checker = lambda a: (a.min(axis=2) >= 200) & (sat(a) <= 14)

    # Black and white halftone sheet.
    cut("download (2).png", white, [
        "rocket", "magnifier-hand", "magnifier-hand-2", "fountain-pen", "ok-hand",
        "cactus", "thumbs-up", "megaphone", "magnifier", "camera",
        "typewriter", "hand-pen", "clock", "handshake", "hand-camera",
        "trophy", "finger-point", "globe",
    ])
    # Colour collage sheet.
    cut("download (1).png", white, [
        "wall-clock", "exclaim-blue", "pushpin", "frame-oval", "statue-eyes",
        "speech-dots", "pen-black", "speech-yellow", "envelope", "megaphone-hand",
        "hand-pencil", "chess-king", "bulb", "exclaim-purple", "megaphone-bolt",
        "hand-magnifier", "alarm-clock", "cassette", "speech-black", "bulb-small",
    ])
    # Icon sheet (wifi, brain, laptop, phone …).
    cut("download (4).png", white, [
        "wifi", "brain", "thumbs-up-2", "laptop-hands", "magnifier-big",
        "phone-hands", "social-instagram", "social-youtube", "social-pinterest",
    ])
    cut("Calendar or hourglass.jpg", dark_checker, ["hourglass"])
    cut("Stack of books and an open book..jpg", dark_checker, ["books"])
    cut("Approved” stamp or wax seal,.jpg", light_checker, ["wax-seal"])
    cut("Vinyl record or film strip : play button,.jpg", white, ["vinyl"])
    cut("Torn paper scraps, a sticky note and paper clips.jpg", white, [
        "note-clip", "note-kraft", "note-grid", "note-lined", "note-crumpled", "note-clip-2",
    ], close=3, scale=3)
    cut("Clean typewriter1.png", lambda a: near(a, (0, 32, 92), 30), ["typewriter-paper"])
    cut("bfb904bfbe50059ab5910ec649a82cb8.jpg", lambda a: near(a, (50, 62, 104), 26), ["paper-held"])

    # Polaroid: remove the grey backdrop and the black photo window so a real
    # image can sit behind it.
    print("polaroid")
    a = rgb("A polaroid or photo frame, so I can place a real book cover or portrait inside it..png")
    bg = flood_from_border(near(a, (229, 229, 229), 8))
    fg = erode(dilate(~bg, 2), 2)
    h, w = fg.shape
    black = a.max(axis=2) <= 30
    seed = np.zeros_like(black)
    seed[h // 2, w // 2] = True
    window = flood(seed, black)
    save(a, fg & ~dilate(window, 1), "polaroid")


if __name__ == "__main__":
    main()
