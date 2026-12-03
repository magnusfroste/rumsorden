#!/usr/bin/env python3
"""mp3.py – the voice lines: one MP3 per sentence in public/ljud, and ljud/lines.js.

stemmer.json lists every sentence the app says. Each file is named sha1(voice + "|" + text)[:10].
The files are recorded with Shipholm's `speak` tool (voice "omni", speed 0.95):
    speak {"voice": "omni", "speed": 0.95, "lines": [{"id": "<file id>", "text": "<sentence>"}, ...]}
and downloaded to public/ljud/<file id>.mp3. Run: python3 mp3.py  – it writes lines.js and lists the
sentences that still have no file (record those, then run it again)."""
import hashlib
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
LJUD = os.path.join(HERE, "public", "ljud")


def fid(post):
    return hashlib.sha1((post["voice"] + "|" + post["text"]).encode("utf-8")).hexdigest()[:10]


def main():
    lista = json.load(open(os.path.join(HERE, "stemmer.json"), encoding="utf-8"))
    lines, miss = {}, []
    for post in lista:
        f = fid(post)
        path = os.path.join(LJUD, f + ".mp3")
        if not (os.path.exists(path) and os.path.getsize(path) > 400):
            miss.append({"id": f, "text": post["text"]})
            continue
        lines[post["text"]] = f
    with open(os.path.join(LJUD, "lines.js"), "w", encoding="utf-8") as fh:
        fh.write("window.__ROST = " + json.dumps(lines, ensure_ascii=False, indent=1) + ";\n")
    print(f"lines.js: {len(lines)} files")
    if miss:
        print("to record:", json.dumps(miss, ensure_ascii=False))
        raise SystemExit(1)


main()
