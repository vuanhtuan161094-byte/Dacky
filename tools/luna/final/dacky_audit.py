#!/usr/bin/env python3
"""Read-only lexical action trace. No game execution or changes."""
import argparse
import json
import re
import subprocess
from pathlib import Path

PATTERNS = {
    'ui_literal': r'data-action\s*=\s*["\x27]([A-Za-z][\w-]*)["\x27]',
    'ui_helper': r'\bbutton\(\s*["\x27]([A-Za-z][\w-]*)["\x27]',
    'engine_case': r'\bcase\s+["\x27]([A-Za-z][\w-]*)["\x27]\s*:',
    'dispatcher_branch': r'\baction\s*={2,3}\s*["\x27]([A-Za-z][\w-]*)["\x27]',
}


def locate(text, kind):
    result = {}
    for i, line in enumerate(text.splitlines(), 1):
        for m in re.finditer(PATTERNS[kind], line):
            result.setdefault(m.group(1), []).append(i)
    return result


def audit(ui, main, engine):
    controls = locate(ui, 'ui_literal')
    for key, hits in locate(ui, 'ui_helper').items():
        controls.setdefault(key, []).extend(hits)
    branches = locate(main, 'dispatcher_branch')
    for key, hits in locate(main, 'engine_case').items():
        branches.setdefault(key, []).extend(hits)
    cases = locate(engine, 'engine_case')
    return [{'action': key, 'ui_lines': controls[key][:8],
             'dispatcher_lines': branches.get(key, [])[:8],
             'engine_case_lines': cases.get(key, [])[:8],
             'status': 'STATIC_LEAD' if key in branches or key in cases else 'TRACE_REQUIRED'}
            for key in sorted(controls)]


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument('--query', default='')
    p.add_argument('--limit', type=int, default=30)
    p.add_argument('--selftest', action='store_true')
    a = p.parse_args()
    if a.selftest:
        rows = audit('<button data-action="train">\n<button data-action="back">\n<button data-action="unknown">',
                     "if(action === 'back') return;", "switch (a.type) { case 'train': break; }")
        assert [x['status'] for x in rows] == ['STATIC_LEAD', 'STATIC_LEAD', 'TRACE_REQUIRED']
        assert rows[1]['engine_case_lines'] == [1]
        print('PASS: synthetic action trace')
        return
    if not 1 <= a.limit <= 300:
        p.error('limit 1..300')
    root = Path(subprocess.check_output(['git', 'rev-parse', '--show-toplevel'], text=True).strip())
    src = root / 'DackyMobile' / 'src'
    def read(name):
        return (src / name).read_text(encoding='utf-8')
    rows = audit(read('ui.js'), read('main.js'), read('engine.js'))
    filtered = [x for x in rows if a.query.casefold() in x['action'].casefold()]
    head = subprocess.check_output(['git', '-C', str(root), 'rev-parse', 'HEAD'], text=True).strip()
    print(json.dumps({'head': head, 'static_action_count': len(rows), 'matched': len(filtered), 'rows': filtered[:a.limit], 'note': 'working tree lexical leads only; cases may belong to other switches; dynamic templates/delegated action families may be omitted; trace actual payload and run UI action before conclusions'}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
