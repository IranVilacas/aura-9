"""Gera ícones da AURA-9 (orbe ciano + A9 sobre azul-noite)."""
import os
from PIL import Image, ImageDraw

os.makedirs("assets", exist_ok=True)


def icon(size, path, transparent=False):
    bg = (0, 0, 0, 0) if transparent else (11, 16, 32, 255)
    img = Image.new("RGBA", (size, size), bg)
    d = ImageDraw.Draw(img)
    s = size / 1024
    # orbe
    d.ellipse([212 * s, 212 * s, 812 * s, 812 * s], outline=(34, 211, 238, 255), width=max(1, int(36 * s)))
    d.ellipse([312 * s, 312 * s, 712 * s, 712 * s], outline=(167, 139, 250, 255), width=max(1, int(20 * s)))
    # núcleo
    d.ellipse([452 * s, 452 * s, 572 * s, 572 * s], fill=(165, 243, 252, 255))
    # órbita
    d.arc([132 * s, 372 * s, 892 * s, 652 * s], start=200, end=340, fill=(34, 211, 238, 255), width=max(1, int(18 * s)))
    d.ellipse([820 * s, 380 * s, 880 * s, 440 * s], fill=(52, 211, 153, 255))
    img.save(path)


icon(1024, "assets/icon.png")
icon(1024, "assets/adaptive-icon.png", transparent=True)
icon(1024, "assets/splash-icon.png", transparent=True)
icon(196, "assets/favicon.png")
print("icons ok")
