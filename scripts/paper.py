"""Make the folded and sequential editions from the same paired records as the site."""
from io import BytesIO
import json
from pathlib import Path
import subprocess

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.graphics.barcode.qrencoder import QRCode, QRErrorCorrectLevel
from reportlab.lib.pagesizes import A4, letter, landscape
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as Embedded
from reportlab.pdfgen.canvas import Canvas


ROOT = Path(__file__).resolve().parents[1]
WEB = "https://hyunsikparker.github.io/carbon-copy-2026/"
WIDTH, HEIGHT = 198, 296
# Each index is a page number. The northern row is upside down.
NORTH, SOUTH = [5, 4, 3, 2], [6, 7, 8, 1]


def records():
    script = "import {archive} from './src/archive.mjs';console.log(JSON.stringify(archive))"
    return json.loads(subprocess.check_output(
        ["node", "--input-type=module", "-e", script], cwd=ROOT))


def typefaces():
    # The npm packages contain Latin variable fonts. Instance them only in memory.
    for token, family, weight in [
        ("body", "geist", 400), ("heavy", "geist", 800),
        ("mono", "geist-mono", 500), ("bold", "geist", 700)
    ]:
        file = ROOT / "node_modules/@fontsource-variable" / family / "files" / (
            family + "-latin-wght-normal.woff2")
        font = TTFont(file, recalcTimestamp=False)
        face = instantiateVariableFont(font, {"wght": weight}, updateFontNames=True)
        face.flavor = None
        buf = BytesIO()
        face.save(buf)
        buf.seek(0)
        pdfmetrics.registerFont(Embedded(token, buf))


def rule(c, x1, y1, x2, y2, size=.6, shade=.13):
    c.setStrokeGray(shade)
    c.setLineWidth(size)
    c.line(x1, HEIGHT-y1, x2, HEIGHT-y2)


def box(c, x, y, w, h, fill=None, stroke=.7, shade=.10):
    c.setLineWidth(stroke or .1)
    c.setStrokeGray(shade)
    if fill is not None:
        c.setFillGray(fill)
    c.rect(x, HEIGHT-y-h, w, h, stroke=int(bool(stroke)), fill=int(fill is not None))


def dot(c, x, y, r, fill=None, stroke=.8):
    c.setLineWidth(stroke or .1)
    c.setStrokeGray(.07)
    if fill is not None:
        c.setFillGray(fill)
    c.circle(x, HEIGHT-y, r, stroke=int(bool(stroke)), fill=int(fill is not None))


def text(c, x, y, value, pt=10, font="body", align="left", shade=.07):
    value = str(value)
    length = pdfmetrics.stringWidth(value, font, pt)
    at = x - length / 2 if align == "center" else x - length if align == "right" else x
    if at < 14 or at + length > WIDTH-14 or y < 16 or y > HEIGHT-13:
        raise ValueError(("type outside safe area", value, pt, at, y, length))
    c.setFont(font, pt)
    c.setFillGray(shade)
    c.drawString(at, HEIGHT-y, value)


def code(c, x, y, width):
    symbol = QRCode(4, QRErrorCorrectLevel.M)
    symbol.addData(WEB)
    symbol.make()
    n = symbol.getModuleCount()
    pitch = width / (n + 8)
    for i in range(n):
        for j in range(n):
            if symbol.isDark(i, j):
                box(c, x+(4+j)*pitch, y+(4+i)*pitch, pitch+.025, pitch+.025, 0, 0)


def cover(c):
    text(c, 17, 24, "HYUNSIK PARK", 9, "mono")
    text(c, 181, 24, "2026", 9, "mono", "right")
    rule(c, 17, 31, 181, 31, 1.1)
    text(c, 16, 69, "Carbon", 43, "heavy")
    text(c, 16, 107, "Copy", 43, "heavy")
    text(c, 17, 126, "Seven pairs from the archive", 10.5, "body")
    # Seven offset paper edges lead into the two facing copies.
    for i in range(7):
        x = 19 + i * 6.1
        y = 143 + i * 3.4
        box(c, x, y, 118, 45, 1, .95)
        box(c, x+4, y+5, 4, 35, .09, 0)
    for i in range(20):
        x = 67 + 5.15*i
        rule(c, x, 168, x, 201-(i%9)*2.8, 3.5 if i%2 else .85)
    rule(c, 17, 218, 181, 218, 1.1)
    code(c, 12, 221, 59)
    text(c, 74, 238, "OPEN THE PAIRS", 9, "mono")
    text(c, 74, 253, "hyunsikparker.github.io", 9, "body")
    text(c, 74, 264, "/carbon-copy-2026/", 9, "body")
    text(c, 74, 278, "Text & art: OpenAI Codex", 8.3, "body")
    c.linkURL(WEB, (16, 19, 181, 75), relative=1, thickness=0)


def book(c, cx, f):
    for i in (0, 2):
        x, y = cx-31+4*i, 88-4*i
        box(c, x, y, 54, 64, 1, .9)
    box(c, cx-23, 80, 6, 64, .08, 0)
    dot(c, cx+13, 97, 9, .08, 0)
    for i in range(6):
        box(c, cx-14+6.7*i, 115-i*4, 6.9, 6+i*4, .09, .7, 1)
    for i, digit in enumerate(f["id"]):
        for j in range(3):
            x = cx-13+i*6.4+j*2
            rule(c, x, 127, x, 137, 1.35 if int(digit) & (1 << j) else .42)


def beat(c, cx, f):
    prior = None
    for i, value in enumerate(f["values"]):
        x = cx - 30 + i*15
        rule(c, x, 91, x, 145, .38, .55)
        if value is None:
            box(c, x-4, 112, 8, 4, .08, 0)
            prior = None
            continue
        y = 140-value*12
        if prior:
            rule(c, *prior, x, y, 1.6)
        prior = (x, y)
    for i, value in enumerate(f["values"]):
        if value is not None:
            dot(c, cx-30+i*15, 140-value*12, 3, .08)
    text(c, cx, 84, "m/s", 8.5, "mono", "center")


def classroom(c, cx, f):
    for i, row in enumerate(f["rows"]):
        y = 79+i*41
        text(c, cx, y+5, ("FIRST", "RETAKE")[i], 8, "mono", "center")
        for j, group in enumerate(("east", "west")):
            a, b = row[group]
            yy = y + 17 + 11*j
            text(c, cx-34, yy, group[0].upper()+" "+str(a)+"/"+str(b), 8.2, "mono")
            box(c, cx+4, yy-6.1, 30, 5.9, 1, .6)
            box(c, cx+4, yy-6.1, 30*a/b, 5.9, .08, 0)


def power(c, cx, f):
    rule(c, cx-34, 136, cx+34, 136, 1)
    rule(c, cx, 77, cx, 140, .6)
    for i, value in enumerate(f["bins"]):
        x = cx - 32 + i*16
        height = value*7
        box(c, x+1, 136-height, 13, height, 1 if i < 2 else .10, .8)
        text(c, x+7.5, 132-height, value, 9, "mono", "center")
    text(c, cx, 150, "5 PM", 8.5, "mono", "center")


def cell(c, cx, f):
    box(c, cx-11, 78, 22, 22, .08, 0)
    text(c, cx, 94, f["base"], 14, "bold", "center", 1)
    for x, count in ((cx-19, 7), (cx+19, 9)):
        rule(c, cx, 100, x, 118, 1.0)
        box(c, x-12, 118, 24, 24, 1, .75)
        text(c, x, 135, count, 14, "bold", "center")
        if count != f["base"]:
            rule(c, x-12, 146, x+12, 146, 2.7)


def tick(c, cx, f):
    for i in range(3):
        box(c, cx-28+4*i, 82+4*i, 48, 56, 1, .9)
    box(c, cx-20, 90, 48, 9, .08, 0)
    box(c, cx-9, 109, 26, 26, 1, 1)
    if f["result"]:
        rule(c, cx-5, 121, cx+2, 128, 3)
        rule(c, cx+1, 128, cx+18, 110, 3)


def rain(c, cx, f):
    box(c, cx-13, 77, 26, 71, None, .8)
    box(c, cx-10, 145-2.8*f["rain"], 20, 2.8*f["rain"], .1, 0)
    for i in range(21):
        x = cx-21 if i % 5 == 0 else cx-17
        rule(c, x, 145-2.8*i, cx-13, 145-2.8*i, .65)
    rule(c, cx-29, 89, cx+26, 89, .65)
    text(c, cx+20, 86, "20", 8, "mono")


# Tight lines avoid auto-hyphenation next to a crease.
CAPTIONS = {
    "book": (book, ("Which copy", "goes on the van?"),
             ("Two books share a title. A reader", "canceled the hold on copy 430 812.")),
    "beat": (beat, ("Did the cart", "stop?"),
             ("Five seconds, five slots. A blank", "gets as much time as a zero.")),
    "class": (classroom, ("Who led in", "both groups?"),
              ("Totals stay at 13/20 and 11/20.", "Each room shifts one pass from", "a first test to a retake.")),
    "meter": (power, ("How much energy", "after five?"),
              ("The meter rose 18 kWh from 3", "to 7 pm. A 6 kW limit caps either", "half at 12 kWh.")),
    "cell": (cell, ("Can the edits", "merge?"),
             ("The files say seven and nine.", "Check the old count to see how", "many editors changed it.")),
    "tick": (tick, ("Will a tick", "survive a reload?"),
             ("The same tick appears on screen.", "The saved copy decides what", "comes back after a reload.")),
    "rain": (rain, ("Would you", "look again?"),
             ("Clear water after 20 mm of rain", "in two days prompts a second", "look. The observer decides.")),
}


def caption(page, f):
    r = f["result"]
    key = page["slug"]
    if key == "book":
        return "Pack" if r == "pack" else "Pull"
    if key == "beat":
        return "Stop" if r == "stop" else "Unknown"
    if key == "class":
        return r + " twice"
    if key == "meter":
        return str(r) + " kWh"
    if key == "cell":
        return "Ask" if f["value"] is None else "Keep " + str(f["value"])
    if key == "tick":
        return "Ticked" if r else "Empty"
    if key == "rain":
        return "Check" if r == "ask" else "Keep"


def leaf(c, page):
    name = page["name"]
    slug = page["slug"]
    draw, title, body = CAPTIONS[slug]
    _, month, day = page["date"].split("-")
    text(c, 17, 24, name.upper(), 9.1, "mono")
    text(c, 181, 24, {"12": "DEC", "11": "NOV", "10": "OCT", "09": "SEP"}[month]
         + " " + day, 9.1, "mono", "right")
    rule(c, 17, 31, 181, 31, .9)
    for i, line in enumerate(title):
        text(c, 17, 49+i*18, line, 17.5, "bold")
    for i, f in enumerate(page["faces"]):
        cx = 56.5 + i*85
        draw(c, cx, f)
        text(c, cx, 168, f["label"], 9.4, "mono", "center")
        text(c, cx, 185, caption(page, f), 12.4, "bold", "center")
        url = WEB + "#" + slug + ("-b" if i else "-a")
        c.linkURL(url, (cx-38, 106, cx+38, 222), relative=1, thickness=0)
    rule(c, 99, 76, 99, 190, .4, .53)
    rule(c, 17, 197, 181, 197)
    for i, line in enumerate(body):
        text(c, 17, 215+i*13.5, line, 10.1)
    rule(c, 17, 258, 181, 258, .45, .5)
    text(c, 17, 275, page["revision"][:7], 9, "mono")
    text(c, 181, 275, "%02d / 07" % (page["index"]+1), 9, "mono", "right")
    c.linkURL(page["source"], (16, 15, 95, 37), relative=1, thickness=0)


def place(c, pages, number):
    if number == 1:
        cover(c)
    else:
        leaf(c, pages[number-2])


def edition(pages, size, file):
    reader = size is None
    w, h = (WIDTH, HEIGHT) if reader else landscape(size)
    c = Canvas(str(ROOT / "public" / file), pagesize=(w, h), invariant=1, pageCompression=1)
    c.setTitle("Carbon Copy / 2026 / " + ("Reader" if reader else "Folded edition"))
    c.setAuthor("Hyunsik Park")
    c.setCreator("Carbon Copy / OpenAI Codex")
    if reader:
        for i in range(1, 9):
            c.bookmarkPage(str(i))
            c.addOutlineEntry("Cover" if i == 1 else pages[i-2]["name"], str(i))
            place(c, pages, i)
            c.showPage()
    else:
        x, y = w/4, h/2
        for row, sequence in enumerate((SOUTH, NORTH)):
            for col, page in enumerate(sequence):
                c.saveState()
                c.translate((col+.5)*x, (row+.5)*y)
                if row:
                    c.rotate(180)
                c.translate(-WIDTH/2, -HEIGHT/2)
                place(c, pages, page)
                c.restoreState()
        c.setStrokeGray(.47)
        c.setLineWidth(.45)
        c.setDash(2, 4)
        for i in range(1, 4):
            c.line(i*x, 15, i*x, h-15)
        c.line(15, y, x, y)
        c.line(3*x, y, w-15, y)
        c.setDash()
        c.setStrokeGray(.13)
        c.setLineWidth(.92)
        c.line(x, y, 3*x, y)
        c.showPage()
    c.save()


if __name__ == "__main__":
    typefaces()
    data = records()
    assert len(data) == 7 and set(CAPTIONS) == {p["slug"] for p in data}
    for fmt, name in [(None, "reader"), (A4, "a4"), (letter, "letter")]:
        edition(data, fmt, "carbon-copy-" + name + ".pdf")
