"""The templates of the wiki. A page calls one as {{name|argument|key=value}}; the names are those of the Minecraft Wiki.

Numbers always come from the pack (pack.py), so a page never repeats a value that can change. Anything a template
is not told, it looks up from the id in the header of the page it stands on.
"""
import html
import json
import re

import pack
from markup import pieces
from pack import NAMES, Broken, config, entity, num, pct

esc = html.escape
T = {}
LEVELS = ['[[新月]]', '[[蛾眉月]]、[[残月]]', '[[上弦月]]、[[下弦月]]', '[[盈凸月]]、[[亏凸月]]', '[[满月]]', '[[血月]]']
PHASES = ['满月', '亏凸月', '下弦月', '残月', '新月', '蛾眉月', '上弦月', '盈凸月']  # in the order of getMoonPhase
pictures = EDIT = None  # the picture module and the address GitHub edits files at; filled by wiki.py
COUNTS = {}  # articles, files, version, game: for the main page; filled by wiki.py


class Call:
    """One use of a template: its arguments and the page it stands on."""

    def __init__(self, source, writer):
        parts = pieces(source)
        self.name, self.w, self.page, self.book = parts[0].strip(), writer, writer.page, writer.book
        self.args, self.kw = [], {}
        for p in parts[1:]:
            key, eq, val = p.partition('=')
            if eq and re.fullmatch(r'[\w./、，（）： -]+', key.strip()):
                self.kw[key.strip()] = val.strip()
            else:
                self.args.append(p.strip())

    def arg(self, i, default=''):
        return self.args[i] if i < len(self.args) and self.args[i] else default

    def text(self, source):
        return self.w.inline(source) if source else ''

    def mob(self):
        return self.arg(0, self.page.id)

    def item(self):
        ident = self.arg(0, self.page.id)
        return ident if ':' in ident else f'resurge:{ident}'


def template(*names):
    def add(fn):
        for n in names:
            T[n.lower()] = fn
        return fn
    return add


def run(source, writer):
    """What the page writer calls for every {{...}}."""
    c = Call(source, writer)
    fn = T.get(c.name.lower())
    try:
        return fn(c) if fn else number(source.strip(), writer.page.id)
    except Broken as e:
        raise Broken(f'{writer.page.path}: {{{{{source.strip()[:60]}}}}}: {e}') from None


# ---------- numbers ----------


def number(ref, mob):
    """{{config:dig/reach}}, {{zombie_raged:components/minecraft:health/value}}, and the same after one of these words."""
    head, _, rest = ref.partition(' ')
    value = lambda r: pack.value(r, mob)
    if head == 'pct':
        if rest.startswith('loot '):
            name, _, path = rest[5:].partition(':')
            return pct(pack.walk(pack.read(f'loot_tables/{name}.json'), path, rest))
        return pct(value(rest))
    if head == 'pct_rest':
        return pct(1 - value(rest))
    if head == 'ticks':  # game ticks as seconds
        return num(value(rest) / 20)
    if head == 'vanilla':
        name, _, path = rest.partition(':')
        return num(pack.walk(pack.original(name), path, rest))
    if head == 'effects':
        if rest.startswith('controller '):
            name, _, path = rest.split(' ', 1)[1].partition(':')
            return pack.effects(pack.walk(pack.controller(name), path, rest))
        found = value(rest)
        return '、'.join(pack.effect(e, a, t) for e, t, a in found) if isinstance(found[0], list) else pack.effects(found)
    if head == 'weight':
        path, i = rest.rsplit(' ', 1)
        w = [x['weight'] for x in value(path)]
        return pct(w[int(i)] / sum(w))
    if head == 'steps':
        return '，'.join(f'{pack.block_name(a)}变为{pack.block_name(b)}' for a, b in value(rest).items())
    if ':' not in ref:
        raise Broken('no template of this name')
    return num(value(ref))


@template('convert')
def convert(c):
    """{{convert|config:grave/warn_ticks}}: ticks with the seconds behind them."""
    t = float(amount(c, c.args[0]))
    return f'{num(t)}游戏刻（{duration(t / 20)}）'


def duration(seconds):
    if seconds < 60:
        return f'{num(round(seconds, 2))}秒'
    minutes, rest = divmod(round(seconds), 60)
    return f'{minutes}分{rest}秒' if rest else f'{minutes}分'


@template('time')
def time(c):
    """{{time|config:moon/dusk}} or {{time|13000}}: a time of the day, 第13000刻（19:00）."""
    t = float(c.args[0] if re.fullmatch(r'\d+', c.args[0]) else pack.value(c.args[0], c.page.id))
    return f'第{t:.0f}刻（{pack.clock(t)}）'


# ---------- small pieces inside a sentence ----------


def ui(name, alt=''):
    return pictures.icon('ui', name, alt)


def hearts(points):
    """1 to 10 points as hearts, more as a number of hearts."""
    points = float(points)
    if points > 10:
        return f'{ui("heart")} × {num(points / 2)}'
    return ui('heart') * int(points // 2) + (ui('heart_half') if points % 2 else '')


def amount(c, ref):
    """A number as it stands, or the value a reference leads to."""
    return float(ref) if re.fullmatch(r'[\d.]+', ref) else pack.value(ref, c.page.id)


@template('hp')
def hp(c):
    """{{hp|7}}, {{hp|config:latch/health}}, and two of them for a range."""
    points = [amount(c, a) for a in c.args]
    shown = hearts(points[0]) if len(points) == 1 else f'{ui("heart")} × {"–".join(num(p / 2) for p in points)}'
    return f'<span class="stat">{"–".join(map(num, points))}（{shown}）</span>'


def by_difficulty(damage):
    """Melee damage on easy, normal and hard."""
    return [('简单', min(damage, damage / 2 + 1)), ('普通', damage), ('困难', damage * 1.5)]


@template('AutoDmg')
def auto_damage(c):
    v = amount(c, c.args[0])
    return '<br>'.join(f'{d}：<span class="stat">{num(x)}（{hearts(x)}）</span>' for d, x in by_difficulty(v))


@template('armor')
def armor(c):
    return f'<span class="stat">{c.args[0]}（{ui("armor_full")} × {num(float(c.args[0]) / 2)}）</span>'


@template('hunger')
def hunger(c):
    return f'<span class="stat">{c.args[0]}（{ui("hunger_full")} × {num(float(c.args[0]) / 2)}）</span>'


@template('xp')
def xp(c):
    return f'<span class="nowrap">{pictures.tag("img/ui/orb.png", 11, 11)}{"–".join(c.args)}</span>'


@template('frac')
def fraction(c):
    return frac(*c.args)


def frac(a, b):
    return f'<sup>{a}</sup>⁄<sub>{b}</sub>'


@template('cmd', 'cd', 'code')
def code(c):
    return f'<code>{esc("|".join(c.args) if c.args else c.page.id)}</code>'


@template('key')
def key(c):
    return f'<kbd>{esc(c.args[0])}</kbd>'


@template('slink')
def slink(c):
    page, section = c.arg(0), c.arg(1)
    return f'<span class="nowrap">见{c.text(f"[[{page}#{section}|§ {section}]]")}</span>'


@template('gamerule')
def gamerule(c):
    return f'<code>{esc(c.args[0])}</code>'


@template('range')
def dash(c):
    """2 to 4, with the short dash. Numbers or references."""
    return '–'.join(num(amount(c, a)) if ':' in a else a for a in c.args)


@template('minecraftfont')
def quoted(c):
    return f'<span class="game">{esc(c.args[0])}</span>'


def sprite(kind, ident, inner):
    """A picture the size of a letter with its name."""
    return f'<span class="sprite">{pictures.icon(kind, ident)}{inner}</span>'


def sprite_link(kind):
    def fn(c):
        name = c.args[0]
        if kind == 'effect' and c.arg(1).isdigit():  # the level
            c.args[1] = name + pack.ROMAN[int(c.args[1])]
        page = c.book.find(name)
        own = page and page.kind in KINDS[kind]
        ident = c.kw.get('id') or (page.id if own and kind == 'mob' else f'resurge:{page.id}' if own else pack.ids(KINDS[kind][-1]).get(name))
        if ident is None:
            raise Broken(f'no id for {name}')
        return sprite(kind, ident, c.text(f'[[{name}|{c.arg(1)}]]' if c.arg(1) else f'[[{name}]]'))
    return fn


KINDS = {'item': ('items', 'blocks', 'items'), 'block': ('blocks', 'blocks'), 'mob': ('mobs', 'mobs'), 'effect': ('effects', 'effects'), 'biome': ('biomes', 'biomes')}
for names, kind_ in ((('ItemLink', 'InvLink'), 'item'), (('BlockLink',), 'block'), (('EntityLink',), 'mob'), (('EffectLink',), 'effect'), (('BiomeLink',), 'biome')):
    template(*names)(sprite_link(kind_))


@template('EnvLink', 'MoonLink')
def moon_link(c):
    """A moon phase or event with its picture."""
    name = c.args[0]
    return sprite('moon', name, c.text(f'[[{name}|{c.arg(1)}]]' if c.arg(1) else f'[[{name}]]'))


@template('tc')
def choice(c):
    kinds = {'yes': ('yes', '是'), 'no': ('no', '否'), 'partial': ('some', '部分'), 'some': ('mid', '有时'), 'none': ('none', '无')}
    cls, word = kinds[c.args[0].lower()]
    return f'<span class="tc {cls}">{c.text(c.arg(1, word))}</span>'


# ---------- notes around the text ----------


def hatnote(inner, branch=False):
    """A line above the text. The ones about pages with a similar name carry a small fork."""
    return f'<div class="hatnote" role="note">{FORK if branch else ""}{inner}</div>'


FORK = '<span class="icon i-branch" aria-hidden="true"></span>'


def and_list(c, names):
    links = [c.text(f'[[{n}]]' if '[[' not in n else n) for n in names]
    return '、'.join(links[:-1]) + ('和' if len(links) > 1 else '') + links[-1]


@template('main')
def main_page(c):
    return hatnote(f'主条目：{and_list(c, c.args)}')


@template('see also')
def see_also(c):
    return hatnote(f'参见：{and_list(c, c.args)}')


def target(c, name):
    return f'“<b>{c.text(name if "[[" in name else f"[[{name}]]")}</b>”'


@template('about')
def about(c):
    return hatnote(f'本条目介绍的是{c.text(c.args[0])}。' + ''.join(f'关于{c.text(c.args[i])}，请见{target(c, c.args[i + 1])}。' for i in range(1, len(c.args) - 1, 2)), True)


@template('for')
def for_other(c):
    return hatnote(''.join(f'关于{c.text(c.args[i])}，请见{target(c, c.args[i + 1])}。' for i in range(0, len(c.args) - 1, 2)), True)


@template('redirect')
def redirect(c):
    return hatnote(f'“<b>{esc(c.args[0])}</b>”重定向至此。关于{c.text(c.args[1])}，请见{target(c, c.args[2])}。', True)


@template('distinguish')
def distinguish(c):
    return hatnote(f'<b>提示</b>：本条目的主题不是{"、".join(f"<b>{c.text(f"[[{n}]]")}</b>" for n in c.args)}。', True)


@template('vanilla page')
def vanilla_page(c):
    """The hatnote of a mob the pack changes: where to read about the vanilla one."""
    name = c.arg(0, c.page.title)
    return hatnote(f'本条目介绍的是附加包《复生》中的{esc(c.page.title)}。关于原版的{esc(name)}，请见“<b>{c.book.outside(name)}</b>”。', True)


@template('relevant tutorial')
def tutorial(c):
    return f'<div class="msgbox magenta pointer" role="note">{pictures.icon("item", "minecraft:book", size=32)}<div><b>Wiki上有与该主题相关的教程！</b><br>见{and_list(c, c.args)}。</div></div>'


@template('quote')
def quote_box(c):
    """{{quote|text|who|where}}"""
    who = f'<figcaption>{c.text(c.arg(1))}{f"，{c.text(c.arg(2))}" if c.arg(2) else ""}</figcaption>' if c.arg(1) else ''
    return f'<figure class="quote"><blockquote><p>{c.text(c.args[0])}</p></blockquote>{who}</figure>'


@template('msgbox')
def message(c):
    """{{msgbox|title|text|icon=item id|type=yellow}}; mini=1 for the small one inside a section."""
    size = 16 if 'mini' in c.kw else 32
    picture = pictures.icon('item', c.kw['icon'], size=size) if 'icon' in c.kw else ''
    text = f'<br>{c.text(c.arg(1))}' if c.arg(1) else ''
    return f'<div class="{" ".join(["msgbox", *c.kw.get("type", "").split(), *(["mini"] if "mini" in c.kw else [])])}" role="note">{picture}<div><b>{c.text(c.args[0])}</b>{text}</div></div>'


@template('only')
def only(c):
    """{{only|0.4.0}}: the text before it is true since that version of the add-on."""
    return f'<sup class="nowrap">[<i>自{c.text(f"[[{c.args[0]}|{c.args[0]}]]")}起</i>]</sup>'


@template('thumb', 'file')
def thumb(c):
    """{{thumb|picture|caption|width=250|side=left}}"""
    return f'<figure class="figure{" left" if c.kw.get("side") == "left" else ""}">{pictures.picture(c.args[0], int(c.kw.get("width", 250)), c.arg(1))}<figcaption>{c.text(c.arg(1))}</figcaption></figure>'


@template('picture')
def bare_picture(c):
    """{{picture|wave:满月|width=208|alt=...}}: only the picture, for tables."""
    return pictures.picture(c.args[0], int(c.kw.get('width', 300)), c.kw.get('alt', ''))


@template('gallery')
def gallery(c):
    """{{gallery|picture=caption|picture=caption|height=120}}"""
    height, out = int(c.kw.pop('height', 120)), []
    for item in [*c.args, *(f'{k}={v}' for k, v in c.kw.items())]:
        ref, _, caption = item.partition('=')
        out.append(f'<li><div class="thumb-box">{pictures.picture(ref.strip(), height, caption, height)}</div><div class="caption">{c.text(caption)}</div></li>')
    return f'<ul class="gallery">{"".join(out)}</ul>'


@template('wikitable')
def wikitable(c):
    """{{wikitable|sortable center|caption=...}} on the line above a Markdown table."""
    return f'<!--table {c.arg(0)}|{c.text(c.kw.get("caption", ""))}-->'


@template('columns-list')
def columns(c):
    """{{columns-list|a|b|c}}"""
    return listing([c.text(a) for a in c.args])


def listing(cells):
    return f'<ul class="columns">{"".join(f"<li>{x}</li>" for x in cells)}</ul>'


def references(kept, writer, mark):
    out = []
    for i, (text, times, _) in enumerate(kept, 1):
        if times == 1:
            back = f'<a class="back" href="#{mark}-{i}-1" aria-label="跳转到正文">↑</a>'
        else:
            back = '<span class="back">↑ ' + ' '.join(f'<a href="#{mark}-{i}-{n + 1}" aria-label="跳转到第{n + 1}处正文"><sup>{chr(97 + n)}</sup></a>' for n in range(times)) + '</span>'
        out.append(f'<li class="ref-note" id="{mark}-{i}">{back} {writer.inline(text)}</li>')
    return ''.join(out)


@template('notelist')
def notelist(c):
    c.w.listed.add('注')
    return f'<ol class="refs">{references(c.w.notes["注"], c.w, "note")}</ol>'


@template('reflist')
def reflist(c):
    c.w.listed.add('')
    return f'<ol class="refs{" cols" if len(c.w.notes[""]) > 9 else ""}">{references(c.w.notes[""], c.w, "ref")}</ol>'


# ---------- tables ----------


def cell(tag, x):
    text, attrs = x if isinstance(x, tuple) else (x, '')
    return f'<{tag}{" " + attrs if attrs else ""}>{text}</{tag}>'


def table(head, rows, cls='', caption='', top=()):
    """head: the header cells; a row is a list of cells, a cell a string or (string, attributes). top: header rows above it."""
    heads = ''.join(f'<tr>{"".join(cell("th", x) for x in r)}</tr>' for r in [*top, *([head] if head else [])])
    side = cls.split() and 'side' in cls.split()
    body = ''.join('<tr>' + ''.join(cell('th' if side and i == 0 else 'td', x) for i, x in enumerate(r)) + '</tr>' for r in rows)
    title = f'<caption>{caption}</caption>' if caption else ''
    return f'<div class="table-wrap"><table class="wikitable {cls}">{title}{f"<thead>{heads}</thead>" if heads else ""}<tbody>{body}</tbody></table></div>'


def item_cell(ident, data=None):
    return pack.item_link(ident, data)


def percent(p):
    """A chance that was worked out, with two decimals."""
    return '100%' if p > 0.99995 else f'{round(p * 100 + 1e-9, 2):.2f}%' if p >= 0.0001 else f'{p * 100:.3f}%'


def average(n):
    return f'{n:.2f}' if n >= .01 else f'{n:.4f}'.rstrip('0')


def between(a, b):
    return num(a) if a == b else f'{num(a)}–{num(b)}'


def loot_of(name):
    """The loot tables of a mob: [(state, path)]."""
    e = entity(name)
    groups = [(''.join(pack.label(g)), c['minecraft:loot']['table']) for g, c in e.get('component_groups', {}).items() if 'minecraft:loot' in c]
    base = e['components'].get('minecraft:loot', {}).get('table')
    found = ([('', base)] if base else []) + groups
    out, seen = [], set()
    for state, path in found:
        if path not in seen:
            seen.add(path)
            out.append((state, path))
    return out


@template('DropTable')
def drop_table(c):
    """What a mob drops, for every level of looting. {{DropTable}} or {{DropTable|loot_tables/entities/x.json}}"""
    paths = [c.arg(0)] if '/' in c.arg(0) else [p for _, p in loot_of(c.mob())]
    path = paths[int(c.kw.get('table', 0))]
    rows, notes = [], []
    for ident, data, when, levels in pack.drops(path):
        marks = ''
        for w in when:
            if w not in notes:
                notes.append(w)
            marks += f'<sup>[{chr(65 + notes.index(w))}]</sup>'
        rows.append([item_cell(ident, data) + marks, *(x for low, high, p, mean in levels for x in (between(low, high), percent(p), average(mean)))])
    if not rows:
        return '<p>无。</p>'
    top = [[('物品', 'rowspan="3"'), ('数量范围 / 掉落概率 / 平均数量', 'colspan="12"')], [(x, 'colspan="3"') for x in ('无抢夺', '抢夺I', '抢夺II', '抢夺III')]]
    foot = ''.join(f'<li>{c.text(n)}</li>' for n in notes)
    return f'<div class="loot">{table(["范围", "概率", "平均"] * 4, rows, top=top)}' + (f'<ol class="refs alpha">{foot}</ol>' if foot else '') + '</div>'


def droppers(ident):
    """[(mob, when, levels)] of every mob with a page that drops an item."""
    out = []
    for name in pack.MOBS:
        for _, path in loot_of(name):
            out += [(name, when, levels) for i, _, when, levels in pack.drops(path) if i == ident and (pack.PACK / path).exists()]
    return out


@template('Drop sources')
def drop_sources(c):
    ident = c.item()
    rows = [[pack.mob_link(name), *(x for low, high, p, mean in levels[:1] + levels[3:] for x in (between(low, high), percent(p), average(mean))), c.text(''.join(when))] for name, when, levels in droppers(ident)]
    if not rows:
        raise Broken(f'no mob drops {ident}')
    top = [[('生物', 'rowspan="2"'), ('无抢夺', 'colspan="3"'), ('抢夺III', 'colspan="3"'), ('条件', 'rowspan="2"')]]
    return table(['数量范围', '掉落概率', '平均数量'] * 2, rows, 'center', top=top)


def explain(word, meaning):
    return f'<span class="explain" title="{meaning}">{word}</span>'


CHEST_HEAD = [
    explain('概率', '该物品在一个箱子中出现的概率。'), explain('物品数', '搜索足够多的箱子时，每个箱子中平均出现的数量。'),
    explain('箱子数', '为了得到该物品，平均需要搜索的箱子数量。'),
]


def chest_cells(p, mean):
    return [percent(p), average(mean), f'{1 / p:.1f}'] if mean else [percent(p), '', '']


@template('LootChest')
def loot_chest(c):
    """{{LootChest|chests/watchtower|title}}: what one container holds, all pools in one table, the likeliest first."""
    pools = pack.chest(f'loot_tables/{c.args[0]}.json')
    n, body = len(pools), []
    for k, (times, weight, chance, items) in enumerate(pools):
        blank = lambda x: [*[''] * k, x, *[''] * (n - 1 - k)]
        for ident, data, stack, w, p, mean in items:
            name = item_cell(ident, data) if ident else explain('无', '抽取到的结果可以是没有物品。')
            body.append((-p, [name, *blank(between(*stack) if stack else ''), *blank(frac(num(w), num(weight))), *chest_cells(p, mean)]))
    size = lambda times: between(min(times), max(times)) + '×'
    title = f'{pictures.icon("item", "minecraft:barrel" if "supply" in c.args[0] else "minecraft:chest")} {c.text(c.arg(1, c.page.title))}'
    top = [[(title, f'colspan="{2 * n + 4}"')], [('物品', 'rowspan="2"'), (explain('堆叠数', '一次抽取得到的数量。'), f'colspan="{n}"'), (explain('权重', '该物品相对于同一随机池中其他物品的权重。'), f'colspan="{n}"'),
                                                                    *((x, 'rowspan="2"') for x in CHEST_HEAD)]]
    sizes = [explain(size(times), f'从本随机池中抽取{between(min(times), max(times))}次' + (f'，本随机池有{percent(chance)}的概率生效。' if chance < 1 else '。')) for times, _, chance, _ in pools]
    return table(sizes * 2, [r for _, r in sorted(body, key=lambda x: x[0])], 'center', top=top)


@template('Book table')
def book_table(c):
    """{{Book table|night_ledger=[[遭遇]]|sand=[[尸壳]]}}: title, author and pages of loot_tables/books/*.json and what each is about."""
    rows = []
    for name, about in c.kw.items():
        told = next(f for f in pack.loot(f'loot_tables/books/{name}.json')['pools'][0]['entries'][0]['functions'] if f['function'] == 'set_book_contents')
        rows.append([f'《{esc(told["title"])}》', esc(told['author']), '<br>'.join(esc(x) for x in told['pages']), c.text(about)])
    return table(['书名', '作者', '内容', '相关条目'], rows)


@template('LootChestItem')
def loot_item(c):
    """Which containers hold an item."""
    ident, rows = c.item(), []
    for it in pack.PLACES.values():
        for path in [*(f'chests/{x}' for x in it['chests']), *it.get('goods', [])]:
            for times, _, _, items in pack.chest(f'loot_tables/{path}.json'):
                rows += [[c.text(f'[[{it["name"]}]]') + ('' if path.startswith('chests/') else '（陪葬品）'), between(*stack), *chest_cells(p, mean)] for i, _, stack, _, p, mean in items if i == ident]
    if not rows:
        raise Broken(f'no container holds {ident}')
    return table(['来源', '堆叠数', *CHEST_HEAD], rows, 'center')


def slot(ident, count=1, big=False):
    return pictures.slot(ident, count, big) if ident else '<span class="slot"></span>'


FUEL = ('minecraft:coal', 'minecraft:charcoal')


def recipe_box(r):
    """The screen of a crafting table or a furnace with a recipe in it."""
    out = f'<span class="mcui-arrow"></span><span class="mcui-out">{slot(r["result"], r["count"], True)}</span>'
    label = f'role="group" aria-label="{r["kind"]}：{esc(pack.item_name(r["result"]))}"'
    if r['kind'] == '烧炼':
        return f'<span class="mcui furnace" {label}><span class="mcui-in">{slot(r["grid"][0][0])}<span class="mcui-fire"></span>{pictures.slot(FUEL)}</span>{out}</span>'
    rows = [[*line, *[None] * (3 - len(line))] for line in r['grid']]
    rows += [[None] * 3] * (3 - len(rows))
    return f'<span class="mcui" {label}><span class="mcui-grid">{"".join(slot(i) for line in rows for i in line)}</span>{out}</span>'


def recipe_rows(found, name=False):
    rows = []
    for r in found:
        uses = [i for line in r['grid'] for i in line if i]
        parts = ' +<br>'.join([*(item_cell(i) for i in dict.fromkeys(uses)), *(['任意燃料'] if r['kind'] == '烧炼' else [])])
        rows.append(([item_cell(r['result'])] if name else []) + [parts, recipe_box(r)])
    return rows


@template('Crafting')
def crafting(c):
    ident = c.item()
    found = [r for r in pack.recipes() if r['result'] == ident and r['kind'] == '合成']
    if not found:
        raise Broken(f'no crafting recipe for {ident}')
    return table(['材料', '合成配方'], recipe_rows(found))


@template('Smelting')
def smelting(c):
    ident = c.item()
    found = [r for r in pack.recipes() if (r['result'] == ident or ident in r['uses']) and r['kind'] == '烧炼']
    if not found:
        raise Broken(f'no furnace recipe with {ident}')
    return table(['名称', '材料', '烧炼配方'], recipe_rows(found, True))


@template('Crafting usage')
def crafting_usage(c):
    ident = c.item()
    found = [r for r in pack.recipes() if ident in r['uses'] and r['kind'] == '合成']
    if not found:
        raise Broken(f'{ident} is in no crafting recipe')
    return table(['名称', '材料', '合成配方'], recipe_rows(found, True))


@template('All recipes')
def all_recipes(c):
    return table(['名称', '材料', '合成配方'], recipe_rows([r for r in pack.recipes() if r['kind'] == c.arg(0, '合成')], True))


@template('Moon table')
def moon_table(c):
    """{{Moon table|label=reference|label=pct reference|blood=no}}: a row for every value that follows the moon. blood=no where a blood moon cannot be."""
    if c.args:
        raise Broken(f'{c.args[0]}: a row of the moon table is <label without links>=<reference>')
    last = 5 if c.kw.pop('blood', '') == 'no' else 6
    rows = [[c.text(label), *pack.moon_row(ref, c.page.id)[:last]] for label, ref in c.kw.items()]
    head = [f'{pictures.icon("moon", "血月" if i == 5 else PHASES[(4 + i) % 8], size=24)}<br>{c.text(name)}' for i, name in enumerate(LEVELS[:last])]
    return table(['', *head], rows, 'moons side center')


@template('Phase table')
def phase_table(c):
    """The eight phases, their brightness and the chance of an event."""
    m = config()['moon']
    level = lambda i: abs(4 - i)
    head = ['', *(f'{pictures.icon("moon", p, size=24)}<br>{c.text(f"[[{p}]]")}' for p in PHASES)]
    return table(head, [['月亮亮度', *(num(level(i) / 4) for i in range(8))], ['月亮等级', *(str(level(i)) for i in range(8))], ['月亮活动的基础概率', *(pct(m['chance'][level(i)]) for i in range(8))]], 'side center')


@template('Raid times')
def raid_times(c):
    """When a moon event sends its raids."""
    e = config()['moon']['events'][c.args[0]]
    rows = []
    for i in range(int(e['count'])):
        a = e['from'] + e['every'] * i
        b = a + e['jitter']
        rows.append([str(i + 1), between(a, b), f'{pack.clock(a)}–{pack.clock(b)}', c.text(e_lead(e)) if i == e['count'] - 1 else '无'])
    return table(['次序', 'Minecraft刻', 'Minecraft时间', '头领'], rows, 'center')


def e_lead(e):
    names = [config()['captains'][k][0]['name'] for k in e['leaders']]
    return '下列之一：' + '、'.join(f'[[{n}]]' for n in names)


@template('Cast table')
def cast_table(c):
    """Who comes: {{Cast table|blood}} for a moon event, {{Cast table|horde}} for an encounter."""
    k = c.args[0]
    e = config()['moon']['events'].get(k) or {'cast': config()['encounters']['kinds'][k]['mobs']}
    odds = picked(e['cast'], int(e.get('mix', 1)))
    return table(['生物', '权重', '选中概率'], [[pack.mob_link(t), num(w), percent(odds[t])] for t, w in e['cast']])


def picked(cast, n):
    """Chance of everyone to be among the n kinds that are drawn one after the other: {id: chance}."""
    whole = sum(w for _, w in cast)
    out = {t: w / whole for t, w in cast}
    if n > 1:
        for t, w in cast:
            for k, p in picked([x for x in cast if x[0] != t], n - 1).items():
                out[k] += w / whole * p
    return out


@template('Gift table')
def gift_table(c):
    """What every kind of monster gets during a moon event: {{Gift table|blood}}, {{Gift table|blood|eclipse}} side by side."""
    events = [config()['moon']['events'][k] for k in c.args or ['blood']]
    cell = lambda gifts: '、'.join(f'{pictures.icon("effect", e)}{pack.effect(e, a)}' for e, a in gifts) or '无'
    rows = []
    for family in events[0]['gifts']:
        name = '其他怪物' if family == 'other' else NAMES['families'][family]
        rows.append([c.text(name if family == 'other' else f'[[{name}]]' if c.book.find(name) else name), *(cell(e['gifts'].get(family, e['gifts']['other'])) for e in events)])
    return table(['怪物', *([c.text(f'[[{e["name"]}]]') for e in events] if len(events) > 1 else ['状态效果'])], rows)


@template('Encounter table')
def encounter_table(c):
    kinds = config()['encounters']['kinds']
    where = {'village': '附近有[[mcw:村庄|村庄]]', 'land': '地表', 'sea': '海上', 'deep': '地下深处'}
    rows = []
    for k in kinds.values():
        place = where[k['place']] + ('，' + '、'.join(BIOME_TAGS[b] for b in k['biomes']) if 'biomes' in k else '')
        time = '全天' if k['time'] == [0, 24000] else f'{pack.clock(k["time"][0])}–{pack.clock(k["time"][1])}'
        lead = '、'.join(f'{num(x["count"])}只[[{x["name"]}]]' for x in config()['captains'][k['captain']]) if 'captain' in k else '无'
        rows.append([c.text(f'[[#{k["name"]}|{k["name"]}]]'), c.text(place), time, '、'.join(pack.mob_link(t) for t, _ in k['mobs']), c.text(lead)])
    return table(['名称', '地点', '时间', '来袭生物', '头领'], rows)


BIOME_TAGS = {'plains': '平原', 'savanna': '热带草原', 'desert': '沙漠', 'frozen': '积雪的生物群系', 'mesa': '恶地', 'forest': '森林', 'jungle': '丛林', 'taiga': '针叶林', 'swamp': '沼泽', 'mangrove_swamp': '红树林沼泽'}


@template('Dig table')
def dig_table(c):
    """{{Dig table|dirt|stone}}: how long zombies need for some blocks."""
    of = {n: h for h, group in pack.hardness().items() for n in group}
    for n in c.args:
        if n not in of:
            raise Broken(f'no block {n} in hardness.js')
    return table(['方块', '硬度', '普通形态', '狂暴形态', '狂暴形态猎杀中'], [[block_cell(n), num(of[n]), *pack.dig_cells(of[n])] for n in c.args])


@template('Hardness table')
def hardness_table(c):
    """Every block by hardness."""
    rows = []
    for h, names in sorted(pack.hardness().items(), key=lambda x: (x[0] < 0, x[0])):
        ids = ''.join(f'<code>{n}</code>' for n in names)
        rows.append([num(h) if h >= 0 else '不可破坏', *pack.dig_cells(h), f'<details{" open" if len(names) < 13 else ""}><summary>{len(names)}种</summary><div class="ids">{ids}</div></details>'])
    return '<p><input id="block-search" type="search" placeholder="输入方块ID，例如cobblestone" aria-label="筛选方块" autocomplete="off"></p>' + table(['硬度', '普通形态', '狂暴形态', '狂暴形态猎杀中', '方块'], rows, 'blocks')


@template('Grave table')
def grave_table(c):
    return pack.graves()


@template('Equipment table')
def equipment_table(c):
    return pack.equipment(c.mob()) or '<p>无。</p>'


@template('Comparison')
def comparison(c):
    """The numbers of the vanilla mobs that the pack changes, in the order of the navigation box."""
    names = lambda x: [n for v in (x.values() if isinstance(x, dict) else x) for n in (names(v) if not isinstance(v, str) else [v])]
    ids = {title: name for name, title in pack.MOBS.items()}
    return pack.comparison([ids[t] for t in names(BOXES['mobs']['groups']) if t in ids])


@template('Spawn table')
def spawn_table(c):
    out = pack.spawning(c.mob())
    if not out:
        raise Broken(f'the pack has no spawn rule for {c.mob()}')
    return out


@template('Target table')
def target_table(c):
    return table(['生物', '目标'], [[pack.mob_link(k), pack.targets(entity(k))] for k in c.args])


@template('Family list')
def family_list(c):
    has = [k for k in pack.MOBS if c.args[0] in (pack.base(entity(k)).get('minecraft:type_family') or {'family': []})['family']]
    return listing([pack.mob_link(k) for k in has])


@template('Captain table')
def captain_table(c):
    rows = []
    for key, team in config()['captains'].items():
        rows.append([c.text('、'.join(f'[[{x["name"]}]]' for x in team)), '、'.join(f'{num(x["count"])}只' for x in team), c.text('、'.join(captain_places(key)))])
    return table(['头领', '数量', '出现于'], rows)


def captain_places(key):
    """Which events and encounters may bring a captain. A raid that comes out of the water has a captain of its own."""
    sea = key == config()['raid']['sea_captain']
    raids = [*config()['moon']['events'].values(), {'name': '守灵', **config()['vigil']}]
    out = [f'[[{e["name"]}]]' + '（从水中来袭时）' * sea for e in raids if e.get('leaders') and (sea or key in e['leaders'])]
    out += [f'[[遭遇#{k["name"]}|{k["name"]}]]' for k in config()['encounters']['kinds'].values() if k.get('captain') == key]
    return out


def block_cell(ident):
    return sprite('block', ident, pack.link(pack.block_name(ident)))


@template('Structure blocks')
def structure_blocks(c):
    """Which blocks a structure is made of."""
    rows = sorted(pictures.blocks_of(c.arg(0, c.page.id)).items(), key=lambda x: (-x[1], x[0]))
    return table(['方块', '数量'], [[block_cell(n), str(k)] for n, k in rows], 'sortable')


@template('Layers')
def layers(c):
    """Every floor of a structure as a plan."""
    return pictures.layers(c.arg(0, c.page.id))


@template('ID table')
def id_table(c):
    """Names and ids. {{ID table}} for the page itself, {{ID table|a|b}} for several things, structures=1 for a structure."""
    ids = c.args or c.page.ids
    rows, keys = [], pack.lang()
    for i in ids:
        mob = c.page.kind == 'mobs' or 'mobs' in c.kw
        ident = i if ':' in i else pack.entity(i)['description']['identifier'] if mob else f'resurge:{i}'
        short = ident.split(':')[-1]
        if mob:
            key = next((k for k in (f'entity.{ident}.name', f'entity.{short}.name') if k in keys), '')
            rows.append([pack.mob_link(short), f'<code>{ident}</code>', f'<code>{key}</code>' if key else '无'])
        elif c.page.kind == 'structures':
            rows.append([c.text(f'[[{c.page.title}]]'), f'<code>{ident}</code>'])
        else:
            rows.append([item_cell(ident), f'<code>{ident}</code>'])
    return table(['名称', '命名空间ID', '本地化键名'][:len(rows[0])], rows)


@template('Block states table')
def block_states(c):
    """{{Block states table|state=description}}"""
    d = json.loads(json.dumps(pack.read(f'blocks/{c.page.id}.json')['minecraft:block']['description'].get('states', {})))
    rows = []
    for key, note in c.kw.items():
        values = next(v for k, v in d.items() if k.split(':')[1] == key)
        name = next(k for k in d if k.split(':')[1] == key)
        rows.append([f'<code>{name}</code>', f'<code>{json.dumps(values[0])}</code>', '<br>'.join(f'<code>{json.dumps(v)}</code>' for v in values), c.text(note)])
    return table(['方块属性', '默认值', '接受值', '描述'], rows)


@template('Sound table')
def sound_table(c):
    """{{Sound table|受伤=mob.zombie_raged.hurt|玩家/使用月之权杖=beacon.power 1 0.8}}

    Volume and pitch stand after the id when a script plays the sound, and are looked up when it is one of the mob's own.
    """
    rows, mine = [], pack.own_sounds(c.page.id)
    for what, spec in c.kw.items():
        kind, _, text = what.rpartition('/')
        ident, *given = spec.split()
        volume, pitch = given if len(given) == 2 else [num(x) for x in mine.get(ident, (1, 1))]
        plays = ''.join(f'<button type="button" class="sound" data-src="{src}" aria-label="播放：{esc(text)}"><span class="icon i-sound"></span></button>' for src in pictures.sounds(ident))
        rows.append([plays, kind or '敌对生物', c.text(text), f'<code>{esc(ident)}</code>', volume, pitch])
    heard = any(r[0] for r in rows)
    return table(['音效', '分类', '描述', '命名空间ID', '音量', '音高'][not heard:], [r[not heard:] for r in rows])


@template('HistoryTable')
def history(c):
    """{{HistoryTable|0.3.0=added.|0.4.0=changed.;;removed.}}, the newest last like on the Minecraft Wiki."""
    rows, era = [], ''
    for version, text in c.kw.items():
        if version.rpartition('.')[0] != era:
            era = version.rpartition('.')[0]
            rows.append(f'<tr><th class="era" colspan="2" scope="colgroup">复生{era}</th></tr>')
        changes = [c.text(t) for t in text.split(';;') if t.strip()]
        rows += [f'<tr>{cell("th", (c.text(f"[[{version}|{version}]]"), f"""scope="row" rowspan="{len(changes)}" """.strip())) if i == 0 else ""}<td>{t}</td></tr>' for i, t in enumerate(changes)]
    return f'<div class="table-wrap"><table class="wikitable history">{"".join(rows)}</table></div>'


# ---------- infoboxes ----------


def infobox(title, picture, rows, inventory=''):
    body = ''.join(f'<tr><th scope="row">{k}</th><td>{v}</td></tr>' for k, v in rows if v)
    if picture or inventory:
        picture = f'<div class="infobox-image">{picture}{f"""<div class="infobox-inv">{inventory}</div>""" if inventory else ""}</div>'
    return f'<aside class="infobox" aria-label="{esc(title)}"><div class="infobox-title">{esc(title)}</div>{picture}<table class="infobox-rows">{body}</table></aside>'


def tabs(c, sheets, label='图片'):
    """[(name, html)] as tabs; a single one needs none."""
    if len(sheets) == 1:
        return sheets[0][1]
    c.w.tabs += 1
    n, heads, panels = c.w.tabs, '', ''
    for i, (name, inner) in enumerate(sheets):
        on = i == 0
        heads += f'<button type="button" role="tab" id="tab{n}-{i}" aria-controls="tab{n}-{i}p" aria-selected="{"true" if on else "false"}" tabindex="{0 if on else -1}" data-label="{esc(name)}">{esc(name)}</button>'
        panels += f'<div class="tab-panel{" is-on" if on else ""}" role="tabpanel" id="tab{n}-{i}p" aria-labelledby="tab{n}-{i}" data-label="{esc(name)}">{inner}</div>'
    return f'<div class="tabber"><div class="tab-list" role="tablist" aria-label="{label}">{heads}</div>{panels}</div>'


def shots(c, default, size):
    """images=平时:mob:zombie=成年+mob:zombie:baby=幼年;狂暴:mob:zombie_raged as [(tab, pictures)]. The second picture of a tab is smaller, the text after = stands under it."""
    out = []
    for part in (c.kw.get('images') or f':{default}').split(';'):
        label, _, refs = part.strip().partition(':')
        alt, inner = c.page.title + (f'（{label}）' if label else ''), ''
        for i, r in enumerate(re.split(r'\+(?=[a-z]+:)', refs)):
            ref, _, under = r.strip().partition('=')
            inner += f'<div class="shot">{pictures.picture(ref, size, alt, size if i == 0 else size * .4)}{f"<span>{esc(under)}</span>" if under else ""}</div>'
        out.append((label, inner))
    return tabs(c, out)


def per_state(found, fmt):
    """Values with the state they belong to, one per line, the grown one before the young one. States of two words get a line each."""
    if len(found) == 1 and not any(found[0][1]):
        return fmt(found[0][0])
    plain = '成年' if any('幼年' in s for _, s in found) else '平时'
    lines = []
    for v, s in sorted(found, key=lambda x: '幼年' in ''.join(x[1])):
        states = list(dict.fromkeys(x or plain for x in s))
        lines += [(x, v) for x in states] if '，' in ''.join(states) else [('、'.join(states), v)]
    return '<br>'.join(f'{s}：{fmt(v)}' for s, v in lines)


CLASSES = [('undead', '亡灵生物'), ('arthropod', 'mcw:节肢生物|节肢生物'), ('illager', '灾厄村民')]


@template('Infobox entity')
def infobox_entity(c):
    """{{Infobox entity|type=敌对生物|images=平时:mob:spider+mob:cave_spider;受伤:mob:spider:hurt|spawn=...|equipment=...}}"""
    name = c.kw.get('id', c.page.id)
    e = entity(name)
    base = pack.base(e)
    families = (base.get('minecraft:type_family') or {'family': []})['family']
    melee = [(v, [x for x in s if x]) for v, s in pack.variants(e, 'minecraft:attack', lambda x: x)]
    damage = c.text(c.kw['damage']) if 'damage' in c.kw else '<br>'.join(
        (f'<b>近战攻击{pack.aside("；".join(dict.fromkeys(s)))}：</b><br>' + '<br>'.join(f'{d}：<span class="stat">{num(x)}（{hearts(x)}）</span>' for d, x in by_difficulty(v['damage']))
         + (f'<br>附加{pack.effect(v["effect_name"], v.get("effect_amplifier", 0), v.get("effect_duration", 0))}' if 'effect_name' in v else ''))
        if isinstance(v['damage'], (int, float)) else f'<b>近战攻击：</b><br>{num(v["damage"])}' for v, s in melee)
    shot = pack.ranged(e)
    if shot and 'damage' not in c.kw:
        damage += f'{"<br>" if damage else ""}<b>远程攻击：</b><br>{shot}'
    size = '<br>'.join((f'{state}：<br>' if state else '') + f'高度：{num(high)}格<br>宽度：{num(wide)}格' for state, (high, wide) in pack.sizes(e).items())
    return infobox(c.page.title, shots(c, f'mob:{name}', 250), [
        ('最大生命值', per_state(pack.variants(e, 'minecraft:health'), lambda v: f'<span class="stat">{num(v.get("max", v["value"]))}（{hearts(top(v))}）</span>')),
        ('伤害减免', pack.armour(e)),
        ('类型', c.text(c.kw.get('type', ''))),
        ('族群', '<br>'.join(c.text(f'[[{zh}]]') for k, zh in CLASSES if k in families)),
        ('攻击力', damage),
        ('尺寸', size),
        ('速度', c.text(c.kw['speed']) if 'speed' in c.kw else per_state(pack.variants(e, 'minecraft:movement'), lambda v: num(v['value']))),
        ('击退抗性', per_state(pack.variants(e, 'minecraft:knockback_resistance'), lambda v: num(v['value']))),
        ('免疫', pack.immune(e)),
        ('生成于', c.text(c.kw.get('spawn', '{{slink||生成}}'))),
        ('天然装备', c.text(c.kw.get('equipment', ''))),
        ('第二条命', c.text(c.kw.get('second', ''))),
        ('命名空间ID', f'<code>{e["description"]["identifier"]}</code>'),
    ], pictures.egg(name))


def top(v):
    x = v.get('max', v['value'])
    return x['range_max'] if isinstance(x, dict) else x


def renewable(c):
    word = c.kw.get('renewable', '是')
    if f'{"不" if word == "否" else ""}可再生资源' not in c.page.categories:
        c.page.categories.append(f'{"不" if word == "否" else ""}可再生资源')
    return word


CATEGORY = {'equipment': '装备', 'items': '物品', 'nature': '自然', 'construction': '建筑'}


@template('Infobox item')
def infobox_item(c):
    """{{Infobox item|renewable=否|images=...}}: everything else is in the item file."""
    ident = c.kw.get('id') or f'resurge:{c.page.id}'
    ident = ident if ':' in ident else f'resurge:{ident}'
    d = pack.items()[ident]
    k = d['c']
    food = k.get('minecraft:food')
    damage = k.get('minecraft:damage')
    return infobox(c.page.title, shots(c, f'item:{ident}', 160), [
        ('创造分类', CATEGORY.get(d['category'], '')),
        ('恢复饥饿值', f'<span class="stat">{num(food["nutrition"])}（{ui("hunger_full")} × {num(food["nutrition"] / 2)}）</span>' if food else ''),
        ('恢复饱和度', num(food['nutrition'] * food['saturation_modifier'] * 2) if food else ''),
        ('近战伤害', f'{num(damage["value"] if isinstance(damage, dict) else damage)}' if damage else ''),
        ('护甲值', f'<span class="stat">{num(k["minecraft:wearable"]["protection"])}（{ui("armor_full")} × {num(k["minecraft:wearable"]["protection"] / 2)}）</span>' if 'minecraft:wearable' in k else ''),
        ('最大耐久度', num(k['minecraft:durability']['max_durability']) if 'minecraft:durability' in k else ''),
        ('冷却时间', f'{num(k["minecraft:cooldown"]["duration"])}秒' if 'minecraft:cooldown' in k else ''),
        ('最大堆叠', num(stack_size(k))),
        ('可再生', renewable(c)),
        ('命名空间ID', f'<code>{ident}</code>'),
    ], pictures.slot(ident))


def stack_size(k):
    n = k.get('minecraft:max_stack_size', 64)
    n = n['value'] if isinstance(n, dict) else n
    return 1 if any(x in k for x in ('minecraft:durability', 'minecraft:wearable')) else n


@template('Infobox block')
def infobox_block(c):
    ident = f'resurge:{c.kw.get("id", c.page.id)}'
    k = pack.items()[ident]['c']
    light = k.get('minecraft:light_emission')
    colour = k.get('minecraft:map_color')
    colour = colour.get('color') if isinstance(colour, dict) else colour
    return infobox(c.page.title, shots(c, f'block:{ident}', 150), [
        ('挖掘时间', num(k['minecraft:destructible_by_mining']['seconds_to_destroy']) + '秒'),
        ('爆炸抗性', num(k['minecraft:destructible_by_explosion']['explosion_resistance'])),
        ('亮度', c.text(c.kw['light']) if 'light' in c.kw else num(light) if light else ''),
        ('地图基色', f'<span class="swatch" style="background:{colour}"></span>{colour}' if isinstance(colour, str) else ''),
        ('创造分类', CATEGORY.get(pack.items()[ident]['category'], '')),
        ('最大堆叠', '64'),
        ('可再生', renewable(c)),
        ('命名空间ID', f'<code>{ident}</code>'),
    ], pictures.slot(ident))


@template('Infobox structure')
def infobox_structure(c):
    """{{Infobox structure|biomes=...|height=...|mobs=...}}"""
    name = c.page.id
    wide, high, deep = pictures.size_of(name)
    return infobox(c.page.title, shots(c, f'structure:{name}', 280), [
        ('自然生成于', c.text(c.kw.get('biomes', ''))), ('生成高度', c.text(c.kw.get('height', ''))), ('占地', f'{wide}×{deep}格'), ('高度', f'{high}格'),
        ('生物', c.text(c.kw.get('mobs', ''))), ('包含', '{}'.format(c.text('{{slink||构成方块}}'))), ('命名空间ID', f'<code>resurge:{name}</code>'),
    ])


@template('Infobox command')
def infobox_command(c):
    return infobox(f'/resurge:{c.page.id}', '', [('需要的权限等级', '1（游戏管理员）'), ('限制条件', c.text(c.kw.get('limit', '启用作弊')))])


@template('Infobox version')
def infobox_version(c):
    """{{Infobox version|game=1.26.70|date=2026年12月25日|download=[link]|previous=0.3.2|next=}}"""
    ends = f'<div class="infobox-ends"><span>{c.text(f"◄ [[{c.kw["previous"]}]]") if c.kw.get("previous") else ""}</span><span>{c.text(f"[[{c.kw["next"]}]] ►") if c.kw.get("next") else ""}</span></div>'
    picture = shots(c, c.kw['image'], 250) if 'image' in c.kw else ''
    return infobox(c.page.title, picture, [('版本', c.page.id), ('最低游戏版本', c.text(c.kw.get('game', ''))), ('发布时间', c.text(c.kw.get('date', ''))), ('下载', c.text(c.kw.get('download', '')))]) .replace('</aside>', ends + '</aside>')


# ---------- the end of a page ----------


def navbox(name, c):
    """The box of links at the foot of a page: wiki/navboxes.json, group -> pages or groups. Pages of the wiki, or moon/满月 for a picture that is not the page's own."""
    data, page, count = BOXES[name], c.page, iter(range(1, 99))

    def box(title, groups, bar='', inner=False):
        ident = f'nav-{name}-{next(count)}'
        rows = ''.join(box(esc(k), v, inner=True) if isinstance(v, dict) else f'<div class="navbox-row"><h3 class="group">{esc(k)}</h3><ul class="hlist">{"".join(f"<li>{entry(x, c)}</li>" for x in v)}</ul></div>' for k, v in groups.items())
        tag = 'div' if inner else 'nav'
        return (f'<{tag} class="navbox"{"" if inner else f""" aria-label="{esc(data["title"])}" """.rstrip()}><div class="navbox-bar">{bar}<b>{title}</b>'
                f'<button type="button" class="toggle" aria-controls="{ident}" aria-expanded="true">隐藏</button></div><div class="navbox-body" id="{ident}">{rows}</div></{tag}>')
    head = c.book.link(data['title'], here=page) if c.book.find(data['title']) else esc(data['title'])
    bar = f'<span class="vte"><a href="{EDIT}/wiki/navboxes.json" title="编辑这个导航框">编</a></span>'
    return box(head, data['groups'], bar)


BOXES = {}


def entry(x, c, size=None):
    """Picture and link of a title in wiki/navboxes.json."""
    kind, _, title = ('', '', x) if c.book.find(x) else x.rpartition('/')
    found = c.book.find(title)
    if not found:
        raise Broken(f'wiki/navboxes.json: no page called {title}')
    picture = pictures.icon(kind, title, size=size) if kind else pictures.page_icon(found, size)
    return f'<span class="{"face" if size else "sprite"}">{picture}{c.book.link(title, here=c.page)}</span>'


@template('Navbox')
def navbox_template(c):
    return ''.join(navbox(n, c) for n in c.args)


def group(c):
    """The titles in a group of a navigation box: mobs/敌对生物/僵尸类."""
    name, *keys = c.args[0].split('/')
    found = BOXES[name]['groups']
    for k in keys:
        if k not in found:
            raise Broken(f'wiki/navboxes.json: no group {k} in {name}')
        found = found[k]
    return found


@template('Box list')
def box_list(c):
    """{{Box list|items/工具}}: the pages of a group of a navigation box, in columns."""
    return listing([entry(x, c) for x in group(c)])


@template('Box grid')
def box_grid(c):
    """{{Box grid|mobs/敌对生物/僵尸类}}: the same with large faces."""
    return f'<ul class="faces">{"".join(f"<li>{entry(x, c, 64)}</li>" for x in group(c))}</ul>'


@template('Block table')
def block_table(c):
    """Every block of the pack with how hard it is."""
    rows = []
    for x in [x for v in BOXES['blocks']['groups'].values() for x in v]:
        k = pack.items()[f'resurge:{c.book.find(x).id}']['c']
        rows.append([entry(x, c), num(k['minecraft:destructible_by_mining']['seconds_to_destroy']) + '秒', num(k['minecraft:destructible_by_explosion']['explosion_resistance']), c.text(c.book.find(x).brief)])
    return table(['方块', '挖掘时间', '爆炸抗性', '描述'], rows)


# ---------- the main page ----------


@template('count')
def count(c):
    """{{count|articles}}, {{count|files}}, {{count|game}} or {{count|version}}, which is a link"""
    n = str(COUNTS[c.args[0]])
    return c.text(f'[[{n}]]') if c.args[0] == 'version' else n


def framed(link, cls):
    """A link that is a button or a tile."""
    return re.sub('^<(a|b) (?:class="[^"]*" )?', rf'<\1 class="{cls}" ', link)


@template('Portals')
def portals(c):
    """{{Portals|page=picture|page=picture}}: the row of buttons at the top."""
    return '<nav class="portals" aria-label="栏目">' + ''.join(framed(c.book.link(name, pictures.icon(*ref.split(':', 1), size=24) + esc(name), here=c.page), 'btn go' if c.book.find(name) is c.page else 'btn') for name, ref in c.kw.items()) + '</nav>'


@template('Tiles')
def tiles(c):
    """{{Tiles|page=picture|row=four}}: pictures with the name of a page below."""
    row, out = c.kw.pop('row', ''), ''
    for name, ref in c.kw.items():
        kind, _, ident = ref.partition(':')
        shown = pictures.picture(ref, 60, '', 60) if kind in ('mob', 'block', 'structure') else pictures.icon(kind, ident, size=64)
        out += framed(c.book.link(name, f'<span class="pic">{shown}</span><span class="btn">{esc(name)}</span>', here=c.page), 'tile')
    return f'<div class="tiles {row}">{out}</div>'


@template('Buttons')
def buttons(c):
    """{{Buttons|[[page]]|[text](address)|cls=many}}: the first one is green. random stands for a page picked by chance."""
    out = ''
    for i, a in enumerate(c.args):
        out += '<button type="button" class="btn go" data-do="random">随机页面</button>' if a == 'random' else framed(c.text(a), 'btn' if i or 'cls' in c.kw else 'btn go')
    return f'<div class="btns {c.kw.get("cls", "")}">{out}</div>'


@template('Cover')
def cover(c):
    """{{Cover|page|page|page|scene=moon_altar:血月|label=测试中}}: a landscape with the name of the first page and links to the others."""
    src, w, h = pictures.save(f'scene:{c.kw["scene"]}', pictures.large(f'scene:{c.kw["scene"]}'))
    links = ''.join(f'<li><span class="sprite">{pictures.page_icon(c.book.find(n))}{c.text(f"[[{n}]]")}</span></li>' for n in c.args[1:])
    label = f'<span class="new">{esc(c.kw["label"])}</span>' if 'label' in c.kw else ''
    return (f'<section class="cover">{pictures.tag(src, w, h, smooth=True)}<div class="top"><h2>{c.text(f"[[{c.args[0]}]]")}</h2><ul class="hlist">{links}</ul></div>{label}'
            f'<div class="low"><p>复生 <b>{c.text(f"[[{COUNTS["version"]}]]")}</b></p><p>基岩版 <b>{COUNTS["game"]}</b></p></div></section>')


@template('Scene')
def scene(c):
    """{{Scene|moon_altar|text for those who cannot see it}}"""
    src, w, h = pictures.save(f'scene:{c.args[0]}', pictures.large(f'scene:{c.args[0]}'))
    return pictures.tag(src, w, h, c.arg(1), True)


def released(c):
    """The version pages, newest first."""
    return [p for p in c.book.pages.values() if p.kind == 'versions']


@template('All versions')
def all_versions(c):
    return f'<details class="fold"><summary class="btn"><span>所有版本</span><span class="icon i-fold" aria-hidden="true"></span></summary><div class="card"><ul class="hlist">{"".join(f"<li>{c.text(f"[[{p.id}]]")}</li>" for p in released(c))}</ul></div></details>'


@template('Version list')
def version_list(c):
    """Every version with its day."""
    return '<ul>' + ''.join(f'<li>{c.text(f"[[{p.id}]]")}（{p.meta["date"]}）</li>' for p in released(c)) + '</ul>'


@template('News')
def news(c):
    """{{News|5}}: the last versions with the note that stands under their heading in the changelog."""
    return ''.join(f'<p><b>{p.meta["date"]}</b> – 复生{c.text(f"[[{p.id}]]")}{"正在测试" if p.meta["date"] == "尚未发布" else "发布"}。{esc(p.meta["news"].rstrip("。") + "。" if p.meta["news"] else "")}</p>' for p in released(c)[:int(c.args[0])])


@template('Timeline')
def timeline(c):
    """{{Timeline|0.4.0=页面}}: what a version added, with its month."""
    when = {p.id: p.meta['date'] for p in released(c)}
    return '<dl class="timeline">' + ''.join(f'<div><dt><span class="sprite">{pictures.page_icon(c.book.find(n))}{c.text(f"[[{n}]]")}</span></dt><dd>{when[v].partition("月")[0] + "月" if "月" in when[v] else when[v]}</dd></div>' for v, n in c.kw.items()) + '</dl>'
