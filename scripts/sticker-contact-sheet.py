"""Render public/stickers/*.webp on a coloured grid to review cut-outs.

Usage: python3 scripts/sticker-contact-sheet.py out.png
"""

import os
import sys

from PIL import Image, ImageDraw

DIR = os.path.join(os.path.dirname(__file__), "..", "public", "stickers")
files = sorted(f for f in os.listdir(DIR) if f.endswith(".webp"))
cell, cols = 220, 8
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * cell, rows * cell), (214, 69, 61))
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    im = Image.open(os.path.join(DIR, f)).convert("RGBA")
    im.thumbnail((cell - 20, cell - 36))
    x, y = (i % cols) * cell, (i // cols) * cell
    sheet.paste(im, (x + (cell - im.width) // 2, y + 6), im)
    d.text((x + 6, y + cell - 22), f[:-5], fill=(255, 255, 255))
sheet.save(sys.argv[1])
