"""What the pack says about itself, read from its own files: names, numbers, loot, equipment, spawning, items, recipes.

Everything the wiki and the in-game almanac show comes through here. Cells are small pieces of HTML; links and
pictures go through link() and icon(), which wiki.py fills in once it knows its pages.
"""
import html
import json
import re
from pathlib import Path

import jsonc
import render
import vanilla

ROOT = Path(__file__).resolve().parent.parent
PACK, RES, WIKI = ROOT / 'resurge_behavior', ROOT / 'resurge_resource', ROOT / 'wiki'
NAMES = json.loads((WIKI / 'names.json').read_text(encoding='utf-8'))
VANILLA = json.loads((ROOT / 'vanilla.json').read_text())['version']
MOONS = ['新月', '蛾眉月<br>残月', '上弦月<br>下弦月', '盈凸月<br>亏凸月', '满月', '血月']
MOBS = {}  # entity id -> Chinese name, for every mob with a page; filled by wiki.py
PLACES = {}  # structure id -> {'name', 'chests', 'goods', 'blocks'}; filled by wiki.py
esc = html.escape


class Broken(Exception):
    pass


def link(name, text=None):
    """A link to a page of the wiki, or to the Minecraft Wiki. wiki.py replaces this."""
    return text or name


def icon(kind, ident):
    """A small picture of an item, a block or a mob. wiki.py replaces this."""
    return ''


# ---------- reading the pack ----------


def cached(fn):
    memo = {}

    def wrapper(*a):
        if a not in memo:
            memo[a] = fn(*a)
        return memo[a]
    return wrapper


@cached
def read(rel):
    return jsonc.load(PACK / rel).data


def read_res(rel):
    return jsonc.load(RES / rel).data


@cached
def entity(name):
    """The entity as players meet it: the pack's version, or the vanilla one the pack leaves alone."""
    if (PACK / f'entities/{name}.json').exists():
        return read(f'entities/{name}.json')['minecraft:entity']
    return original(name)


@cached
def original(name):
    """The vanilla version of an entity, or None for a mob this pack adds."""
    text = vanilla.fetch(VANILLA, f'entities/{name}.json')
    return jsonc.Doc(text).data['minecraft:entity'] if text else None


@cached
def config():
    text = (PACK / 'scripts/config.js').read_text(encoding='utf-8')
    return jsonc.Doc(text.replace('export default ', '', 1).rstrip().rstrip(';')).data


def controller(name):
    f = PACK / 'animation_controllers' / f'{name}.json'
    return jsonc.load(f).data['animation_controllers']


def walk(data, path, where):
    for key in path.split('/'):
        try:
            data = data[int(key)] if isinstance(data, list) else data[key]
        except (KeyError, IndexError, ValueError, TypeError):
            raise Broken(f'{where}: no "{key}" in {path}') from None
    return data


def value(ref, mob):
    """`zombie:components/...`, `@:components/...` (the page's own mob) or `config:...`"""
    source, _, path = ref.partition(':')
    if source == 'config':
        return walk(config(), path, ref)
    return walk(entity(mob if source == '@' else source), path, ref)


@cached
def atlas():
    return {**read_res('textures/item_texture.json')['texture_data'], **read_res('textures/terrain_texture.json')['texture_data']}


# ---------- formatting ----------


def num(v):
    if isinstance(v, bool):
        return '是' if v else '否'
    if isinstance(v, (int, float)):
        return f'{v:,.4f}'.rstrip('0').rstrip('.')
    if isinstance(v, list) and len(v) == 2:
        return num(v[0]) if v[0] == v[1] else f'{num(v[0])}–{num(v[1])}'
    if isinstance(v, dict):
        low = next(k for k in v if 'min' in k)
        return num([v[low], v[low.replace('min', 'max')]])
    return str(v)


def pct(v):
    """A chance: as it was set when that is short, or else with two decimals."""
    exact = f'{round(float(v) * 100, 6):.6f}'.rstrip('0').rstrip('.')
    return (exact if len(exact.partition('.')[2]) <= 3 else f'{float(v) * 100:.2f}') + '%'


def aside(text):
    return f'（{text}）' if text else ''


@cached
def lang():
    """Every Chinese text of the game by its key: the vanilla ones, then ours."""
    out = {}
    for path in (render.fetch('texts/zh_CN.lang'), RES / 'texts/zh_CN.lang'):
        for line in path.read_text(encoding='utf-8').split('\n'):
            key, eq, text = line.partition('=')
            if eq:
                out[key.strip()] = text.split('\t')[0].strip()
    return out


def own_sounds(name):
    """{sound id: (volume, pitch)} of what a mob itself is heard doing."""
    told = read_res('sounds.json')['entity_sounds']['entities'].get(f'resurge:{name}', {})
    out = {}
    for x in told.get('events', {}).values():
        x = x if isinstance(x, dict) else {'sound': x}
        out[x['sound']] = x.get('volume', told.get('volume', 1)), x.get('pitch', told.get('pitch', 1))
    return out


KEYS = {'items': 'item.{}.name', 'blocks': 'tile.{}.name', 'mobs': 'entity.{}.name'}


def vanilla_name(short, *kinds):
    """The Chinese name of a vanilla thing: from wiki/names.json, or else what the game calls it."""
    for table_ in [*(NAMES[k] for k in kinds), *({short: lang().get(KEYS[k].format(short))} for k in kinds)]:
        if table_.get(short):
            return table_[short]
    raise Broken(f'wiki/names.json: no Chinese name for {" or ".join(kinds)} {short}')


@cached
def ids(kind):
    """{Chinese name: id} of the vanilla things of a kind."""
    before, _, after = KEYS.get(kind, '\0{}').partition('{}')
    known = {text: key.removeprefix(before).removesuffix(after) for key, text in reversed(lang().items()) if key.startswith(before) and key.endswith(after)}
    return {**{k: v for k, v in known.items() if '.' not in v}, **{v: k for k, v in reversed(NAMES[kind].items())}}


ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI']


def effect(name, amplifier=0, seconds=None):
    return f'{NAMES["effects"][name]}{ROMAN[int(amplifier) + 1]}' + aside(f'{num(seconds)}秒' if seconds is not None else '')


def effects(commands):
    found = [re.match(r'/?effect @s (\w+) (\d+) (\d+)', c) for c in commands]
    # 600 seconds is how the pack writes "until death"
    return '、'.join(effect(m[1], m[3], int(m[2]) if int(m[2]) < 600 else None) for m in found if m)


def item_name(ident, data=None):
    ident = ident.split('<')[0]
    ns, _, short = ident.partition(':') if ':' in ident else ('minecraft', '', ident)
    if ns == 'resurge':
        if short.endswith('_spawn_egg'):
            return MOBS[short[:-len('_spawn_egg')]] + '刷怪蛋'
        return items()[ident]['name']
    return NAMES['items'].get(f'{short}:{num(data)}' if data is not None else short) or vanilla_name(short, 'items', 'blocks')


def block_name(ident):
    space, _, short = ident.rpartition(':')
    return items()[ident]['name'] if space == 'resurge' else vanilla_name(short, 'blocks', 'items')


def item_page(ident, data=None, text=None):
    """The link of an item. An egg of our own mob leads to the mob."""
    name = item_name(ident, data)
    if ident.startswith('resurge:') and ident.endswith('_spawn_egg'):
        return link(name.removesuffix('刷怪蛋'), text or name)
    return link(name, text)


def item_link(ident, data=None):
    """Picture and name of an item, vanilla or ours."""
    return f'<span class="sprite">{icon("item", ident if data is None else f"{ident}:{num(data)}")}{item_page(ident, data)}</span>'


def mob_link(ident):
    """Picture and name of a mob."""
    short = ident.split(':')[-1]
    return f'<span class="sprite">{icon("mob", short)}{link(mob_name(short))}</span>'


def mob_name(short):
    return MOBS.get(short) or lang().get(f'entity.resurge:{short}.name') or vanilla_name(short, 'mobs')


def table(head, rows, cls=''):
    if not rows:
        return ''
    h = ''.join(f'<th>{x}</th>' for x in head)
    b = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<div class="table-wrap"><table class="wikitable {cls}"><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table></div>'


def clock(t):
    """Game ticks as time of day: 0 is 6:00."""
    minutes = round((t / 1000 + 6) % 24 * 60)
    return f'{minutes // 60}:{minutes % 60:02d}'


# ---------- moon ----------


def rebirth():
    """Chance to survive a fatal blow for each moon level."""
    return ['0' if not c else f'1/{num(round(1 / c))}' for c in config()['rebirth']['chance']]


def hunt():
    return [pct(c) for c in config()['hunt']['chance_per_second']]


def base(e):
    """Components of an ordinary adult. Vanilla keeps some of them in groups such as minecraft:zombie_default."""
    out = dict(e['components'])
    groups = sorted(e.get('component_groups', {}).items(), key=lambda g: not re.search('default|adult|can_have', g[0]))
    for name in ('type_family', 'loot', 'equipment'):
        for _, c in groups:
            if f'minecraft:{name}' in c:
                out.setdefault(f'minecraft:{name}', c[f'minecraft:{name}'])
    return out


def moon_row(ref, mob):
    name, *args = ref.split()
    args = [mob if a == '@' else a for a in args]
    if name in ('rebirth', 'hunt'):
        return globals()[name]()
    row = value(args[0] if name == 'pct' else ref, mob)
    if not isinstance(row, list) or len(row) != len(MOONS):
        raise Broken(f'{ref}: expected a number for each of the five moon levels and one for the blood moon')
    return [pct(x) if name == 'pct' else num(x) for x in row]


def graves():
    rows = []
    for stone in config()['grave']['stones']:
        who = [mob_link(m['type'].split(':')[1]) + ('（幼年）' if m.get('event', '').endswith('baby') else '') + aside('、'.join(item_name(i) for i in m['gear'].values()) if 'gear' in m else '') for m in stone['mobs']]
        text = stone['text'].replace('{name}', '〈玩家名称〉').replace('{deaths}', '〈死亡次数〉').replace('\n', '<br>')
        rows.append([text, '<br>'.join(f'{who.count(x)}只{x}' for x in dict.fromkeys(who)) or '没有生物，也没有陪葬品'])
    return table(['碑文', '坟墓中的生物'], rows)


# ---------- stats ----------


STATES = [
    ('slime_huge', '巨大'), ('slime_large', '大'), ('slime_medium', '中'), ('slime_small', '小'),
    ('off_sand', '不在沙上'), ('on_sand', '站在沙上'), ('dry', '离水'), ('wet', '水中或雨中'), ('hunt_', '猎杀'),
    ('on_duty', '守夜'), ('betrayed', '敌对'), ('dice_low', '一点微光'), ('dice_mid', '几点光'), ('dice_high', '一团亮光'), ('charged', '充能'), ('death_door', '死门'), ('normal', '平时'), ('baby', '幼年'), ('adult', '成年'),
    (':immobile', '被观察时'), (':mobile', '未被观察时'), ('melee', '近战'), ('ranged', '远程'), ('johnny', '名为 Johnny'), ('collapsed', '散架时'),
]


def label(group):
    return tuple(name for key, name in STATES if key in ':' + group.split(':')[-1])


def whole(c):
    return c if isinstance(c, dict) else {'value': c}


def variants(e, component, get=whole):
    """[(value, state labels)] of a component across the base entity and its component groups."""
    groups = [(label(g), get(c[component])) for g, c in e.get('component_groups', {}).items() if component in c]
    groups = [(s, v) for s, v in groups if v is not None]
    # a state such as 离水+成年 replaces the plain 成年 one
    groups = [(s, v) for s, v in groups if not any(set(s) < set(t) for t, _ in groups)]
    base = get(e['components'][component]) if component in e['components'] else None
    if base is not None and len({s for s, _ in groups}) < 2:
        groups.insert(0, ((), base))
    out = {}
    for s, v in groups:
        out.setdefault(json.dumps(v, ensure_ascii=False), (v, []))[1].append('，'.join(x for x in s if x not in ('近战', '远程')))
    return list(out.values())


def sizes(e):
    """{state: (height, width)} of the hitbox. The game multiplies the collision box with the scale."""
    boxes = {s: v for v, states in variants(e, 'minecraft:collision_box') for s in states}
    scales = {s: v['value'] for v, states in variants(e, 'minecraft:scale') for s in states}
    out = {}
    for s in dict.fromkeys([*boxes, *scales]):
        box, k = boxes.get(s) or boxes.get('') or next(iter(boxes.values())), scales.get(s, scales.get('', 1))
        out[s or ('成年' if '幼年' in scales else '')] = box['height'] * k, box['width'] * k
    return dict(sorted(out.items(), key=lambda x: '幼年' in x[0]))


def rank(states):
    """Grown ones before young ones, big ones before small ones."""
    return '幼年' in ''.join(states), next((i for i, x in enumerate(('巨大', '大', '中', '小')) if x in states), 0)


def show(found, fmt):
    if not found:
        return ''
    if len(found) == 1 and ('' in found[0][1] or len(found[0][1]) > 1):
        return fmt(found[0][0])
    return '<br>'.join(fmt(v) + aside('；'.join(dict.fromkeys(x for x in s if x))) for v, s in sorted(found, key=lambda x: rank(x[1])))


def swimming(e):
    """The speed in water. What it would be on land says nothing."""
    found = [(v, [x.replace('水中或雨中，', '') for x in s if '离水' not in x]) for v, s in variants(e, 'minecraft:underwater_movement')]
    return show([x for x in found if x[1]], lambda x: num(x['value']))


def attack(c):
    text = num(c['damage'])
    if 'effect_name' in c:
        text += f'，造成{effect(c["effect_name"], 0, c.get("effect_duration", 0))}'
    return text


def experience(c):
    m = re.search(r'(\d+) \+ \(query\.equipment_count \* Math\.Random\((\d+), ?(\d+)\)\)', str(c['on_death']))
    if m:
        return f'{m[1]}，每件装备再加{m[2]}–{m[3]}'
    m = re.search(r'\? ?(\d+)', str(c['on_death']))
    return m[1] if m else str(c['on_death'])


def reward(e):
    found = variants(e, 'minecraft:experience_reward', lambda x: x if 'on_death' in x else None)
    if any('query.variant' in str(v['on_death']) for v, _ in found):  # slimes give as much as their size
        return show(variants(e, 'minecraft:variant'), lambda c: num(c['value']))
    return show(found, experience)


def projectile(ref):
    """Damage of a shooter definition such as resurge:arrow_mob<resurge:skeleton_arrow>."""
    ident, _, event = ref.rstrip('>').partition('<')
    name = ident.split(':')[1]
    if not (PACK / f'entities/{name}.json').exists():
        return None
    e = entity(name)
    groups = []

    def collect(o):
        if isinstance(o, dict):
            groups.extend(o.get('add', {}).get('component_groups', []))
            for v in o.values():
                collect(v)
        elif isinstance(o, list):
            for v in o:
                collect(v)
    collect(e.get('events', {}).get(event, {}))
    parts = [e['component_groups'][g] for g in groups] + [e['components']]
    for p in parts:
        hit = p.get('minecraft:projectile', {}).get('on_hit', {}).get('impact_damage')
        if hit:
            return num(hit['damage'])
    return None


def ranged(e):
    out = []
    for g, c in [('', e['components']), *e.get('component_groups', {}).items()]:
        shoot, act = c.get('minecraft:shooter'), c.get('minecraft:behavior.ranged_attack') or e['components'].get('minecraft:behavior.ranged_attack')
        reach = act and (act.get('attack_radius') or act.get('attack_range', {}).get('max'))
        if shoot and reach:
            damage = projectile(shoot['def'])
            gap = num(act.get('attack_interval') or [act.get('attack_interval_min', 0), act.get('attack_interval_max', 0)])
            text = (f'{damage}点伤害，' if damage not in (None, '0') else '') + f'{num(reach)}格内，间隔{gap}秒'
            state = ''.join(x for x in label(g) if x != '远程')
            out.append(text + aside(state))
    return '<br>'.join(dict.fromkeys(out))


def filter_place(f):
    s = json.dumps(f)
    return '沙漠或沙滩' if 'desert' in s else '水中或雨中' if 'in_water_or_rain' in s else ''


def armour(e):
    out = {}
    for states, c in [((), e['components']), *((label(g), c) for g, c in e.get('component_groups', {}).items())]:
        triggers = c.get('minecraft:damage_sensor', {}).get('triggers', [])
        for t in triggers if isinstance(triggers, list) else [triggers]:
            if 'damage_multiplier' in t and 'cause' not in t:
                where, cut = filter_place(t.get('on_damage', {}).get('filters')) or '，'.join(states), 1 - t['damage_multiplier']
                if out.get('') != cut:
                    out[where] = cut
    return '<br>'.join(pct(v) + aside(k) for k, v in sorted(out.items()))


def immune(e):
    found = []
    for c in (e['components'], *e.get('component_groups', {}).values()):
        triggers = c.get('minecraft:damage_sensor', {}).get('triggers', [])
        for t in triggers if isinstance(triggers, list) else [triggers]:
            if t.get('deals_damage') in (False, 'no'):
                text = json.dumps(t)
                found += [n for k, n in NAMES['damage'].items() if f'"{k}"' in text]
    if 'minecraft:fire_immune' in e['components']:
        found.append('火焰')
    return '、'.join(dict.fromkeys(found))


def families(f):
    """Which creatures a target filter accepts, in words."""
    if isinstance(f, list):
        f = {'all_of': f}
    f = {{'AND': 'all_of', 'OR': 'any_of'}.get(k, k): v for k, v in f.items()}  # older files
    if 'any_of' in f:
        return '、'.join(x for x in map(families, f['any_of']) if x)
    if 'all_of' in f:
        yes = [families(x) for x in f['all_of'] if not negative(x)]
        no = [NAMES['families'][x['value']] for x in f['all_of'] if negative(x) and x['test'] == 'is_family']
        worn = ''.join(NAMES['tags'][x['value']] for x in f['all_of'] if x.get('test') == 'has_tag' and not negative(x))
        text = worn + '、'.join(x for x in yes if x)
        if no and not text:
            return f'{"、".join(no)}以外的所有生物'
        return text + (f'（{"、".join(no)}除外）' if no else '')
    if f.get('test') == 'is_family':
        name = NAMES['families'].get(f['value'])
        if name is None:
            raise Broken(f'wiki/names.json: no Chinese name for family {f["value"]}')
        return f'{name}以外的生物' if negative(f) else name
    return ''


def negative(f):
    return f.get('operator') in ('!=', 'not', 1)


def targets(e):
    out = []
    parts = [(('', e['components']))] + [(''.join(label(g)), c) for g, c in e.get('component_groups', {}).items()]
    for state, c in parts:
        goal = c.get('minecraft:behavior.nearest_attackable_target') or c.get('minecraft:behavior.nearest_prioritized_attackable_target')
        if not goal:
            continue
        kinds = goal.get('entity_types', [])
        for t in kinds if isinstance(kinds, list) else [kinds]:
            who = families(t.get('filters', {}))
            reach = t.get('max_dist', goal.get('within_radius'))
            if who:
                sight = '，需要看见' if t.get('must_see', goal.get('must_see')) else ''
                out.append(who + aside(f'{num(reach)}格{sight}' if reach else '') + aside(state))
    return '<br>'.join(dict.fromkeys(out))


def stats(e):
    c = base(e)
    v = lambda x: num(x['value'])
    return {
        '生命值': show(variants(e, 'minecraft:health'), v),
        '减伤': armour(e),
        '免疫': immune(e),
        '近战伤害': show(variants(e, 'minecraft:attack', lambda x: {k: x[k] for k in ('damage', 'effect_name', 'effect_duration') if k in x}), attack),
        '远程攻击': ranged(e),
        '移动速度': show(variants(e, 'minecraft:movement'), v),
        '水中速度': swimming(e),
        '击退抗性': show(variants(e, 'minecraft:knockback_resistance', lambda x: x['value']), pct),
        '跟踪距离': show(variants(e, 'minecraft:follow_range'), lambda x: num(x['value']) + '格'),
        '主动攻击': targets(e),
        '阳光下燃烧': '是' if 'minecraft:burns_in_daylight' in c else '',
        '阵营': '、'.join(NAMES['families'][f] for f in ('human', 'friend', 'darkness', 'raged') if f in c.get('minecraft:type_family', {}).get('family', [])),
        '掉落经验': reward(e),
    }


def comparison(names):
    """Every number of these mobs that is not what it is in the vanilla game."""
    rows = []
    for name in names:
        if not (PACK / f'entities/{name}.json').exists() or not original(name):
            continue
        mine, other = stats(entity(name)), stats(original(name))
        changed = [k for k in mine if k != '阵营' and mine[k] != other[k]]
        for i, key in enumerate(changed):
            no = '否' if key == '阳光下燃烧' else '无'
            who = f'<th rowspan="{len(changed)}">{mob_link("minecraft:" + name)}</th>' if i == 0 else ''
            rows.append(f'<tr>{who}<td>{key}</td><td>{other[key] or no}</td><td>{mine[key] or no}</td></tr>')
    return f'<div class="table-wrap"><table class="wikitable"><thead><tr><th>生物</th><th>属性</th><th>原版</th><th>复生</th></tr></thead><tbody>{"".join(rows)}</tbody></table></div>'


# ---------- loot, equipment, spawning ----------


@cached
def loot(path):
    """A loot table, the pack's or the vanilla one the pack leaves alone."""
    path = path if path.endswith('.json') else path + '.json'
    if (PACK / path).exists():
        return read(path)
    text = vanilla.fetch(VANILLA, path)
    if text is None:
        raise Broken(f'no loot table {path}')
    return jsonc.Doc(text).data


def share(pool):
    total = sum(x.get('weight', 1) for x in pool['entries'])
    return [(x, x.get('weight', 1) / total) for x in pool['entries']]


def entry(x):
    count, looting, data = [1, 1], None, None
    for f in x.get('functions', []):
        if f['function'] == 'set_count':
            c = f['count']
            count = [c['min'], c['max']] if isinstance(c, dict) else [c, c]
        elif f['function'] == 'looting_enchant':
            looting = {**f['count'], **({'limit': f['limit']} if f.get('limit') else {})}
        elif f['function'] == 'set_data' and not isinstance(f['data'], dict):
            data = f['data']
        elif f['function'] == 'minecraft:set_potion':
            data = f['id']
    return count, looting, data


def goods(pool):
    """[(item entry, its share)] of a pool. A table inside a table is opened, except the diaries: the same book with other words."""
    out = []
    for x, part in share(pool):
        if x['type'] == 'item':
            out.append((x, part))
        elif x['type'] == 'loot_table':
            inner = goods(loot(x['name'])['pools'][0])
            if len({y['name'] for y, _ in inner}) == 1:
                inner = [({**x, 'name': inner[0][0]['name']}, 1)]
            out += [(y, part * q) for y, q in inner]
    return out


def both(a, b):
    """Chances of the sum of two counts: {number: chance}."""
    out = {}
    for i, p in a.items():
        for j, q in b.items():
            out[i + j] = out.get(i + j, 0) + p * q
    return out


def even(low, high):
    return {i: 1 / (high - low + 1) for i in range(int(low), int(high) + 1)}


def stack(x, level):
    """Chances of how many of an item one roll gives. Looting adds a rounded number, so both ends get half a share, and nothing to an empty stack."""
    (low, high), looting, _ = entry(x)
    out = even(low, high)
    if not looting or not level:
        return out
    least, most = round(looting.get('min', 0) * level), round(looting['max'] * level)
    more = {i: (0.5 if i in (least, most) else 1) / (most - least) for i in range(least, most + 1)} if most > least else {most: 1}
    full = {}
    for n, p in both({n: p for n, p in out.items() if n}, more).items():
        n = min(n, looting.get('limit', n))
        full[n] = full.get(n, 0) + p
    return {**full, 0: full.get(0, 0) + out.get(0, 0)}


def rolls(pool):
    n = pool.get('rolls', 1)
    return even(n['min'], n['max']) if isinstance(n, dict) else {int(n): 1}


def total(x, part, times, chance, level):
    """Chances of how many of an item a whole pool gives."""
    one = {n: p * part for n, p in stack(x, level).items()}
    one[0] = one.get(0, 0) + 1 - part
    out, so_far, done = {}, {0: 1}, 0
    for n, p in sorted(times.items()):
        while done < n:
            so_far, done = both(so_far, one), done + 1
        for k, q in so_far.items():
            out[k] = out.get(k, 0) + p * q
    out = {k: q * chance for k, q in out.items()}
    return {**out, 0: out.get(0, 0) + 1 - chance}


def terms(pool):
    """(chance, extra chance per looting level, who and how) from the conditions of a pool."""
    chance, more, when = 1, 0, []
    for c in pool.get('conditions', []):
        kind = c['condition']
        if kind == 'killed_by_player_or_pets':
            when.append('仅当被玩家或被驯服的狼杀死时。')
        elif kind == 'killed_by_player':
            when.append('仅当被玩家杀死时。')
        elif kind == 'is_baby':
            when.append('仅当是幼年时。')
        elif kind == 'passenger_of_entity':
            when.append(f'仅当骑着{mob_name(c["entity_type"].split(":")[1])}时。')
        elif kind == 'random_chance':
            chance *= c['chance']
        elif kind == 'random_chance_with_looting':
            chance, more = chance * c['chance'], c['looting_multiplier']
        elif kind == 'killed_by_entity':
            when.append(f'仅当被{mob_name(c["entity_type"].split(":")[1])}杀死时。')
        elif kind == 'entity_properties':
            when.append('仅当着火时。')
        else:
            raise Broken(f'loot condition {kind} is not known to pack.py')
    return chance, more, when


def drops(path):
    """What a mob leaves: [(item, data, when, [(least, most, chance, average) without looting and for looting I to III])]."""
    out = []
    for pool in loot(path).get('pools', []):
        chance, more, when = terms(pool)
        found = goods(pool)
        if len(found) > 8 and len({x['name'].split('_')[0] for x, _ in found}) == 1:  # one of the discs: a row for all of them
            found = [(found[0][0], sum(p for _, p in found))]
        for x, part in found:
            levels = []
            for level in range(4):
                n = {k: p for k, p in total(x, part, rolls(pool), min(1, chance + more * level), level).items() if p > 1e-9}
                levels.append((min(n), max(n), 1 - n.get(0, 0), sum(k * p for k, p in n.items())))
            row = x['name'], entry(x)[2], when, levels
            same = next((i for i, r in enumerate(out) if (r[0], r[1], r[3]) == (row[0], row[1], levels) and KILLER.fullmatch(''.join(r[2])) and KILLER.fullmatch(''.join(when))), None)
            if same is None:
                out.append(row)
            else:  # the same goods for several killers
                names = [KILLER.fullmatch(''.join(w))[1] for w in (out[same][2], when)]
                out[same] = *row[:2], [f'仅当被{names[0].replace("或", "、")}或{names[1]}杀死时。'], levels
    return out


KILLER = re.compile('仅当被(.*)杀死时。')


def chest(path):
    """What a container holds: [(rolls, total weight, chance of the pool, [(item or None for nothing, data, stack, weight, chance, average)])]."""
    out = []
    for pool in loot(path)['pools']:
        chance, _, _ = terms(pool)
        whole_, times, rows = sum(x.get('weight', 1) for x in pool['entries']), rolls(pool), []
        for x, part in goods(pool):
            n = total(x, part, times, chance, 0)
            (low, high), _, data = entry(x)
            rows.append((x['name'], data, [low, high], part * whole_, 1 - n[0], sum(k * p for k, p in n.items())))
        rows += [(None, None, [], part * whole_, chance * sum(p * (1 - (1 - part) ** k) for k, p in times.items()), 0) for x, part in share(pool) if x['type'] == 'empty']
        out.append((list(times), whole_, chance, rows))
    return out


def loot_rows(path):
    """The short form for lists: [(item, data, chance, [least, most])]."""
    return [(n, d, levels[0][2], [max(1, min(levels[0][:2])), levels[0][1]], when) for n, d, when, levels in drops(path)]


def tiers(t):
    """Chance of each armour set: a random start, then bonus rolls that may move one set up."""
    odds = {i: 1 / t['initial_range'] for i in range(int(t['initial_range']))}
    for _ in range(int(t['bonus_rolls'])):
        nxt = {}
        for i, p in odds.items():
            nxt[i] = nxt.get(i, 0) + p * (1 - t['bonus_chance'])
            nxt[i + 1] = nxt.get(i + 1, 0) + p * t['bonus_chance']
        odds = nxt
    return odds


def by_difficulty(pool):
    """[(least, most)] of the chance of a pool on easy, normal and hard. It may follow the regional difficulty."""
    out = [(1, 1)] * 3
    for c in pool.get('conditions', []):
        kind = c['condition']
        if kind == 'random_chance':
            each = [(c['chance'],) * 2] * 3
        elif kind == 'random_difficulty_chance':
            each = [(c.get(d, c['default_chance']),) * 2 for d in ('easy', 'normal', 'hard')]
        elif kind == 'random_regional_difficulty_chance':
            each = regional(c['max_chance'])
        else:
            raise Broken(f'equipment condition {kind} is not known to pack.py')
        out = [(a * low, b * high) for (a, b), (low, high) in zip(out, each)]
    return out


def regional(most):
    """The regional difficulty counts for nothing on easy, for 0 to 1 on normal and for 1/8 to 1 on hard."""
    return [(0, 0), (0, most), (most / 8, most)]


def equipment(name):
    """The gear a mob may spawn with, in the tables of the Minecraft Wiki."""
    c = base(entity(name)).get('minecraft:equipment')
    if not c or 'table' not in c or not (PACK / c['table']).exists():
        return ''
    odds, arms, parts, sets = [], {}, [], []
    cells = lambda each: [pct(low) if low == high else f'{pct(low)}–{pct(high)}' for low, high in each]
    for pool in read(c['table'])['pools']:
        chances = by_difficulty(pool)
        if 'tiers' in pool:
            steps_ = tiers(pool['tiers'])
            pieces = [read(x['name'])['pools'] for x in pool['entries']]
            odds += [['穿有盔甲', *cells(chances)], ['盔甲附有魔咒', *cells(regional(pieces[0][0]['entries'][0]['functions'][0]['chance']))]]
            parts = [[word, *(cells(by_difficulty(p))[i] for p in pieces[0])] for i, word in ((1, '普通'), (2, '困难'))]
            sets = [[item_name(p[0]['entries'][0]['name'])[:-2], f'{steps_.get(i, 0) * 100:.2f}%'] for i, p in enumerate(pieces)]
            continue
        only = len(pool['entries']) == 1 and item_name(pool['entries'][0]['name'])
        odds.append([f'持有{only or "武器"}', *cells(chances)])
        spell = [f['chance'] for x in pool['entries'] for f in x.get('functions', []) if f['function'] == 'enchant_random_gear']
        if spell:
            odds.append([f'{only or "武器"}附有魔咒', *cells(regional(spell[0]))])
        if not only:
            for x, part in share(pool):
                arms.setdefault(pct(part), []).append(item_link(x['name']))
    out = table(['', '简单', '普通', '困难'], odds)
    if arms:
        out += '<p>持有的武器是下列之一：</p>' + table(['武器', '每种的概率'], [['、'.join(names), p] for p, names in arms.items()])
    if sets:
        out += '<p>穿有盔甲时，每个部位分别判定，整套盔甲的材料一致：</p>' + table(['', '头盔', '胸甲', '护腿', '靴子'], parts) + table(['盔甲材料', '概率'], sets)
    return out


def biomes(f):
    if 'any_of' in f:
        return '、'.join(map(biomes, f['any_of']))
    if 'all_of' in f:
        no = [NAMES['biomes'][x['value']] for x in f['all_of'] if negative(x)]
        yes = [x for x in f['all_of'] if not negative(x)]
        yes = [x for x in yes if x.get('value') != 'monster'] or yes  # nearly every biome has the tag monster, the other tag says more
        return '、'.join(map(biomes, yes)) + (f'（{"、".join(no)}除外）' if no else '')
    return NAMES['biomes'][f['value']]


def spawning(name, old=False):
    """Where a mob spawns. old puts the vanilla number in front of a changed one."""
    path = f'spawn_rules/{name}.json'
    if not (PACK / path).exists():
        return ''

    def rows(data):
        out = {}
        for c in data['minecraft:spawn_rules']['conditions']:
            if 'minecraft:biome_filter' not in c:
                continue
            light = c.get('minecraft:brightness_filter')
            herd = c.get('minecraft:herd', {})
            herd = herd[0] if isinstance(herd, list) else herd
            out[biomes(c['minecraft:biome_filter'])] = [
                num(c['minecraft:weight']['default']),
                num([herd.get('min_size', 1), herd.get('max_size', 1)]),
                num(light) if light else '不限',
            ]
        return out
    mine, text = rows(read(path)), old and vanilla.fetch(VANILLA, path)
    base = rows(jsonc.Doc(text).data) if text else {}
    body = []
    for biome, cells in mine.items():
        was = base.get(biome)
        body.append([biome, *(c if not was or was[i] == c else f'{was[i]} → {c}' for i, c in enumerate(cells))])
    return table(['生物群系', '生成权重', '每群数量', '亮度'], body)


# ---------- items ----------


@cached
def items():
    """{id: components, name, file and creative category} of every item and block players can hold."""
    out = {}
    for kind in ('item', 'block'):
        for p in sorted((PACK / f'{kind}s').rglob('*.json')):
            d = jsonc.load(p).data[f'minecraft:{kind}']
            told, c = d['description'], d['components']
            if told.get('menu_category', {}).get('is_hidden_in_commands'):  # another face of the moon detector
                continue
            name = c['minecraft:display_name']
            name = name['value'] if isinstance(name, dict) else name
            name = re.sub('§.', '', lang().get(name, name).split('\n')[0])
            out[told['identifier']] = {'c': c, 'name': name, 'file': p.name, 'category': told.get('menu_category', {}).get('category', '')}
    return out


@cached
def food_effects():
    text = (PACK / 'scripts/items.js').read_text(encoding='utf-8')
    body = re.search(r'const BODY = (\[.*?\]);', text, re.S)[1]
    table_ = re.search(r'const FOOD = (\{.*?\n\});', text, re.S)[1].replace(': BODY', ': ' + body)
    return jsonc.Doc(table_.replace("'", '"')).data


def sources(ident):
    out = []
    for name, title in MOBS.items():
        c = base(entity(name))
        path = c.get('minecraft:loot', {}).get('table')
        if path and (PACK / path).exists():
            out += [f'{link(title)}掉落，{pct(p)}' for n, _, p, *_ in loot_rows(path) if n == ident]
        gear = c.get('minecraft:equipment', {})
        if gear.get('table') and (PACK / gear['table']).exists() and ident in json.dumps(read(gear['table'])):
            drop = next((d['drop_chance'] for d in gear.get('slot_drop_chance', []) if d['slot'].endswith('mainhand')), None)
            out.append(f'{link(title)}手持' + (f'，死亡时掉落 {pct(drop)}' if drop else ''))
    out += [f'在{link("满月")}或{link("血月")}击败狂暴僵尸族，{pct(p)}' for n, _, p, *_ in loot_rows('loot_tables/specials/moon_loot.json') if n == ident]
    for it in PLACES.values():
        for chest in it['chests']:
            out += [f'{link(it["name"])}的箱子，{pct(p)}' for n, _, p, *_ in loot_rows(f'loot_tables/chests/{chest}.json') if n == ident]
        for goods in it.get('goods', []):
            out += [f'{link(it["name"])}的陪葬品，{pct(p)}' for n, _, p, *_ in loot_rows(f'loot_tables/{goods}.json') if n == ident]
        if ident in it.get('blocks', []):
            out.append(f'从{link(it["name"])}挖走')
    out += [link('合成') for r in recipes() if r['result'] == ident]
    return out


def item_rows(ident):
    c, rows = items()[ident]['c'], []
    food = c.get('minecraft:food')
    if food:
        rows.append(['食用', f'饱食度 +{num(food["nutrition"])}，饱和度系数 {num(food["saturation_modifier"])}'])
        rows.append(['效果', '<br>'.join(effect(e, a, s) + ('' if p == 1 else f'，{pct(p)} 概率') for p, e, s, a in food_effects()[ident])])
    if 'minecraft:geometry' in c:
        rows.append(['挖掘时间', num(c['minecraft:destructible_by_mining']['seconds_to_destroy']) + ' 秒'])
        rows.append(['爆炸抗性', num(c['minecraft:destructible_by_explosion']['explosion_resistance'])])
        if 'minecraft:light_emission' in c:
            rows.append(['亮度', num(c['minecraft:light_emission'])])
    if 'minecraft:damage' in c:
        rows.append(['近战伤害', '+' + num(c['minecraft:damage'])])
    if 'minecraft:projectile' in c:
        rows.append(['投掷伤害', projectile(c['minecraft:projectile']['projectile_entity'])])
    if 'minecraft:wearable' in c:
        rows.append(['护甲值', '+' + num(c['minecraft:wearable']['protection'])])
    if 'minecraft:durability' in c:
        rows.append(['耐久', num(c['minecraft:durability']['max_durability'])])
    repair = []
    for r in c.get('minecraft:repairable', {}).get('repair_items', []):
        amount = '耐久 +' + num(r['repair_amount']) if isinstance(r['repair_amount'], (int, float)) else '两件耐久相加'
        repair.append('、'.join(item_link(i) for i in r['items']) + '：' + amount)
    if repair:
        rows.append(['修理', '<br>'.join(repair)])
    used = [link('合成') for r in recipes() if ident in r['uses']]
    rows.append(['获得方式', '<br>'.join(sources(ident)) or '目前无法在生存模式中获得'])
    if used:
        rows.append(['用途', '、'.join(dict.fromkeys(used))])
    return rows


@cached
def recipes():
    out = []
    for p in sorted((PACK / 'recipes').glob('*.json')):
        d = jsonc.load(p).data
        kind = next(k for k in d if k.startswith('minecraft:recipe'))
        r = d[kind]
        if kind == 'minecraft:recipe_furnace':
            out.append({'kind': '烧炼', 'grid': [[r['input']]], 'result': r['output'], 'count': 1, 'uses': [r['input']]})
            continue
        if kind == 'minecraft:recipe_shapeless':
            uses = [i['item'] for i in r['ingredients'] for _ in range(i.get('count', 1))]
            grid = [uses[i:i + 2 if len(uses) <= 4 else i + 3] for i in range(0, len(uses), 2 if len(uses) <= 4 else 3)]
        else:
            key = {k: v['item'] for k, v in r['key'].items()}
            uses, grid = list(key.values()), [[key.get(ch) for ch in line] for line in r['pattern']]
        out.append({'kind': '合成', 'shapeless': kind.endswith('shapeless'), 'grid': grid, 'result': r['result']['item'], 'count': r['result'].get('count', 1), 'uses': uses})
    return out


# ---------- digging ----------


@cached
def hardness():
    """{block id: hardness}, from the table the scripts use."""
    text = (PACK / 'scripts/core/hardness.js').read_text(encoding='utf-8')
    groups = jsonc.Doc(re.search(r'export const HARDNESS = (\{.*?\n\});', text, re.S)[1]).data
    return {float(h): names.split() for h, names in groups.items()}


def dig_cells(hard):
    """Digging time for a zombie, a raged one and a raged one while hunting, alone and with every worker."""
    c, d = config()['tiers'], config()['dig']
    out = []
    for tier, speed in (('normal', 1), ('raged', 1), ('raged', d['hunt_speed'])):
        if hard < 0 or hard > c[tier]['max_hardness']:
            out.append('挖不动')
            continue
        t = max(d['min_seconds'], hard * d['seconds_per_hardness']) / (c[tier]['dig_speed'] * speed)
        out.append(f'{num(round(t, 2))}秒' + aside(f'{num(d["workers"])}只：{num(round(t / d["workers"], 2))}秒'))
    return out
