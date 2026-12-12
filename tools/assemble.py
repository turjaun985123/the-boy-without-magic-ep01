#!/usr/bin/env python3
"""Reassemble self-contained index.html from src/head.part + src/app.js + src/tail.part.
Text concatenation only; never executes film code."""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
out = (root/'src/head.part').read_text(encoding='utf-8') \
    + (root/'src/app.js').read_text(encoding='utf-8') \
    + (root/'src/tail.part').read_text(encoding='utf-8')
(root/'index.html').write_text(out, encoding='utf-8')
print('index.html assembled', len(out), 'chars')
