# /// script
# requires-python = ">=3.11"
# dependencies = ["pdfminer.six>=20250506"]
# ///
"""Print the logical text of each page of a PDF as a JSON array of strings.

Chromium writes right-to-left runs in visual order inside /ReversedChars marked
content, and wraps each shaped cluster (a letter with its harakat) in an
/ActualText span holding the cluster's Unicode in logical order. General text
extractors reorder the glyphs by position instead, which misplaces the marks,
so this reads the content stream in order and applies both markers as the PDF
specification defines them. Text lines are separated by a newline.
"""

import json
import sys

from pdfminer.pdfdevice import PDFDevice
from pdfminer.pdfdocument import PDFDocument
from pdfminer.pdfinterp import PDFPageInterpreter, PDFResourceManager
from pdfminer.pdfpage import PDFPage
from pdfminer.pdfparser import PDFParser


def decode_text_string(value: object) -> str:
    if isinstance(value, bytes):
        if value[:2] == b"\xfe\xff":
            return value[2:].decode("utf-16-be")
        return value.decode("latin-1")
    return str(value)


class LogicalTextDevice(PDFDevice):
    def __init__(self, rsrcmgr: PDFResourceManager) -> None:
        super().__init__(rsrcmgr)
        self.frames: list[dict] = []
        self.units: list[str] = []
        self.last_y: float | None = None

    def _sink(self) -> list[str]:
        return self.frames[-1]["units"] if self.frames else self.units

    def begin_tag(self, tag, props=None) -> None:
        actual = None
        if isinstance(props, dict) and "ActualText" in props:
            actual = decode_text_string(props["ActualText"])
        self.frames.append({"name": getattr(tag, "name", str(tag)), "units": [], "actual": actual})

    def end_tag(self) -> None:
        frame = self.frames.pop()
        units = frame["units"]
        if frame["actual"] is not None:
            units = [frame["actual"]]
        elif frame["name"] == "ReversedChars":
            units = units[::-1]
        self._sink().extend(units)

    def render_string(self, textstate, seq, ncs, graphicstate) -> None:
        _, b, _, d, _, f = textstate.matrix
        x, y = textstate.linematrix
        line_y = b * x + d * y + f
        if self.last_y is not None and abs(line_y - self.last_y) > textstate.fontsize * 0.8:
            self.units.append("\n")
        self.last_y = line_y
        font = textstate.font
        for item in seq:
            if isinstance(item, (int, float)):
                continue
            for cid in font.decode(item):
                try:
                    self._sink().append(font.to_unichr(cid))
                except Exception:
                    self._sink().append("�")


def page_texts(path: str) -> list[str]:
    with open(path, "rb") as fp:
        document = PDFDocument(PDFParser(fp))
        rsrcmgr = PDFResourceManager()
        texts = []
        for page in PDFPage.create_pages(document):
            device = LogicalTextDevice(rsrcmgr)
            PDFPageInterpreter(rsrcmgr, device).process_page(page)
            texts.append("".join(device.units))
        return texts


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    print(json.dumps(page_texts(sys.argv[1]), ensure_ascii=False))
