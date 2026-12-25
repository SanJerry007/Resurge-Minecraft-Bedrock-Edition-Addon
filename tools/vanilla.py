"""Track Mojang's vanilla behavior pack.

    python tools/vanilla.py diff [tag]    what vanilla changed since the version this pack is based on
    python tools/vanilla.py update <tag>  three-way merge those changes into the overridden files

vanilla.json pins the vanilla version. Downloaded files stay in .cache/ and are never committed.
"""
import argparse
import json
import sys
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import jsonc

ROOT = Path(__file__).resolve().parent.parent
PIN = ROOT / 'vanilla.json'
PACK = ROOT / 'resurge_behavior'
RAW = 'https://raw.githubusercontent.com/Mojang/bedrock-samples/{}/behavior_pack/{}'
TAGS = 'https://api.github.com/repos/Mojang/bedrock-samples/tags?per_page=100'
FOLDERS = ('entities', 'spawn_rules', 'loot_tables', 'recipes', 'items')
GONE = object()


def fetch(tag, rel):
    """The vanilla file as text, or None when that version has no such file."""
    path = ROOT / '.cache' / 'vanilla' / tag / rel
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        try:
            with urllib.request.urlopen(RAW.format(tag, rel), timeout=30) as r:
                path.write_bytes(r.read())
        except urllib.error.HTTPError as e:
            if e.code != 404:
                raise
            path.write_bytes(b'')
    return path.read_text(encoding='utf-8-sig') or None


def latest():
    tags = json.load(urllib.request.urlopen(TAGS, timeout=30))
    names = [t['name'] for t in tags if 'preview' not in t['name']]
    return max(names, key=lambda n: [int(x) for x in n.lstrip('v').split('.')])


def ours():
    return [p.relative_to(PACK).as_posix() for f in FOLDERS for p in sorted((PACK / f).rglob('*.json'))]


def overridden(*tags):
    """Our files that also exist in vanilla, with their text for each tag."""
    names = ours()
    with ThreadPoolExecutor(8) as pool:
        texts = [list(pool.map(lambda n, t=t: fetch(t, n), names)) for t in tags]
    return {n: v for n, *v in zip(names, *texts) if v[0]}


def tagged(items):
    """Lists of objects are matched by content, so an inserted entry is not a change to every later one."""
    seen, out = {}, {}
    for x in items:
        k = jsonc.dump(x)
        seen[k] = seen.get(k, 0) + 1
        out[(k, seen[k])] = x
    return out


def merge(base, mine, theirs, path=(), log=None):
    """Take vanilla's change wherever we left the vanilla value alone; keep ours and report it otherwise."""
    if mine == theirs or base == theirs:
        return mine
    if base == mine:
        log.append(('take', path, base, theirs))
        return theirs
    if isinstance(mine, dict) and isinstance(theirs, dict) and isinstance(base, dict):
        out = {}
        for k in list(mine) + [k for k in theirs if k not in mine]:
            v = merge(base.get(k, GONE), mine.get(k, GONE), theirs.get(k, GONE), path + (k,), log)
            if v is not GONE:
                out[k] = v
        return out
    if all(isinstance(x, list) for x in (base, mine, theirs)):
        b, m, t = tagged(base), tagged(mine), tagged(theirs)
        added = [v for k, v in t.items() if k not in b and k not in m]
        removed = {k for k in b if k not in t and k in m}
        if len(b) == len(m) == len(t) and added and all(isinstance(x, dict) for x in base + mine + theirs):
            return [merge(x, y, z, path + (i,), log) for i, (x, y, z) in enumerate(zip(base, mine, theirs))]
        if not any(isinstance(x, (dict, list)) for x in base + mine + theirs):
            if added or removed:
                log.append(('take', path, [b[k] for k in removed], added))
            return [v for k, v in m.items() if k not in removed] + added
    log.append(('keep', path, base, theirs))
    return mine


def short(v):
    if v is GONE:
        return '(none)'
    s = ' '.join(jsonc.dump(v).split())
    return s if len(s) < 110 else s[:107] + '...'


def run(tag, write):
    pin = json.loads(PIN.read_text())
    base = pin['version']
    tag = tag or latest()
    print(f'vanilla {base} -> {tag}')
    totals = {'take': 0, 'keep': 0}
    for name, (old, new) in overridden(base, tag).items():
        if new is None:
            print(f'\n{name}: removed from vanilla')
            continue
        doc, log = jsonc.load(PACK / name), []
        b, t = jsonc.Doc(old).data, jsonc.Doc(new).data
        merged = merge(b, doc.data, t, (), log)
        if not log:
            continue
        print(f'\n{name}')
        for kind, path, was, now in log:
            totals[kind] += 1
            print(f'  {kind}  {"/".join(map(str, path)) or "(whole file)"}\n        {short(was)}\n     -> {short(now)}')
        if write:
            (PACK / name).write_text(jsonc.dump(merged, doc.before, doc.after), encoding='utf-8', newline='\n')
    print(f'\n{totals["take"]} vanilla changes {"merged" if write else "can be merged"}, '
          f'{totals["keep"]} touch values this pack also changed (ours kept, review them)')
    if write:
        PIN.write_text(json.dumps({**pin, 'version': tag}, indent=2) + '\n')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('command', choices=['diff', 'update'])
    a.add_argument('tag', nargs='?')
    args = a.parse_args()
    if args.command == 'update' and not args.tag:
        a.error('update needs a tag, for example: update ' + latest())
    run(args.tag, args.command == 'update')
