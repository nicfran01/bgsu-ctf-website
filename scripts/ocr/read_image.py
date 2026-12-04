"""Reads the text in one image with RapidOCR and prints it as JSON.

Used by scripts/sync-instagram.ts, which sends the image bytes on stdin and
reads one JSON object from stdout:

    {"boxes": [{"text": "OSINT", "confidence": 99.6, "top": 254, "bottom": 343, "left": 470, "right": 620}, ...]}

Each box is one run of text on one line. confidence is 0 to 100, and positions
are in pixels from the top left of the image. RapidOCR prints its log to
stderr, so stdout holds only the JSON.

Install: pip install -r scripts/ocr/requirements.txt
"""

import json
import sys

from rapidocr import RapidOCR


def main() -> None:
    image = sys.stdin.buffer.read()
    if not image:
        sys.exit("read_image.py: send the image bytes on stdin")
    result = RapidOCR()(image)
    boxes = []
    for points, text, score in zip(result.boxes if result.boxes is not None else [], result.txts or [], result.scores or []):
        xs = [float(p[0]) for p in points]
        ys = [float(p[1]) for p in points]
        boxes.append({
            "text": text,
            "confidence": round(float(score) * 100, 1),
            "top": round(min(ys)),
            "bottom": round(max(ys)),
            "left": round(min(xs)),
            "right": round(max(xs)),
        })
    json.dump({"boxes": boxes}, sys.stdout)


if __name__ == "__main__":
    main()
