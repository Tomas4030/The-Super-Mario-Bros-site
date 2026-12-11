#!/usr/bin/env python3
"""Optional: localize the external film art if you have permission to store it."""
import json, pathlib, urllib.request, tempfile, os
base = pathlib.Path(__file__).resolve().parents[1]
html_path = base / "index.html"
assets = json.loads((base / "assets" / "cinema-sources.json").read_text())
html = html_path.read_text(encoding="utf-8")
out = base / "assets" / "cinema"
out.mkdir(exist_ok=True)
for name, url in assets.items():
    dest = out / (name + ".png")
    req = urllib.request.Request(url, headers={"User-Agent":"MarioFanProject/1.0"})
    with urllib.request.urlopen(req, timeout=30) as response:
        data = response.read(12 * 1024 * 1024)
    if not data.startswith(bytes.fromhex("89504e470d0a1a0a")):
        raise ValueError("Not a PNG: " + name)
    dest.write_bytes(data)
    html = html.replace(url, "./assets/cinema/" + name + ".png")
html_path.write_text(html, encoding="utf-8")
print("Local assets ready.")
