#!/usr/bin/env python3
"""Ikoner för Rumsorden: en öppen låda med en katts huvud ovanför kanten,
på appens blå. Kör: python3 gor_ikon.py"""
import os
from PIL import Image, ImageDraw

BLUE = (47, 111, 159)
PAPER = (251, 247, 239)
KATT = (242, 145, 61)
ROSA = (246, 184, 160)
INK = (44, 42, 38)
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")


def draw(size, maskable=False):
    S = size * 4
    im = Image.new("RGB", (S, S), BLUE)
    d = ImageDraw.Draw(im)
    # låda
    bw, bh = int(S * 0.52), int(S * 0.30)
    bx = (S - bw) // 2
    by = int(S * 0.56)
    d.rounded_rectangle([bx, by, bx + bw, by + bh], radius=int(S * 0.03), fill=PAPER)
    # lock
    lw, lh = int(S * 0.62), int(S * 0.09)
    d.rounded_rectangle([(S - lw) // 2, by - lh // 2, (S + lw) // 2, by + lh // 2],
                        radius=int(S * 0.03), fill=PAPER)
    # kattens huvud ovanför kanten: öron, huvud
    r = int(S * 0.12)
    cy = by - lh // 2 - r + int(S * 0.02)
    o = int(S * 0.012)
    for sx in (-1, 1):
        ear = [(S // 2 + sx * r * 0.95, cy - r * 0.15), (S // 2 + sx * r * 0.85, cy - r * 1.35),
               (S // 2 + sx * r * 0.2, cy - r * 0.8)]
        d.polygon(ear, fill=INK)
        inner = [(S // 2 + sx * r * 0.80, cy - r * 0.35), (S // 2 + sx * r * 0.78, cy - r * 1.05),
                 (S // 2 + sx * r * 0.38, cy - r * 0.72)]
        d.polygon(inner, fill=KATT)
    d.ellipse([S // 2 - r - o, cy - r * 0.85 - o, S // 2 + r + o, cy + r * 0.85 + o], fill=INK)
    d.ellipse([S // 2 - r, cy - r * 0.85, S // 2 + r, cy + r * 0.85], fill=KATT)
    d.polygon([(S // 2 - r * 0.12, cy + r * 0.22), (S // 2 + r * 0.12, cy + r * 0.22), (S // 2, cy + r * 0.36)], fill=ROSA)
    er = int(S * 0.026)
    for dx in (-r // 2, r // 2):
        d.ellipse([S // 2 + dx - er, cy - er, S // 2 + dx + er, cy + er], fill=INK)
    if not maskable:
        d.ellipse([S * .78, S * .14, S * .86, S * .22], fill=(232, 185, 74))
    return im.resize((size, size), Image.LANCZOS)


def main():
    draw(48).save(os.path.join(PUB, "favicon-48.png"))
    draw(192).save(os.path.join(PUB, "icon-192.png"))
    draw(512).save(os.path.join(PUB, "icon-512.png"))
    draw(180).save(os.path.join(PUB, "apple-touch-icon.png"))
    m = draw(512, maskable=True)
    full = Image.new("RGB", (512, 512), BLUE)
    inner = m.resize((int(512 * 0.8), int(512 * 0.8)), Image.LANCZOS)
    full.paste(inner, (51, 51))
    full.save(os.path.join(PUB, "icon-maskable-512.png"))
    print("ikoner klara")


main()
