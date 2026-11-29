#!/usr/bin/env python3
"""Bounded, local-only exact ID lookup in Dacky generated catalogs. Never execute JavaScript."""
import argparse
import json
import re
from pathlib import Path

def find(text, key, limit=8):
    pattern = re.compile(r'(?<![\w-])' + re.escape(key) + r'(?![\w-])')
    rows = []
    for m in pattern.finditer(text):
        rows.append({'offset': m.start(), 'excerpt': text[max(0, m.start()-150):m.end()+230]})
        if len(rows) >= limit:
            break
    return rows

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('id', nargs='?')
    p.add_argument('--limit', type=int, default=8)
    p.add_argument('--selftest', action='store_true')
    a = p.parse_args()
    if a.selftest:
        assert len(find('{"id":123,"other":1234,"key":"a123","id2":"123"}', '123')) == 2
        print('PASS synthetic exact-token test')
        return
    if not a.id or not re.fullmatch(r'[\w-]{1,80}', a.id) or not 1 <= a.limit <= 30:
        p.error('ID must be 1..80 word/hyphen characters; limit 1..30')
    root = Path(__file__).resolve().parents[3]
    src = root / 'DackyMobile' / 'src'
    files = [src/'approved-source-data.js', src/'mobile-source-catalog.js', *sorted(src.glob('legacy-*-catalog.js')), src/'catalog.js']
    result = []
    for f in files:
        if f.is_symlink() or not f.is_file() or f.stat().st_size > 64_000_000:
            continue
        rows = find(f.read_text(encoding='utf-8'), a.id, a.limit)
        if rows:
            result.append({'path': str(f.relative_to(root)), 'matches': rows})
    print(json.dumps({'id': a.id, 'rows': result, 'note': 'lexical matches only; verify domain, field, version, evidence and runtime consumer'}, ensure_ascii=False, indent=2))
if __name__ == '__main__':
    main()
