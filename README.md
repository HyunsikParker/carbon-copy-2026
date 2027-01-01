# Carbon Copy · 2026

Two readers reserved the same book. One canceled. [Choose the copy for the van](https://hyunsikparker.github.io/carbon-copy-2026/#book-a).

Seven of Hyunsik Park’s 2026 projects are here in pairs. Pick A or B to change one detail. **See both** puts the two answers side by side. To share a specific case, choose **Copy link**. The keyboard works too: tab to a choice, then use the arrow keys. In [Slope Chime](https://hyunsikparker.github.io/carbon-copy-2026/#beat-b), **Play 5 slots** turns each speed into a short beep and keeps the gap where it belongs.

## Paper edition

[Read the eight pages](docs/carbon-copy-reader.pdf) · [Print A4](docs/carbon-copy-a4.pdf) · [Print US Letter](docs/carbon-copy-letter.pdf)

Print a single landscape sheet at actual size. Crease four columns and two rows. Cut only the solid line across the middle two panels. Fold lengthwise with the ink outside, push the ends together and collapse the diamond into a cross. Wrap the cover around the other pages. [Folding reference from San Diego Public Library](https://www.sandiego.gov/sites/default/files/2024-05/2024_handout_how-to-make-a-zine.pdf).

[![Print layout with four inverted pages above four upright pages. The cover is at bottom right.](docs/proof.png)](docs/carbon-copy-a4.pdf)

The cover QR opens the archive. In the PDFs, click either diagram to open that exact example. Click a short revision number to read its original record.

## Seven sources

These dates identify public GitHub snapshots in Korea. The miniature cases use new sample inputs. Each note beside a drawing refers to the original project.

| Original file | Snapshot | What carries over |
| --- | --- | --- |
| [Last Cart](https://github.com/HyunsikParker/last-cart/blob/d39375caa33d940931c4c37a4b7d5bde28d9423f/README.md#L3-L16) | 2026-12-26 | Which copy lost its hold? |
| [Slope Chime](https://github.com/HyunsikParker/slope-chime/blob/8076ed2d53635a7e002856a2c66d353137f0b331/README.md#L3-L19) | 2026-12-21 | A zero takes as long as a missing reading. |
| [Same Headline](https://github.com/HyunsikParker/same-headline/blob/194619f0b8e80942a3cc198777f377c7eaf4b147/README.md#L22-L31) | 2026-12-20 | The same totals can hide opposite comparisons. |
| [Bellwatt](https://github.com/HyunsikParker/bellwatt/blob/0b946e00d7bd4a4917e09ac556281a9c560c6385/README.md#L7-L13) | 2026-12-06 | A meter reading covers hours on both sides of closing. |
| [RowRelay](https://github.com/HyunsikParker/rowrelay/blob/77fb2a481c0b10203e8665d147b37cd460a1bf13/README.md#L23-L31) | 2026-11-11 | Two edits can only be understood alongside the base cell. |
| [Untangle](https://github.com/HyunsikParker/untangle/blob/81aa7dd3b1fccdd515297438698ab2740b86e6cd/README.md#L92-L96) | 2026-10-24 | A tick can disappear when the tab reloads. |
| [StreamCheck](https://github.com/HyunsikParker/streamcheck/blob/f070d9153377d708315a49d2e3b9053e62b0546f/README.md#L11-L21) | 2026-09-26 | A rain flag asks for a second look. |

The [Last Cart walkthrough](https://github.com/HyunsikParker/last-cart/blob/d39375caa33d940931c4c37a4b7d5bde28d9423f/walkthrough.html#L86-L104) leaves a second decision about a pickup branch open. The smaller case here asks only which copy lost its hold.

## Run it

Serve the checked-in static files with `python3 -m http.server 8036 --bind 127.0.0.1 --directory docs`. Open <http://127.0.0.1:8036/>. No account or API key is needed.

To work on the site, use Node 22.13 or newer and npm:

```sh
npm ci --ignore-scripts
npm test
npm run build
npm run preview
```

The seven rules live in [rules.mjs](src/rules.mjs). [archive.mjs](src/archive.mjs) applies each rule to two inputs. The drawings, accessible descriptions and print program consume those results. The data stays in memory. The page makes no API requests. The URL records which face is open.

To rebuild the PDFs, start with the npm packages above. Use Python 3.13 in a virtual environment and Poppler for the preview:

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements-print.txt
.venv/bin/python scripts/paper.py
.venv/bin/python scripts/check_fold.py
pdftoppm -singlefile -scale-to 1440 -png public/carbon-copy-a4.pdf public/proof
npm run build
```

The fold check compares the word centers on each sheet against the eight pages of the reader, allowing 0.1 PDF point per axis. It uses Poppler’s `pdftotext`.

OpenAI Codex chose the examples from the linked files and wrote the code, tests and text. It also drew the diagrams and laid out the booklet. The original projects have their own credits. [Bundled font and software licenses](docs/notices.txt).
