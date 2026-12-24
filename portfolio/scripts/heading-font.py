"""
Cuts the heading font out of Google Sans Flex (open font license, see app/fonts/OFL.txt):
fully round letters, weights 400 to 800, and only the characters that headings use.
The roundness is fixed in the file, so a browser only has to support weights.

Run it again when a heading needs another character or weight. Then measure the
stand-ins in styles/font-fallbacks.css again.

  pip install fonttools brotli
  python scripts/heading-font.py
"""
import base64
import io
import re
import urllib.request
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.ttLib.scaleUpem import scale_upem
from fontTools.varLib import instancer

SOURCE = "https://cdn.jsdelivr.net/npm/@fontsource-variable/google-sans-flex@5.3.5/files/google-sans-flex-latin-full-normal.woff2"
CHARACTERS = "".join(map(chr, range(0x20, 0x7F))) + "\u00a0©°·×é–—‘’“”•…€™−"
SHAPE = {"ROND": 100, "opsz": 36, "wdth": 100, "slnt": 0}


def cut(source: bytes, characters: str, weights) -> bytes:
    font = TTFont(io.BytesIO(source), recalcTimestamp=False)
    options = subset.Options(hinting=False)
    # tnum: digits of one width. calt: centers the colon in a time.
    options.layout_features = ["kern", "tnum", "calt"]
    # The link to the license stays in the file.
    options.name_IDs.append(14)
    letters = subset.Subsetter(options)
    letters.populate(text=characters)
    letters.subset(font)
    font = instancer.instantiateVariableFont(font, {**SHAPE, "wght": weights})
    # The usual grid instead of a finer one: a tenth smaller, and it looks the same.
    scale_upem(font, 1000)
    font.flavor = "woff2"
    result = io.BytesIO()
    font.save(result)
    return result.getvalue()


if __name__ == "__main__":
    root = Path(__file__).parent.parent
    source = urllib.request.urlopen(SOURCE).read()
    heading_font = cut(source, CHARACTERS, (400, 800))
    (root / "app/fonts/google-sans-flex-round.woff2").write_bytes(heading_font)

    # The offline page carries its own copy, with only the letters of its heading.
    path = root / "public/offline.html"
    page = path.read_bytes().decode()
    heading = re.search(r"<h1>(.*?)</h1>", page)[1]
    embedded = cut(source, heading, 750)
    start = r"(font-family: Display; font-weight: 750; src: url\(data:font/woff2;base64,)[^)]*"
    page, replaced = re.subn(start, lambda match: match[1] + base64.b64encode(embedded).decode(), page)
    assert replaced == 1
    path.write_bytes(page.encode())
    print(f"headings {len(heading_font)} bytes, offline page {len(embedded)} bytes for {heading!r}")
