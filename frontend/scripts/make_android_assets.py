"""Buat ikon launcher & splash screen Android dari desain icon.svg (tanpa library tambahan).

Jalankan setelah `npx cap add android`:  python scripts/make_android_assets.py
"""
import shutil
import struct
import zlib
from pathlib import Path

from make_icons import pixel  # warna piksel ikon pada kanvas 64×64

RES = Path(__file__).resolve().parent.parent / "android" / "app" / "src" / "main" / "res"
BG_SPLASH = (247, 248, 250)
LAUNCHER = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}


def write_png(path: Path, width: int, height: int, color_at) -> None:
    rows = []
    for y in range(height):
        row = bytearray([0])
        for x in range(width):
            row.extend(color_at(x, y))
        rows.append(bytes(row))

    def chunk(tag, data):
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    path.write_bytes(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(b"".join(rows), 9)) + chunk(b"IEND", b""))


def png_size(path: Path) -> tuple[int, int]:
    data = path.read_bytes()[16:24]
    return struct.unpack(">II", data)


def icon_painter(size: int):
    return lambda x, y: pixel((x + 0.5) * 64 / size, (y + 0.5) * 64 / size)


def splash_painter(width: int, height: int):
    icon = int(min(width, height) * 0.28)
    left, top = (width - icon) // 2, (height - icon) // 2

    def color(x, y):
        if left <= x < left + icon and top <= y < top + icon:
            u, v = (x - left + 0.5) * 64 / icon, (y - top + 0.5) * 64 / icon
            # sudut membulat seperti icon.svg (rx 14)
            cx, cy = min(max(u, 14), 50), min(max(v, 14), 50)
            if (u - cx) ** 2 + (v - cy) ** 2 <= 14**2:
                return pixel(u, v)
        return BG_SPLASH

    return color


def main() -> None:
    # Ikon launcher biasa (hapus ikon adaptif bawaan Capacitor agar ikon ini yang dipakai).
    shutil.rmtree(RES / "mipmap-anydpi-v26", ignore_errors=True)
    for density, size in LAUNCHER.items():
        folder = RES / f"mipmap-{density}"
        for old in folder.glob("ic_launcher*.png"):
            old.unlink()
        for name in ("ic_launcher.png", "ic_launcher_round.png"):
            write_png(folder / name, size, size, icon_painter(size))
    # Splash: ganti semua splash.png bawaan dengan latar polos + kubus KubusKita.
    for splash in RES.glob("drawable*/splash.png"):
        w, h = png_size(splash)
        write_png(splash, w, h, splash_painter(w, h))
        print("splash", splash.parent.name, w, h)
    print("ikon & splash Android selesai")


if __name__ == "__main__":
    main()
