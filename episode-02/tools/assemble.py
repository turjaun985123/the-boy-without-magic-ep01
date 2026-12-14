#!/usr/bin/env python3
"""Reassemble episode-02/index.html + episode-02/short.html from
episode-02/src parts. Text only. short.html is the same player; its
filename enables 9:16 Short mode (docs/episode-02/SHORT-9x16.md)."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
out = (root/'src/head.part').read_text(encoding='utf-8') \
    + (root/'src/app.js').read_text(encoding='utf-8') \
    + (root/'src/tail.part').read_text(encoding='utf-8')
(root/'index.html').write_text(out, encoding='utf-8')
short = out.replace(
    'Episode 02 — The Chamber of Forgotten Names</title>',
    'Episode 02 Short — 9:16, 60 s</title>', 1)
(root/'short.html').write_text(short, encoding='utf-8')
print('episode-02/index.html + short.html assembled', len(out), 'chars')
