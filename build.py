"""Build an offline HTML file and an optional single-entry ZIP with Python 3.9+."""

import argparse
import base64
import hashlib
import json
import wave
from io import BytesIO
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
ASSETS = ROOT / "assets"
PAGE = ROOT / "index.html"
PACKAGE = ROOT / "dist" / "wanwu-nienie.zip"
# Files share a single script scope. Registration and startup must come last.
MODULES = (
    "base", "models", "gallery", "sound", "mesh", "fallback", "partition",
    "fx", "putty", "touch", "crush", "controller", "resizing", "buttons",
)
ATLASES = ("objects", "objects2", "filling", "hero0", "hero1", "hero2")
SOUNDS = ("crack", "jelly", "ice")


def embed(filename, mime):
    data = (ASSETS / filename).read_bytes()
    if mime == "audio/wav":
        # sound.js decodes samples immediately after a standard PCM header.
        with wave.open(BytesIO(data), "rb") as wav:
            params = wav.getnchannels(), wav.getsampwidth(), wav.getframerate()
        if params != (1, 2, 24000) or data[36:40] != b"data":
            raise ValueError(f"{filename}: expected mono 24 kHz 16-bit WAV, 44-byte header")
    elif data[:4] != b"RIFF" or data[8:12] != b"WEBP":
        raise ValueError(f"{filename}: expected WebP")
    return f"data:{mime};base64," + base64.b64encode(data).decode("ascii")


def render():
    payload = {
        "atlas": [embed(name + ".webp", "image/webp") for name in ATLASES],
        "sounds": [embed(name + ".wav", "audio/wav") for name in SOUNDS],
    }
    html = (SRC / "layout.html").read_text(encoding="utf-8")
    slots = {
        "@@STYLE@@": (SRC / "style.css").read_text(encoding="utf-8"),
        "@@DATA@@": json.dumps(payload, separators=(",", ":")),
        "@@SCRIPT@@": "\n".join(
            (SRC / f"{name}.js").read_text(encoding="utf-8") for name in MODULES
        ),
    }
    for key, value in slots.items():
        if html.count(key) != 1:
            raise ValueError(f"Expected one {key} placeholder in layout.html")
        html = html.replace(key, value)
    # Keep the same bytes on Windows, macOS and Linux.
    return html.replace("\n", "\r\n").encode("utf-8")


def archive(content):
    if len(content) > 8_000_000:
        raise ValueError("Uncompressed HTML exceeds the 8 MB publishing budget")
    # Freeze the entry metadata to match the first distribution.
    entry = ZipInfo("index.html", (2026, 12, 29, 22, 45, 38))
    entry.create_system = 0
    entry.external_attr = 0o100666 << 16
    entry.compress_type = ZIP_DEFLATED
    stream = BytesIO()
    with ZipFile(stream, "w") as package:
        package.writestr(entry, content)
    return stream.getvalue()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--check", action="store_true", help="compare without writing files")
    mode.add_argument("--zip", action="store_true", help="also build dist/wanwu-nienie.zip")
    args = parser.parse_args()
    data = render()
    if args.check:
        if not PAGE.is_file() or data != PAGE.read_bytes():
            raise SystemExit("index.html is out of date. Run python build.py")
    else:
        PAGE.write_bytes(data)
    print("index.html", len(data), "bytes", hashlib.sha256(data).hexdigest())
    if args.zip:
        package = archive(data)
        PACKAGE.parent.mkdir(exist_ok=True)
        PACKAGE.write_bytes(package)
        print(PACKAGE.relative_to(ROOT), len(package), "bytes")


if __name__ == "__main__":
    main()
