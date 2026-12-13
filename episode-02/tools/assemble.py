#!/usr/bin/env python3
"""Reassemble episode-02/index.html from episode-02/src parts. Text only."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
out = (root/'src/head.part').read_text(encoding='utf-8') \
    + (root/'src/app.js').read_text(encoding='utf-8') \
    + (root/'src/tail.part').read_text(encoding='utf-8')
(root/'index.html').write_text(out, encoding='utf-8')
print('episode-02/index.html assembled', len(out), 'chars')
