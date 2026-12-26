"""Turn the wiki into the pages of the in-game almanac: scripts/almanac_pages.js, written by tools/wiki.py."""
import json
from html.parser import HTMLParser

HEAD = """// 月历里能翻到的页面，由 tools/wiki.py 从 wiki 生成，别手改。
// {a|b|c|d|e} 是新月到满月的五个数，打开时标出今晚的那个。
"""


HEADINGS = ('h2', 'h3', 'h4')


class Text(HTMLParser):
    """Plain text with colour codes. Tables become one line per row."""

    def __init__(self):
        super().__init__()
        self.lines = ['']  # the last one is still being written
        self.row = self.head = None
        self.moons = False

    def put(self, s):
        if self.row is None:
            self.lines[-1] += s
        elif self.row:
            self.row[-1] += s

    def next_line(self):
        if self.lines[-1]:
            self.lines.append('')

    def handle_starttag(self, tag, attrs):
        if tag in (*HEADINGS, 'p', 'li', 'table'):
            self.next_line()
        if tag in HEADINGS:
            if len(self.lines) > 1:
                self.lines.append('')
            self.put('§e')
        elif tag == 'li':
            self.put('· ')
        elif tag == 'small':
            self.put('（')
        elif tag == 'br':
            if self.row is None:
                self.next_line()
            else:
                self.put('；')
        elif tag == 'table':
            self.head, self.moons = None, 'moons' in dict(attrs).get('class', '')
        elif tag == 'tr':
            self.row = []
        elif tag in ('td', 'th'):
            self.row.append('')

    def handle_endtag(self, tag):
        if tag in HEADINGS:
            self.put('§r')
        elif tag == 'small':
            self.put('）')
        elif tag == 'tr':
            row, self.row = [c.strip() for c in self.row], None
            if self.head is None:
                self.head = row
            else:
                self.put(self.sentence(row))
                self.next_line()
        if tag in (*HEADINGS, 'p', 'li'):
            self.next_line()

    def handle_data(self, s):
        self.put(s.replace('\n', ' ' if s.strip() else ''))

    def sentence(self, row):
        first, rest = f'§b{row[0]}§r ', row[1:]
        if self.moons:
            return f'{first}{{{"|".join(rest)}}}'
        return first + '。'.join([rest[0]] + [f'{h}：{c}' for h, c in zip(self.head[2:], rest[1:]) if c])


def text(html):
    t = Text()
    t.feed(html)
    return '\n'.join(t.lines).strip('\n')


def write(path, pages, names):
    """pages: nested {title, text, icon?, id?, pages?}; names: identifier -> Chinese name, for tonight's page."""
    def dump(node, deep):
        pad = '  ' * deep
        own = ', '.join(f'{k}: {json.dumps(node[k], ensure_ascii=False)}' for k in ('id', 'title', 'icon', 'text') if node.get(k))
        if not node.get('pages'):
            return f'{pad}{{ {own} }}'
        return f'{pad}{{ {own}, pages: [\n' + ',\n'.join(dump(n, deep + 1) for n in node['pages']) + f',\n{pad}] }}'
    body = 'export const PAGES = [\n' + ',\n'.join(dump(n, 1) for n in pages) + ',\n];\n'
    path.write_text(f'{HEAD}export const NAMES = {json.dumps(names, ensure_ascii=False)};\n{body}', encoding='utf-8', newline='\n')
