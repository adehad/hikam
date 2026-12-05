# /// script
# requires-python = ">=3.12"
# dependencies = ["pymupdf>=1.26"]
# ///
"""Export the Arabic images from the source PDF for transcription.

The Arabic in the PDF is raster images (one or more per aphorism) with no text
layer, so it can only be transcribed by reading the images. Each image is
written as aNNN.png in reading order, plus images.json recording its page.

Usage: uv run scripts/extract_pdf.py <pdf> <out-dir>
"""

import json
import sys
from pathlib import Path

import pymupdf


def main() -> None:
    pdf, out = Path(sys.argv[1]), Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    doc = pymupdf.open(pdf)
    images: list[dict[str, object]] = []
    for page_index, page in enumerate(doc):
        infos = sorted(page.get_image_info(xrefs=True), key=lambda m: m["bbox"][1])
        for info in infos:
            pix = pymupdf.Pixmap(doc, info["xref"])
            if pix.n - pix.alpha > 3:
                pix = pymupdf.Pixmap(pymupdf.csRGB, pix)
            if pix.alpha:
                pix = pymupdf.Pixmap(pix, 0)
            name = f"a{len(images) + 1:03d}.png"
            pix.save(out / name)
            images.append({"image": name, "page": page_index + 1})
    (out / "images.json").write_text(json.dumps(images, indent=1), encoding="utf-8")
    print(f"{len(images)} images written to {out}")


if __name__ == "__main__":
    main()
