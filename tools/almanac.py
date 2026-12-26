"""Write what the almanac in the game says about the creatures: scripts/almanac_pages.js, called by tools/wiki.py."""
import html
import json
import re

HEAD = """// 月历里每种怪物的两三句话，由 tools/wiki.py 从 wiki 页头的 almanac 一行生成，别手改。键是实体的 id，不带命名空间。
"""


def text(piece):
    """The plain words of a piece of HTML."""
    return html.unescape(re.sub(r'<[^>]+>', '', piece)).strip()


def write(path, pages):
    """pages: the id of an entity, without its namespace -> {title, icon, text}."""
    rows = [f'  {name}: {{ ' + ', '.join(f'{key}: {json.dumps(page[key], ensure_ascii=False)}' for key in ('title', 'icon', 'text')) + ' },\n' for name, page in pages.items()]
    path.write_text(HEAD + 'export const PAGES = {\n' + ''.join(rows) + '};\n', encoding='utf-8', newline='\n')
