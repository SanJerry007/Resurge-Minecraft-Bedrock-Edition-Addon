"""Build the wiki into site/, and the pages of the in-game almanac, from wiki/ and the pack itself.

    python tools/wiki.py                            the whole site
    python tools/wiki.py --out folder zombie husk   only some pages, somewhere else: a quick look while writing

A page is a Markdown file in wiki/pages/ (markup.py). Its numbers, tables and pictures come from the pack (templates.py,
pack.py, pictures.py), so the build stops at a name, a value or a heading that does not exist. The versions come from
更新日志.md; categories, lists of links and recent changes are made here.
Needs: pip install markdown-it-py numpy pillow
"""
import argparse
import html
import json
import os
import re
import shutil
import subprocess
import sys
from functools import partial
from pathlib import Path
from string import Template

import almanac
import jsonc
import markup
import pack
import pictures
import templates
from pack import NAMES, PACK, RES, ROOT, VANILLA, WIKI, Broken, num, pct

REPO = 'https://github.com/SanJerry007/Resurge-Minecraft-Bedrock-Edition-Addon'
BRANCH = os.environ.get('GITHUB_REF_NAME', 'main')  # GitHub names the branch it builds the site from
CHANGELOG = '更新日志.md'
esc = html.escape
load = lambda name: json.loads((WIKI / name).read_text(encoding='utf-8'))


# ---------- pages that nobody writes by hand ----------


def released():
    return subprocess.run(['git', 'tag'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.split()


def day(text):
    """20261225 or 2026-12-25 as 2026年12月25日."""
    y, m, d = re.fullmatch(r'(\d{4})-?(\d\d)-?(\d\d)', text).groups()
    return f'{y}年{int(m)}月{int(d)}日'


def versions():
    """One page for every version in the changelog, with its headings and lists as they are there."""
    text = (ROOT / CHANGELOG).read_text(encoding='utf-8')
    found = re.findall(r'^# (\d{8}) ?- v([\d.]+)\n(.*?)(?=^# |\Z)', text, re.S | re.M)
    for i, (date, version, body) in enumerate(found):
        out = i == 0 and f'v{version}' not in released()
        game = re.search(r'^> .*?(\d+\.\d+\.\d+)', body, re.M)
        news = re.search(r'^> \**(.+?)\**$', body, re.M)
        body = re.sub(r'(?ms)^( *)```mermaid\n(.*?)^ *```', lambda m: '\n'.join(f'{m[1]}- {a} → {b}' for a, b in re.findall(r'(\S+) *--> *(\S+)', m[2])) + '\n', body)
        body = re.sub(r'^> ?', '', body, flags=re.M)
        box = {'game': game and game[1], 'date': '尚未发布' if out else day(date), 'previous': found[i + 1][1] if i + 1 < len(found) else '', 'next': found[i - 1][1] if i else '',
               'download': '' if out else f'[GitHub]({REPO}/releases)'}
        intro = f'**{version}**是《[[复生]]》的一个版本，' + ('正在测试，尚未发布。' if out else f'发布于{day(date)}。')
        head = f'title: 复生{version}\nalias: {version}, v{version}\nid: {version}\ncategory: 复生版本\nbrief: 《复生》的一个版本，{"尚未发布" if out else "发布于" + day(date)}\nicon: item:minecraft:writable_book\ndate: {box["date"]}\nnews: {news[1] if news else ""}'
        yield markup.Page(f'versions/{version}.md', f'---\n{head}\n---\n{{{{Infobox version|{"|".join(f"{k}={v}" for k, v in box.items() if v)}}}}}\n\n{intro}\n\n{body}\n\n## 导航\n\n{{{{Navbox|versions}}}}\n')


def categories(book):
    """wiki/categories.json: name -> {slug, text, in}. A page of its own for each, and one with all of them."""
    known = load('categories.json')
    members = {name: [] for name in known}
    for page in book.pages.values():
        for name in page.categories:
            if name not in members:
                raise Broken(f'{page.path}: no category {name} in wiki/categories.json')
            members[name].append(page)
    for name, it in known.items():
        below = [n for n, x in known.items() if name in markup.listed(x.get('in', ''))]
        text = it['text']
        if below:
            text += f'\n\n## 子分类\n\n以下{len(below)}个子分类属于本分类。\n\n' + bullets(f'[[分类:{n}|{n}]]（{len(members[n])}页）' for n in sorted(below, key=alphabet))
        if members[name]:
            text += f'\n\n## 分类“{name}”中的页面\n\n以下{len(members[name])}个页面属于本分类。\n\n' + by_letter(members[name])
        above = ', '.join(f'分类:{n}' for n in markup.listed(it.get('in', '')))
        yield markup.Page(f'special/category_{it["slug"]}.md', f'---\ntitle: 分类:{name}\nbrief: {len(members[name])}个页面\nabove: {above}\n---\n{text}\n')
    listed = '\n'.join(f'- [[分类:{n}|{n}]]（{len(members[n])}页）' for n in sorted(known, key=alphabet))
    yield markup.Page('special/categories.md', f'---\ntitle: 分类\nalias: 特殊:分类\nbrief: 所有分类\n---\n本站的页面分为以下{len(known)}个分类。\n\n{listed}\n')


def alphabet(name):
    """Common Chinese characters stand in the order of their pronunciation in this old encoding."""
    return name.encode('gb18030', 'replace')


INITIALS = [(0xB0A1, 'A'), (0xB0C5, 'B'), (0xB2C1, 'C'), (0xB4EE, 'D'), (0xB6EA, 'E'), (0xB7A2, 'F'), (0xB8C1, 'G'), (0xB9FE, 'H'), (0xBBF7, 'J'), (0xBFA6, 'K'), (0xC0AC, 'L'), (0xC2E8, 'M'),
            (0xC4C3, 'N'), (0xC5B6, 'O'), (0xC5BE, 'P'), (0xC6DA, 'Q'), (0xC8BB, 'R'), (0xC8F6, 'S'), (0xCBFA, 'T'), (0xCDDA, 'W'), (0xCEF4, 'X'), (0xD1B9, 'Y'), (0xD4D1, 'Z'), (0xD7FA, '其他')]
RARE = {'蠹': 'D', '鹦': 'Y', '亏': 'K'}  # characters that do not stand in this order


def initial(name):
    code = int.from_bytes(name[0].encode('gb18030', 'replace')[:2], 'big')
    return RARE.get(name[0]) or (name[0].upper() if name[0].isascii() else next((c for low, c in reversed(INITIALS) if code >= low), '其他'))


def bullets(entries):
    return '{{columns-list|' + '|'.join(entries) + '}}'


def by_letter(pages):
    groups = {}
    for p in sorted(pages, key=lambda p: (initial(p.title), alphabet(p.title))):
        groups.setdefault(initial(p.title), []).append(f'[[{p.title}]]')
    return '\n\n'.join(f'### {letter}\n\n{bullets(entries)}' for letter, entries in groups.items())


def all_pages(book):
    """Every title and every other name that leads to a page."""
    names = [(n, p) for p in book.pages.values() for n in p.names if p.kind != 'special']
    listed = sorted(names, key=lambda x: alphabet(x[0]))
    rows = '|'.join(f'[[{n}]]' if n == p.title else f'*[[{n}]]*' for n, p in listed)
    return markup.Page('special/all_pages.md', f'---\ntitle: 特殊:所有页面\nbrief: 所有页面和重定向\n---\n斜体的名称是重定向。\n\n{{{{columns-list|{rows}}}}}\n')


def what_links(book):
    """For every page the pages that link to it. Made last, when all links are known."""
    text = ''
    for page in sorted(book.pages.values(), key=lambda p: alphabet(p.title)):
        here = sorted((book.pages[s].title for s in book.links.get(page.slug, ()) if s in book.pages and s != page.slug), key=alphabet)
        if here and page.kind != 'special':
            text += f'\n## {page.title}\n\n{bullets(f"[[{t}]]" for t in here)}\n'
    return markup.Page('special/links.md', f'---\ntitle: 特殊:链入页面\nbrief: 每个页面被哪些页面链接\n---\n{text}\n')


def commits():
    """[(commit, date, files)] of everything that changed the wiki, newest first. In a shallow clone only the last one."""
    out = subprocess.run(['git', '-c', 'core.quotepath=off', 'log', '--format=%x00%h %cs', '--name-only', '--', 'wiki/pages', CHANGELOG], cwd=ROOT, capture_output=True, text=True, encoding='utf-8', check=True).stdout
    return [(*c.split('\n', 1)[0].split(), c.split('\n')[1:]) for c in out.split('\0')[1:]]


def recent(book, log):
    """The last changes, one line for each page and day."""
    by_path, text, seen = {source_of(p): p for p in book.pages.values() if p.kind not in ('special', 'versions')}, {}, set()
    for commit, date, files in log:
        for f in files:
            if f in by_path and (date, f) not in seen and len(seen) < 200:
                seen.add((date, f))
                text.setdefault(date, []).append(f'- （[差异]({REPO}/commit/{commit})｜[历史]({REPO}/commits/{BRANCH}/{f})）[[{by_path[f].title}]]')
    body = '\n\n'.join(f'## {day(d)}\n\n' + '\n'.join(rows) for d, rows in text.items()) or '还没有提交过页面。'
    return markup.Page('special/recent.md', f'---\ntitle: 特殊:最近更改\nalias: 最近更改\nbrief: 最近修改过的页面\n---\n{body}\n')


# ---------- the frame around an article ----------


def source_of(page):
    return CHANGELOG if page.kind == 'versions' else f'wiki/pages/{page.path}'


def sidebar(book, page, site):
    """wiki/site.json: groups of [text, page] or [text, page, picture]."""
    out = ''
    for i, group in enumerate(site['sidebar']):
        rows = ''
        for text, to, *icon in group['links']:
            pic = icon[0] if icon else ''
            inner = (f'<span class="icon i-{pic}" aria-hidden="true"></span>' if pic and ':' not in pic else pictures.icon(*pic.split(':', 1), size=20) if pic else '') + esc(text)
            if to.startswith('do:'):
                rows += f'<li><button type="button" data-do="{to[3:]}">{inner}</button></li>'
                continue
            href = Template(to).substitute(edit=f'{REPO}/edit/{BRANCH}/{source_of(page)}', history=f'{REPO}/commits/{BRANCH}/{source_of(page)}', links=f'links.html#{page.title}', repo=REPO) if '$' in to else address(book, to)
            rows += f'<li{" class=sprite" if ":" in pic else ""}><a href="{esc(href)}">{inner}</a></li>'
        shown = 'false' if group.get('folded') else 'true'
        head = f'<h2><button type="button" aria-controls="side-{i}" aria-expanded="{shown}">{esc(group["title"])}</button></h2>' if 'title' in group else ''
        out += f'<section class="portlet">{head}<div class="portlet-body" id="side-{i}"{" hidden" if group.get("folded") else ""}><ul>{rows}</ul></div></section>'
    return out


def address(book, name):
    page = book.find(name)
    if not page:
        raise Broken(f'wiki/site.json: no page called {name}')
    return f'{page.slug}.html'


def frame(book, page, site, changed):
    source, generated, front = source_of(page), page.kind == 'special', page.slug == 'index'
    issue = f'{REPO}/issues/new?title={esc(page.title)}'
    cats = ''.join(f'<li>{book.link(f"分类:{n}", esc(n))}</li>' for n in page.categories) or ''.join(f'<li>{book.link(n, esc(n[3:]))}</li>' for n in markup.listed(page.meta.get('above', '')))
    return Template((WIKI / 'theme/page.html').read_text(encoding='utf-8')).substitute(
        TITLE='复生Wiki - 《复生》的中文百科' if front else f'{esc(page.title)} - 复生Wiki', HEADING=esc(page.title), DESCRIPTION=esc(markup.lead(page.html) or page.brief), SELF=f'{page.slug}.html',
        KIND='main' if front else 'special' if generated else 'page', FIRST='首页' if front else '特殊页面' if generated else '页面',
        TALK=f'{REPO}/issues?q=is%3Aissue+{esc(page.title)}', ISSUE=issue, EDIT=f'{REPO}/edit/{BRANCH}/{source}', SOURCE=f'{REPO}/blob/{BRANCH}/{source}?plain=1', HISTORY=f'{REPO}/commits/{BRANCH}/{source}',
        SIDEBAR=sidebar(book, page, site), NOTICE=site['notice']['id'], NOTICE_TEXT=site['notice']['html'], ARTICLE=page.html,
        CATEGORIES=f'<div class="catlinks">{book.link("分类")}：<ul>{cats}</ul></div>' if cats else '', DATE='' if generated else day(changed), REPO=REPO, VERSION=VERSION)


VERSION = '.'.join(num(x) for x in jsonc.load(PACK / 'manifest.json').data['header']['version'])


# ---------- the almanac in the game ----------

ICON = 'textures/items/'
EGGS = {'evocation_illager': 'evoker', 'zombie_villager_v2': 'zombie_villager'}  # the file of an egg, where it is not the entity's id
OWN_ICONS = {'moonitar': 'moon_scepter', 'night_watcher': 'night_watcher_bow_standby'}  # they have no egg


def almanac_pages(book, boxes):
    """What the wiki says in the header of a page (almanac: or brief:), with the numbers worth knowing in the middle of a game."""
    textures = {**pack.read_res('textures/item_texture.json')['texture_data'], **pack.read_res('textures/terrain_texture.json')['texture_data']}

    def text(page, more=''):
        writer = begin(book, page)
        return almanac.text(writer.block(page.meta.get('almanac') or page.brief + '。') + more)

    def drops(path):
        return '、'.join(f'{pack.item_name(n, d)}{num(c[0])}{f"–{num(c[1])}" if c[1] > c[0] else ""}（{pct(p)}{"，" + "".join(who) if who else ""}）' for n, d, p, c, who in pack.loot_rows(path))

    def mob(page):
        name, rows = page.id, []
        if (PACK / f'entities/{name}.json').exists():
            e = pack.entity(name)
            rows = [(k, v) for k, v in pack.stats(e).items() if v and k in ('生命值', '减伤', '免疫', '近战伤害', '远程攻击')]
            path = pack.base(e).get('minecraft:loot', {}).get('table')
            if path and (PACK / path).exists():
                rows.append(('掉落', drops(path)))
        egg = name.removesuffix('_raged')
        icon = textures[OWN_ICONS[name]]['textures'] if name in OWN_ICONS else f'{ICON}spawn_eggs/spawn_egg_{EGGS.get(egg, egg)}'
        return node(page.title, text(page, pack.table(['', ''], rows)), icon, name)

    def item(page):
        out = []
        for ident in (f'resurge:{i}' for i in page.ids):
            d = pack.items()[ident]
            body = pack.table(['', ''], [r for r in pack.item_rows(ident) if r[0] != '用途'])
            for r in pack.recipes():
                if r['result'] == ident:
                    grid = '<br>'.join(' | '.join(pack.item_name(i) if i else '空' for i in line) for line in r['grid'])
                    body += f'<h3>{r["kind"]}，得到{num(r["count"])}个</h3><p>{grid}</p>'
            key = d['c'].get('minecraft:icon') or d['c']['minecraft:material_instances']['*']['texture']
            out.append(node(d['name'], text(page, body), textures[key]['textures']))
        return out

    def place(page):
        chests = ''.join(f'<h3>{"木桶" if i else "箱子"}</h3><p>{drops(f"loot_tables/chests/{c}.json")}</p>' for i, c in enumerate(markup.listed(page.meta.get('chests', ''))))
        return node(page.title, text(page, chests), ident=page.id)

    def groups(name, draw):
        """The groups of a navigation box, nested ones side by side."""
        flat = {}
        for k, v in boxes[name]['groups'].items():
            flat.update(v if isinstance(v, dict) else {k: v})
        for k, titles in flat.items():
            found = [draw(p) for p in (book.find(t) for t in titles) if p.kind == name]
            if found:
                yield node(k, '', pages=[x for f in found for x in (f if isinstance(f, list) else [f])])
    rules = [p for p in book.pages.values() if p.kind in ('events', 'mechanics') and 'almanac' in p.meta]
    return [
        node('怪物', '', ICON + 'spawn_eggs/spawn_egg_zombie', pages=[*groups('mobs', mob)]),
        node('物品', '', ICON + 'moon_debris', pages=[*groups('items', item), *groups('blocks', item)]),
        node('地点', '', ICON + 'map_filled', pages=[place(p) for p in book.pages.values() if p.kind == 'structures']),
        node('规则', '', ICON + 'book_writable', pages=[node(p.title, text(p), ident=p.id) for p in rules]),
    ]


def node(title, text, icon=None, ident=None, pages=None):
    return {'title': title, 'text': text, 'icon': icon, 'id': ident, 'pages': pages}


# ---------- everything together ----------


def begin(book, page):
    """From now on links and templates belong to this page."""
    pack.link = partial(book.link, here=page)
    return markup.Writer(page, book, templates.run)


def covered(book):
    """Everything the pack contains is described somewhere: as the page's own thing or under also: in its header."""
    told = {i for p in book.pages.values() for i in (*p.ids, *markup.listed(p.meta.get('also', '')))}
    parts = {'entities': [f.stem for f in (PACK / 'entities').rglob('*.json')], 'items and blocks': [i.split(':')[1] for i in pack.items()], 'structures': [f.stem for f in (PACK / 'structures').rglob('*.mcstructure')]}
    return {kind: missing for kind, names in parts.items() if (missing := sorted(set(names) - told))}


def build(out, wanted):
    site, boxes, log = load('site.json'), load('navboxes.json'), commits()
    book = markup.Book(WIKI / 'pages')
    for page in versions():
        book.add(page)
    articles = [p for p in book.pages.values()]
    for page in (*categories(book), all_pages(book), recent(book, log)):
        book.add(page)
    book.add(markup.Page('special/links.md', '---\ntitle: 特殊:链入页面\n---\n'))  # filled when all links are known
    for page in articles:
        page.body = page.body.replace('$repo', REPO)
    pack.MOBS.update({i: pack.mob_name(i) if len(p.ids) > 1 else p.title for p in articles if p.kind == 'mobs' for i in p.ids})
    pack.PLACES.update({p.id: {'name': p.title, **{k: markup.listed(p.meta.get(k, '')) for k in ('chests', 'goods', 'blocks')}} for p in articles if p.kind == 'structures'})
    (out / 'img').mkdir(parents=True, exist_ok=True)
    pictures.OUT, pack.icon, templates.pictures = out / 'img', pictures.icon, pictures
    templates.BOXES.update(boxes)
    templates.EDIT = f'{REPO}/edit/{BRANCH}'
    changed = {f: date for _, date, files in reversed(log) for f in files}
    today = subprocess.run(['git', 'log', '-1', '--format=%cs'], cwd=ROOT, capture_output=True, text=True, check=True).stdout.strip()

    def write(page):
        page.source = None if page.kind == 'special' else f'{REPO}/{{}}/{BRANCH}/{source_of(page)}'
        page.html, page.toc = '', []
        writer = begin(book, page)
        page.html = writer.block(page.body) if page.slug == 'index' else writer.render()
    unwritten = [p.slug for p in articles if not p.written]
    if not wanted:
        if gaps := covered(book):
            raise Broken(f'nothing in wiki/pages/ describes these: {gaps}')
        if unwritten:
            raise Broken(f'pages without text: {" ".join(unwritten)}')
    if unknown := [s for s in wanted if s not in book.pages]:
        raise Broken(f'no such page: {" ".join(unknown)}')
    order = sorted((book.pages[s] for s in wanted) if wanted else book.pages.values(), key=lambda p: p.slug == 'index')  # the main page counts all pictures
    for page in order:
        if page.slug != 'links':
            templates.COUNTS.update(articles=len(articles), files=len(pictures.sizes), version=VERSION, game='.'.join(VANILLA.lstrip('v').split('.')[:3]))
            write(page)
    if not wanted:
        filled = what_links(book)
        links = book.pages['links']
        links.body, links.headings = filled.body, filled.headings
        write(links)
    book.check()
    for page in order:
        (out / f'{page.slug}.html').write_text(frame(book, page, site, changed.get(source_of(page), today)), encoding='utf-8', newline='\n')
    for f in (WIKI / 'theme').rglob('*'):
        if f.is_file() and f.name != 'page.html':
            to = out / f.relative_to(WIKI / 'theme')
            to.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy(f, to)
    index = [{'t': p.title, 'u': f'{p.slug}.html', 'k': ' '.join([*[n for n in p.names if n != p.title], *p.ids]), 'd': p.brief, 'i': picture_address(p)} for p in articles if p.slug != 'index']
    (out / 'search-index.js').write_text('window.WIKI_INDEX=[\n' + ',\n'.join(json.dumps({k: v for k, v in e.items() if v}, ensure_ascii=False) for e in index) + '\n]\n', encoding='utf-8', newline='\n')
    if not wanted:
        almanac.write(PACK / 'scripts/almanac_pages.js', almanac_pages(book, boxes))
        pictures.remember()
    print(f'{len(order)} pages, {len(pictures.sizes)} pictures -> {out}')


def picture_address(page):
    found = re.search(r'src="([^"]+)"', pictures.page_icon(page))
    return found and found[1]


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    args = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    args.add_argument('--out', type=Path, default=ROOT / 'site')
    args.add_argument('pages', nargs='*')
    args = args.parse_args()
    if not args.pages and args.out == ROOT / 'site':
        shutil.rmtree(args.out, ignore_errors=True)
    try:
        build(args.out, args.pages)
    except Broken as e:
        sys.exit(f'wiki build stopped: {e}')
