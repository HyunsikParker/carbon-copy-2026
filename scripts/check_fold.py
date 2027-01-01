"""Compare every word and its position on the folded sheets with the reader PDF.

Requires pdftotext from Poppler. Only the three PDFs in this project are read.
"""
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET

BASE = Path(__file__).resolve().parents[1] / "public"
REGISTRATION_TOLERANCE = 0.1  # PDF points


def load(format_name):
    file = BASE / ("carbon-copy-" + format_name + ".pdf")
    data = subprocess.check_output(["pdftotext", "-bbox", str(file), "-"])
    return ET.fromstring(data).findall(".//{*}page")


def size(page):
    return float(page.get("width")), float(page.get("height"))


def centers(page):
    for word in page.findall("{*}word"):
        x, y = ((float(word.get(axis+"Min")) + float(word.get(axis+"Max"))) / 2
                for axis in ("x", "y"))
        yield word.text, x, y


def check(reader, sheet):
    """Walk from the cover to its reverse, across the top, then around the left."""
    page_w, page_h = size(reader[0])
    width, height = size(sheet)
    w, h = width/4, height/2
    walk = [(3, 1), (3, 0), (2, 0), (1, 0), (0, 0), (0, 1), (1, 1), (2, 1)]
    unmatched = [list(centers(page)) for page in reader]
    count = 0
    for word, x, y in centers(sheet):
        col, row = int(x//w), int(y//h)
        number = walk.index((col, row))
        direction = 1 if row else -1
        a = page_w/2 + direction * (x - (col+.5)*w)
        b = page_h/2 + direction * (y - (row+.5)*h)
        matches = unmatched[number]
        for i, (text, x0, y0) in enumerate(matches):
            error = max(abs(a-x0), abs(b-y0))
            if text == word and error <= REGISTRATION_TOLERANCE:
                matches.pop(i)
                count += 1
                break
        else:
            raise ValueError(f"Unexpected {word!r} at {a:.2f},{b:.2f} on page {number+1}")
    if any(unmatched):
        raise ValueError(f"Missing words: {unmatched}")
    return count


if __name__ == "__main__":
    reader = load("reader")
    if len(reader) != 8:
        raise ValueError("Expected eight pages")
    for kind in ["a4", "letter"]:
        sheet, = load(kind)
        print(f"{kind}: {check(reader, sheet)} word centers matched across eight panels")
