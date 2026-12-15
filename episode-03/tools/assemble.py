#!/usr/bin/env python3
"""Reassemble episode-03/index.html from episode-03/src parts. Text only."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
out = (root/'src/head.part').read_text(encoding='utf-8') \
    + (root/'src/app.js').read_text(encoding='utf-8') \
    + (root/'src/tail.part').read_text(encoding='utf-8')
(root/'index.html').write_text(out, encoding='utf-8')
print('episode-03/index.html assembled', len(out), 'chars')
