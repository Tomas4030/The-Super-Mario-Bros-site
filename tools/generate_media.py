#!/usr/bin/env python3
"""Gera as imagens otimizadas do site a partir dos assets que já existem no repositório.

Fontes (todas em site-mario-master/assets):
  - background-video.mp4  -> frames para a história, trailer, wallpapers e poster do hero
  - logo-movie.png, mario-and-luigi.png, logo-cap.png -> versões WebP
  - favicon.ico -> apple-touch-icon.png

Requisitos: ffmpeg no PATH e Pillow (pip install pillow).
Uso (na raiz do repositório):  python3 tools/generate_media.py
"""
from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "site-mario-master" / "assets"
VIDEO = ASSETS / "background-video.mp4"

# Índices de frame (24 fps) escolhidos pela nitidez dentro de cada plano.
STORY = {
    "01-warp-pipe": 32,
    "02-mushroom-kingdom": 91,
    "03-training": 151,
    "04-bowser-army": 138,
    "05-rainbow-road": 330,
}
WALLPAPERS = {
    "peach-castle": 52,
    "mushroom-kingdom": 272,
    "fire-peach": 324,
    "night-run": 240,
    "rainbow-road": 359,
    "mario-ball": 224,
}
TRAILER_POSTER = 184
HERO_POSTER = 0
TICKETS_BG = 68


def extract_frame(index: int, workdir: Path) -> Image.Image:
    out = workdir / f"frame-{index:03d}.png"
    if not out.exists():
        subprocess.run(
            ["ffmpeg", "-v", "error", "-y", "-i", str(VIDEO),
             "-vf", f"select=eq(n\\,{index})", "-frames:v", "1", str(out)],
            check=True,
        )
    return Image.open(out).convert("RGB")


def cover(img: Image.Image, width: int, height: int) -> Image.Image:
    """Redimensiona e recorta ao centro (equivalente a object-fit: cover)."""
    scale = max(width / img.width, height / img.height)
    resized = img.resize((round(img.width * scale), round(img.height * scale)), Image.LANCZOS)
    left = (resized.width - width) // 2
    top = (resized.height - height) // 2
    return resized.crop((left, top, left + width, top + height))


def mobile_wallpaper(frame: Image.Image, logo: Image.Image) -> Image.Image:
    """Wallpaper vertical 1080x2340: fundo desfocado + frame nítido + logótipo."""
    width, height = 1080, 2340
    background = cover(frame, width, height).filter(ImageFilter.GaussianBlur(36))
    background = ImageEnhance.Brightness(background).enhance(0.55)

    band = frame.resize((width, round(frame.height * width / frame.width)), Image.LANCZOS)
    band_top = round(height * 0.47) - band.height // 2

    shadow = Image.new("L", (width, height), 0)
    shadow.paste(170, (0, band_top - 30, width, band_top + band.height + 30))
    shadow = shadow.filter(ImageFilter.GaussianBlur(60))
    background.paste(Image.new("RGB", (width, height), (6, 7, 10)), (0, 0), shadow)

    # Esbate as arestas de cima e de baixo do frame para se fundir com o fundo.
    fade = 56
    mask = Image.new("L", band.size, 255)
    for y in range(fade):
        alpha = round(255 * (y + 1) / fade)
        mask.paste(alpha, (0, y, band.width, y + 1))
        mask.paste(alpha, (0, band.height - 1 - y, band.width, band.height - y))
    background.paste(band, (0, band_top), mask)

    logo_width = 460
    logo_resized = logo.resize((logo_width, round(logo.height * logo_width / logo.width)), Image.LANCZOS)
    logo_top = band_top + band.height + 120
    background.paste(logo_resized, ((width - logo_width) // 2, logo_top), logo_resized)
    return background


def main() -> None:
    (ASSETS / "story").mkdir(exist_ok=True)
    (ASSETS / "wallpapers").mkdir(exist_ok=True)
    logo = Image.open(ASSETS / "logo-movie.png").convert("RGBA")

    with tempfile.TemporaryDirectory() as tmp:
        work = Path(tmp)

        for name, index in STORY.items():
            cover(extract_frame(index, work), 1200, 500).save(
                ASSETS / "story" / f"{name}.webp", quality=80, method=6)

        for name, index in WALLPAPERS.items():
            frame = extract_frame(index, work)
            frame.save(ASSETS / "wallpapers" / f"{name}-desktop.jpg",
                       quality=92, optimize=True, progressive=True)
            mobile_wallpaper(frame, logo).save(
                ASSETS / "wallpapers" / f"{name}-mobile.jpg",
                quality=88, optimize=True, progressive=True)
            cover(frame, 1200, 500).save(
                ASSETS / "wallpapers" / f"{name}-thumb.webp", quality=74, method=6)

        cover(extract_frame(TRAILER_POSTER, work), 1280, 720).save(
            ASSETS / "trailer-poster.webp", quality=80, method=6)
        cover(extract_frame(HERO_POSTER, work), 1280, 533).save(
            ASSETS / "hero-poster.webp", quality=60, method=6)
        cover(extract_frame(TICKETS_BG, work), 1600, 667).save(
            ASSETS / "tickets-bg.webp", quality=72, method=6)

    logo.resize((500, round(logo.height * 500 / logo.width)), Image.LANCZOS).save(
        ASSETS / "logo-movie.webp", quality=90, method=6)
    Image.open(ASSETS / "mario-and-luigi.png").convert("RGBA").save(
        ASSETS / "mario-and-luigi.webp", quality=86, method=6)
    Image.open(ASSETS / "logo-cap.png").convert("RGBA").save(
        ASSETS / "logo-cap.webp", quality=90, method=6)

    icon = Image.open(ASSETS / "favicon.ico")
    icon.size = max(icon.ico.sizes())
    icon.convert("RGBA").resize((180, 180), Image.LANCZOS).save(ASSETS / "apple-touch-icon.png", optimize=True)

    # Versão mais leve do vídeo de fundo para ecrãs pequenos (sem áudio, faststart).
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(VIDEO), "-an",
         "-vf", "scale=960:-2", "-c:v", "libx264", "-preset", "slow", "-crf", "30",
         "-pix_fmt", "yuv420p", "-movflags", "+faststart",
         str(ASSETS / "background-video-mobile.mp4")],
        check=True,
    )
    print("Assets gerados em", ASSETS)


if __name__ == "__main__":
    main()
