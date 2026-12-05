# /// script
# requires-python = ">=3.12"
# dependencies = ["pymupdf>=1.26"]
# ///
"""Render source PDF pages to PNG, to proofread the Arabic against the print.

Prints the Arabic of every aphorism printed on each rendered page. Reads
generated/hikam.json, which `bun run data` writes from data/hikam.ts.

Usage: uv run scripts/render_pages.py <pdf> <out-dir> <page> [<page> ...]
"""

import json
import sys
from pathlib import Path

import pymupdf

ROOT = Path(__file__).resolve().parent.parent
DPI = 150


def main() -> None:
    pdf, out = Path(sys.argv[1]), Path(sys.argv[2])
    pages = [int(p) for p in sys.argv[3:]]
    out.mkdir(parents=True, exist_ok=True)
    hikam = json.loads((ROOT / "generated/hikam.json").read_text(encoding="utf-8"))["hikam"]
    doc = pymupdf.open(pdf)
    sys.stdout.reconfigure(encoding="utf-8")  # type: ignore[attr-defined]
    for page in pages:
        target = out / f"page-{page:02d}.png"
        doc[page - 1].get_pixmap(dpi=DPI).save(target)
        print(f"== page {page}: {target}")
        for hikmah in hikam:
            if page in hikmah["pages"]:
                print(f"{hikmah['number']}: {hikmah['arabic']}")


if __name__ == "__main__":
    main()
