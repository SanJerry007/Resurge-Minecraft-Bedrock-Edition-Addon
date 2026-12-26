"""The page format of the wiki: a header, Markdown, [[links]], {{templates}} and <ref>notes</ref>.

A page is one file in wiki/pages/. Its name is the address, its header says what it is:

    ---
    title: 僵尸
    category: 敌对生物, 亡灵生物
    alias: Zombie
    brief: 一种会爬墙、会挖墙的亡灵敌对生物
    ---

[[月亮]], [[月亮|月相]] and [[月亮#满月]] link to pages by title, alias or address. `alias: 小蜘蛛#小蜘蛛` in a header
makes a name lead to a section of the page. A vanilla thing without a page here ([[骨头]]) links to the Minecraft
Wiki, and [[mcw:难度]] always does. {{name|argument|key=value}} calls a template of templates.py, and
{{config:dig/reach}} or {{pct config:death_drop}} is replaced by a number from the pack. Nothing inside `code` is replaced.

The HTML that comes out has the shape wiki/theme/style.css and app.js expect.
"""
import html
import re
from pathlib import Path
from urllib.parse import quote

from markdown_it import MarkdownIt

from pack import NAMES, Broken, lang

MD = MarkdownIt('commonmark', {'html': True}).enable(['table', 'strikethrough'])
MCWIKI = 'https://zh.minecraft.wiki/w/'
esc = html.escape


class Page:
    def __init__(self, path, text):
        """path: where it stands under wiki/pages/, or would stand if it were not generated."""
        head, self.body = re.match(r'---\n(.*?)\n---\n(.*)', text, re.S).groups()
        self.meta = header(head)
        folder, _, file = path.rpartition('/')
        self.slug, self.path, self.kind = file.removesuffix('.md'), path, folder  # kind: mobs, items, blocks, ...
        self.above = head.count('\n') + 3  # lines of the file before the body
        self.title = self.meta['title']
        self.ids = listed(self.meta.get('ids', '')) or [self.meta.get('id', self.slug)]  # what it describes: entities, items, ...
        self.id = self.ids[0]
        self.brief = self.meta.get('brief', '')
        self.categories = listed(self.meta.get('category', ''))
        self.names = {self.title: ''}  # every name that leads here, with the section it leads to
        for alias in listed(self.meta.get('alias', '')):
            name, _, section = alias.partition('#')
            self.names[name] = section
        self.headings = {plain_heading(m[1]) for m in re.finditer(r'^#{2,4} (.+)$', FENCED.sub('', self.body), re.M)}
        self.source = None  # address of the source on GitHub; set by wiki.py
        self.html, self.toc = '', []

    @property
    def written(self):
        return bool(self.body.strip())


FENCED = re.compile(r'^```.*?^```$', re.S | re.M)


def plain_heading(text):
    return re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]|[*`]', r'\1', text).strip()


def listed(text):
    return [x.strip() for x in re.split('[,，、]', text) if x.strip()]


def header(text):
    """`key: value` lines. `key: |` is followed by an indented block."""
    out, key = {}, None
    for line in text.split('\n'):
        if key and (line.startswith('  ') or not line.strip()):
            out[key] += line[2:] + '\n'
            continue
        key = None
        if line.strip():
            name, _, val = line.partition(':')
            if val.strip() == '|':
                key, out[name] = name, ''
            else:
                out[name] = val.strip()
    return out


class Book:
    """Every page, found by title, alias or address."""

    def __init__(self, folder):
        self.pages, self.names = {}, {}
        for path in sorted(Path(folder).rglob('*.md')):
            self.add(Page(path.relative_to(folder).as_posix(), path.read_text(encoding='utf-8')))
        self.vanilla = {name for kind in ('items', 'blocks', 'mobs', 'effects', 'biomes') for name in NAMES[kind].values()}
        self.vanilla |= {text for key, text in lang().items() if re.fullmatch(r'(item|tile|entity)\..+\.name', key)}
        self.asked = []  # (page, section, where it is linked from), checked once every page is rendered
        self.links = {}  # address -> addresses of the pages that link to it

    def add(self, page):
        if page.slug in self.pages:
            raise Broken(f'{page.path}: a second page called {page.slug}')
        self.pages[page.slug] = page
        for name in (page.slug, *page.names):
            if self.names.setdefault(name, page) is not page:
                raise Broken(f'{page.path}: "{name}" already leads to {self.names[name].path}')

    def find(self, name):
        return self.names.get(name)

    def link(self, name, text=None, section='', here=None):
        """HTML for a link to a page here, or to the Minecraft Wiki for something vanilla."""
        page = self.names.get(name)
        if page:
            text = text or esc((name if name in page.names else page.title) + (f'#{section}' if section else ''))
            section = section or page.names.get(name, '')
            if section:
                self.asked.append((page.slug, section, here.path if here else name))
            if page is here and not section:
                return f'<b aria-current="page">{text}</b>'
            if here:
                self.links.setdefault(page.slug, set()).add(here.slug)
            return f'<a href="{page.slug}.html{anchor(section)}" title="{esc(page.title)}">{text}</a>'
        if name in self.vanilla:
            return self.outside(name, text, section)
        raise Broken(f'{here.path + ": " if here else ""}[[{name}]]: no such page here, and not a vanilla name in wiki/names.json')

    def outside(self, name, text=None, section=''):
        """A link to the Minecraft Wiki, even when a page here has the same name. wiki/names.json lists the names it spells differently."""
        there = NAMES['elsewhere'].get(name, name)
        return f'<a class="extiw" href="{MCWIKI}{quote(there)}{anchor(section)}" title="Minecraft Wiki：{esc(there)}">{text or esc(name)}</a>'

    def check(self):
        """Every #section that was linked to must exist. A page without text has none yet."""
        for slug, section, source in self.asked:
            page = self.pages[slug]
            if page.written and section not in page.headings:
                raise Broken(f'{source}: links to {slug}#{section}, which is not a heading there')


def anchor(section):
    return f'#{quote(section)}' if section else ''


# ---------- from source to HTML ----------

LINK = re.compile(r'\[\[([^\[\]|#]*)(?:#([^\[\]|]*))?(?:\|([^\[\]]*))?\]\]')
MARK = re.compile('\ue000(\\d+)\ue001')  # stands for a finished piece of HTML while Markdown works on the rest


def pieces(text):
    """Split at the | that is not inside a link or another template."""
    out, depth, start = [], 0, 0
    for m in re.finditer(r'\[\[|\]\]|\{\{|\}\}|\|', text):
        if m[0] == '|':
            if not depth:
                out.append(text[start:m.start()])
                start = m.end()
        else:
            depth += 1 if m[0] in ('[[', '{{') else -1
    return [*out, text[start:]]


def templates(text):
    """[(start, end)] of the outer {{...}} in a text: a template decides itself what to do with what is inside."""
    out, depth = [], 0
    for m in re.finditer(r'\{\{|\}\}', text):
        if m[0] == '{{':
            if not depth:
                start = m.start()
            depth += 1
        elif depth:
            depth -= 1
            if not depth:
                out.append((start, m.end()))
    if depth:
        raise Broken(f'{{{{ without }}}}: {text[start:start + 60]!r}')
    return out


class Writer:
    """Turns the source of one page into HTML. call(source, writer) runs a template."""

    def __init__(self, page, book, call):
        self.page, self.book, self.call = page, book, call
        self.done = []  # finished pieces of HTML
        self.notes = {'': [], '注': []}  # group -> [[text, times used, name]]
        self.tabs = 0  # how many boxes with tabs the page has so far
        self.listed = set()  # the groups of notes that reflist() or notelist() has printed

    def keep(self, piece):
        self.done.append(piece)
        return f'\ue000{len(self.done) - 1}\ue001'

    def prepare(self, text):
        """Everything Markdown must not touch becomes a mark."""
        text = FENCED.sub(lambda m: self.keep(f'<pre><code>{esc(m[0].split('\n', 1)[1][:-4])}</code></pre>'), text)  # code stays as it is
        text = re.sub(r'`([^`\n]+)`', lambda m: self.keep(f'<code>{esc(m[1])}</code>'), text)
        text = re.sub(r'(?s)<!--.*?-->', '', text)
        text = re.sub(r'\*\*(\S(?:[^\n]*?\S)?)\*\*', r'<b>\1</b>', text)  # Markdown does not see the end of **狂暴（Rage）**是
        text = re.sub(r'(?s)<ref(?:\s+group="?([^">/\s]*)"?)?(?:\s+name="?([^">/]+)"?)?\s*(?:/>|>(.*?)</ref>)', self.note, text)
        out, at = [], 0
        for start, end in templates(text):
            out += [text[at:start], self.keep(self.call(text[start + 2:end - 2], self))]
            at = end
        return LINK.sub(self.link, ''.join([*out, text[at:]]))

    def fill(self, page_html):
        """Put the finished pieces back. Blocks that stand alone do not belong in a paragraph."""
        def alone(m):
            blocks = [self.done[int(i)] for i in MARK.findall(m[1])]
            return ''.join(blocks) if all(b.startswith(BLOCKS) or not b for b in blocks) else m[0]
        page_html = re.sub('<p>((?:\\s*\ue000\\d+\ue001)+)\\s*</p>', alone, page_html)
        return MARK.sub(lambda m: self.done[int(m[1])], page_html)

    def link(self, m):
        """[[page#section|text]]. A bare [[#section]] stays on this page."""
        name, section, label = m[1].strip(), (m[2] or '').strip(), m[3]
        label = label and self.inline(label)
        if not name:
            self.book.asked.append((self.page.slug, section, self.page.path))
            return self.keep(f'<a href="{anchor(section)}">{label or esc(section)}</a>')
        if name.startswith('mcw:'):
            return self.keep(self.book.outside(name[4:], label, section))
        return self.keep(self.book.link(name, label, section, here=self.page))

    def note(self, m):
        """<ref>...</ref> becomes a number; the notes themselves come out of reflist() and notelist()."""
        group, name, body = m[1] or '', m[2], m[3]
        kept = self.notes[group]
        i = next((i for i, n in enumerate(kept) if name and n[2] == name), None)
        if i is None:
            kept.append([body or '', 0, name])
            i = len(kept) - 1
        kept[i][0] = kept[i][0] or body or ''
        kept[i][1] += 1
        label, mark = f'{group} {i + 1}'.strip(), f'{"note" if group else "ref"}-{i + 1}'
        return self.keep(f'<sup class="ref" id="{mark}-{kept[i][1]}"><a href="#{mark}">[{label}]</a></sup>')

    def inline(self, text):
        """A few words: a table cell, a caption, a row of an infobox."""
        return self.fill(MD.renderInline(self.prepare(text.strip())))

    def block(self, text):
        """Whole paragraphs."""
        return tidy(self.fill(MD.render(self.prepare(text))))

    def render(self):
        """The article: what stands before the first heading, the table of contents and the sections."""
        plain = FENCED.sub(lambda m: '\n' * m[0].count('\n'), self.page.body)
        found = iter([self.page.above + i for i, line in enumerate(plain.split('\n'), 1) if re.match('#{2,4} ', line)])
        parts = re.split(r'(?=<h2>)', self.block(self.page.body))
        for group, kept in self.notes.items():
            if kept and group not in self.listed:
                raise Broken(f'{self.page.path}: notes without a {{{{{"notelist" if group else "reflist"}}}}}')
        intro, body = parts[0], ''.join(section(p, self.page, found) for p in parts[1:])
        if '<b>' in intro or '<strong>' in intro:  # the paragraph that says what this is comes first on a phone
            intro = re.sub(r'<p>(?=(?:(?!</p>).)*<(?:b|strong)>)', '<p class="lead">', intro, count=1, flags=re.S)
        return f'<div class="intro">{intro}</div>{contents(self.page.toc)}{body}'


BLOCKS = ('<div', '<table', '<ul', '<ol', '<dl', '<p', '<h', '<aside', '<figure', '<pre', '<section', '<blockquote', '<nav', '<!--')


def section(part, page, lines):
    """One <h2> with everything below it. Every heading gets its text as address and links to its line in the source. Headings with a class belong to templates."""
    seen = [t[1] for t in page.toc]

    def one(m):
        level, inner, line = int(m[1]), m[2], next(lines)
        name = html.unescape(re.sub('<[^>]+>', '', inner)).strip()
        mark, n = name, 1
        while mark in seen:
            n += 1
            mark = f'{name}_{n}'
        seen.append(mark)
        page.toc.append((level, mark, name))
        edit = f'<span class="edit"><a href="{page.source.format("edit")}#L{line}"><span class="icon i-edit" aria-hidden="true"></span>编辑</a><a href="{page.source.format("blob")}?plain=1#L{line}">编辑源代码</a></span>' if page.source else ''
        if level == 2:
            inner = f'<span class="sec-toggle"><span class="icon i-fold" aria-hidden="true"></span>{inner}</span>'
        return f'<div class="heading{" sub" if level == 4 else ""}"><h{level} id="{esc(mark)}">{inner}</h{level}>{edit}</div>'
    out = re.sub(r'<h([2-4])>(.*?)</h\1>', one, part, flags=re.S)
    head, _, body = out.partition('</div>')
    return f'<section class="sec">{head}</div><div class="sec-body">{body}</div></section>'


def contents(toc):
    """The box with the numbered headings. Like on the Minecraft Wiki it needs four of them."""
    if len(toc) < 4:
        return ''
    out, open_, numbers = '', 1, [0, 0, 0]
    for level, mark, name in toc:
        depth = level - 1
        if depth > open_:
            out += '<ol>' * (depth - open_)
        elif out:
            out += '</li>' + '</ol></li>' * (open_ - depth)
        open_ = depth
        numbers[depth - 1:] = [numbers[depth - 1] + 1, *[0] * (3 - depth)]
        out += f'<li><a href="#{quote(mark)}"><span class="toc-no">{".".join(map(str, numbers[:depth]))}</span><span>{esc(name)}</span></a>'
    out += '</li>' + '</ol></li>' * (open_ - 1)
    return ('<nav class="toc" aria-labelledby="toc-title"><div class="toc-title"><h2 id="toc-title">目录</h2>'
            f'<button type="button" class="toggle" aria-controls="toc-list" aria-expanded="true">隐藏</button></div><ol id="toc-list">{out}</ol></nav>')


def tidy(page_html):
    """Tables written in Markdown look like all others and scroll sideways on a phone; {{wikitable|sortable center}} above one adds to its look."""
    page_html = re.sub(r'<p>\s*</p>', '', page_html)
    page_html = re.sub(r'(?:<!--table ([^|]*)\|(.*?)-->\s*)?<table>(.*?)</table>', lambda m: f'<div class="table-wrap"><table class="wikitable {m[1] or ""}">{f"<caption>{m[2]}</caption>" if m[2] else ""}{m[3]}</table></div>', page_html, flags=re.S)
    # a cell that only says yes or no takes the colour of the word
    return re.sub(r'<td([^>]*)><span class="tc (\w+)">(.*?)</span></td>', r'<td\1 class="\2">\3</td>', page_html)


def lead(page_html, length=160):
    """The first sentences of a page without any markup, for search engines and link previews."""
    first = re.search(r'<p class="lead">(.*?)</p>', page_html, re.S)
    text = html.unescape(re.sub(r'<sup.*?</sup>|<[^>]+>', '', first[1], flags=re.S)).replace('\n', '').strip() if first else ''
    return text if len(text) <= length else text[:length] + '…'
