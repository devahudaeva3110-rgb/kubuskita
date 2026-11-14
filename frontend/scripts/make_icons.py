"""Buat ikon PNG PWA (192 & 512) tanpa library tambahan. Jalankan: python scripts/make_icons.py"""
import struct
import zlib
from pathlib import Path

BG = (31, 95, 191)
TOP, LEFT, RIGHT = (127, 167, 224), (74, 127, 204), (45, 99, 179)
EDGE = (232, 116, 12)
# Koordinat pada kanvas 64×64 (sama dengan icon.svg)
FACES = [
    (TOP, [(32, 12), (50, 22), (32, 32), (14, 22)]),
    (LEFT, [(14, 22), (32, 32), (32, 52), (14, 42)]),
    (RIGHT, [(50, 22), (32, 32), (32, 52), (50, 42)]),
]
EDGES = [((14, 22), (32, 12)), ((32, 12), (50, 22)), ((50, 22), (50, 42)), ((50, 42), (32, 52)), ((32, 52), (14, 42)),
         ((14, 42), (14, 22)), ((14, 22), (32, 32)), ((32, 32), (50, 22)), ((32, 32), (32, 52))]


def inside(px, py, poly):
    hit = False
    for i in range(len(poly)):
        (x1, y1), (x2, y2) = poly[i], poly[(i + 1) % len(poly)]
        if (y1 > py) != (y2 > py) and px < (x2 - x1) * (py - y1) / (y2 - y1) + x1:
            hit = not hit
    return hit


def seg_dist(px, py, a, b):
    (x1, y1), (x2, y2) = a, b
    dx, dy = x2 - x1, y2 - y1
    t = max(0.0, min(1.0, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)))
    return ((px - x1 - t * dx) ** 2 + (py - y1 - t * dy) ** 2) ** 0.5


def pixel(u, v):
    if any(seg_dist(u, v, a, b) <= 1.5 for a, b in EDGES):
        return EDGE
    for color, poly in FACES:
        if inside(u, v, poly):
            return color
    return BG


def png(size, path):
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            row.extend(pixel((x + 0.5) * 64 / size, (y + 0.5) * 64 / size))
        rows.append(bytes(row))
    raw = zlib.compress(b"".join(rows), 9)

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)) + chunk(b"IDAT", raw) + chunk(b"IEND", b"")
    Path(path).write_bytes(data)


if __name__ == "__main__":
    out = Path(__file__).resolve().parent.parent / "public"
    for s in (192, 512):
        png(s, out / f"icon-{s}.png")
    print("ikon dibuat di", out)
