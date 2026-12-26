"""Generate the wiki into site/, and the pages of the in-game almanac, from the pack itself.

    python tools/wiki.py

Numbers come from the pack JSON and scripts/config.js. The prose in wiki/ refers to them with
{{placeholders}}; the build stops when a placeholder points at a value that no longer exists.
Needs: pip install markdown-it-py pillow
"""
import html
import json
import os
import re
import shutil
import sys
from itertools import product
from pathlib import Path

from markdown_it import MarkdownIt
from PIL import Image

import almanac
import jsonc
import structures
import vanilla

ROOT = Path(__file__).resolve().parent.parent
PACK, RES, WIKI, SITE = ROOT / 'resurge_behavior', ROOT / 'resurge_resource', ROOT / 'wiki', ROOT / 'site'
REPO = 'https://github.com/SanJerry007/Resurge-Minecraft-Bedrock-Edition-Addon'
SOURCE = f'{REPO}/blob/{os.environ.get("GITHUB_REF_NAME", "main")}'  # GitHub names the branch it builds the site from
MOONS = ['新月', '峨眉月<br>残月', '上弦月<br>下弦月', '盈凸月<br>亏凸月', '满月']
INDEX = json.loads((WIKI / 'index.json').read_text(encoding='utf-8'))
NAMES = json.loads((WIKI / 'names.json').read_text(encoding='utf-8'))
MOBS = {k: v for g in INDEX['mobs'].values() for k, v in g.items()}
VANILLA = json.loads((ROOT / 'vanilla.json').read_text())['version']
MD = MarkdownIt('commonmark', {'html': True}).enable(['table', 'strikethrough'])
esc = html.escape


class Broken(Exception):
    pass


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


# ---------- formatting ----------

def num(v):
    if isinstance(v, bool):
        return '是' if v else '否'
    if isinstance(v, (int, float)):
        return f'{v:.4f}'.rstrip('0').rstrip('.')
    if isinstance(v, list) and len(v) == 2:
        return num(v[0]) if v[0] == v[1] else f'{num(v[0])}–{num(v[1])}'
    if isinstance(v, dict):
        low = next(k for k in v if 'min' in k)
        return num([v[low], v[low.replace('min', 'max')]])
    return str(v)


def pct(v):
    v = float(v) * 100
    return f'{v:.3g}%' if v < 100 else '100%'


ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI']


def effect(name, amplifier=0, seconds=None):
    tail = f'（{num(seconds)} 秒）' if seconds is not None else ''
    return f'{NAMES["effects"][name]} {ROMAN[int(amplifier) + 1]}{tail}'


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
    key = f'{short}:{num(data)}' if data is not None else short
    names = NAMES['items']
    if key not in names and short not in names:
        raise Broken(f'wiki/names.json: no Chinese name for item {ident}')
    return names.get(key) or names[short]


def item_link(ident, data=None):
    name = esc(item_name(ident, data))
    if ident.startswith('resurge:') and not ident.endswith('_spawn_egg'):
        short = ident.split(':')[1]
        return f'<a class="item" href="#item-{short}"><img src="img/{short}.png" alt="">{name}</a>'
    return name


def table(head, rows, cls=''):
    if not rows:
        return ''
    h = ''.join(f'<th>{x}</th>' for x in head)
    b = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<div class="scroll"><table class="{cls}"><thead><tr>{h}</tr></thead><tbody>{b}</tbody></table></div>'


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
    if not isinstance(row, list) or len(row) != 5:
        raise Broken(f'{ref}: expected five moon levels')
    return [pct(x) if name == 'pct' else num(x) for x in row]


def moontable(spec, mob):
    rows = [part.split('=', 1) for part in spec.split('|')]
    body = [[esc(label.strip()), *moon_row(ref.strip(), mob)] for label, ref in rows]
    return table(['', *(f'<i class="moon" data-moon="{i}"></i>{m}' for i, m in enumerate(MOONS))], body, 'moons')


PHASES = ['满月', '亏凸月', '下弦月', '残月', '新月', '峨眉月', '上弦月', '盈凸月']


def mob_link(name):
    return f'<a href="#{name}">{MOBS[name]}</a>' if name in MOBS else NAMES['mobs'][name]


def phase_icon(phase):
    return f'<img class="phase" src="img/moon-{phase}.png" alt="">'


def nights():
    n, rows = config()['night'], []
    for phase, star in enumerate(n['stars']):
        level = abs(4 - phase)
        kinds = '、'.join(mob_link(m.split(':')[1]) for m, _ in star.get('mobs', []))
        boss = captains(star['last']) if 'last' in star else ''
        gift = f'{num(n["reward_debris"][level])} 个月亮碎片' + ('、1 份月神恩赐' if level >= n['gift_level'] else '')
        rows.append([phase_icon(phase) + PHASES[phase], star['name'], *((kinds, boss, num(n['wave_size'][level]), num(n['sides'][level]), gift) if kinds else ('没有来袭', '', '', '', ''))])
    return table(['月相', '夜晚', '来袭的生物', '最后一波的头领', '每波数量', '方向', '黎明奖励'], rows, 'stack')


def graves():
    rows = []
    for stone in config()['grave']['stones']:
        who = [mob_link(m['type'].split(':')[1]) + ('（幼年）' if m.get('event', '').endswith('baby') else '') + (f'<small>{"、".join(item_name(i) for i in m["gear"].values())}</small>' if 'gear' in m else '') for m in stone['mobs']]
        goods = '' if who else '、'.join(item_link(n) + f' {num(c)}' for n, _, _, c, *_ in loot_rows(f'loot_tables/{stone["loot"]}.json'))
        rows.append([stone['text'], '<br>'.join(f'{who.count(x)} 只{x}' for x in dict.fromkeys(who)) or f'没有人，留着{goods}'])
    return table(['碑文', '里面'], rows)


def captains(last):
    def link(who):
        short = who['type'].split(':')[1]
        name = f'<a href="#{short}">{who["name"]}</a>' if short in MOBS else who['name']
        return f'{num(who["count"])} 只{name}'
    return '、'.join(link(who) for who in last['mobs'])


def clock(t):
    """Game ticks as time of day: 0 is 6:00."""
    minutes = round((t / 1000 + 6) % 24 * 60)
    return f'{minutes // 60}:{minutes % 60:02d}'


# ---------- stats ----------

STATES = [
    ('slime_king', '史莱姆王'), ('slime_large', '大'), ('slime_medium', '中'), ('slime_small', '小'),
    ('out_biome', '其他群系'), ('in_biome', '沙漠或沙滩'), ('dry', '离水'), ('wet', '水中或雨中'), ('hunt_', '猎杀'),
    ('on_duty', '守夜'), ('betrayed', '翻脸'), ('dice_low', '灰光'), ('dice_mid', '金光'), ('dice_high', '红光'), ('power', '充能'), ('death_door', '死门'), ('normal', '平时'), ('baby', '幼年'), ('adult', '成年'),
    ('melee', '近战'), ('ranged', '远程'), ('johnny', '名为 Johnny'), ('collapsed', '散架时'),
]


def label(group):
    return tuple(name for key, name in STATES if key in group.split(':')[-1])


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


def show(found, fmt):
    if not found:
        return ''
    if len(found) == 1 and ('' in found[0][1] or len(found[0][1]) > 1):
        return fmt(found[0][0])
    return '<br>'.join(fmt(v) + (f'<small>{esc("；".join(dict.fromkeys(x for x in s if x)))}</small>' if any(s) else '') for v, s in found)


def attack(c):
    text = num(c['damage'])
    if 'effect_name' in c:
        text += f'，附加 {effect(c["effect_name"], 0, c.get("effect_duration", 0))}'
    return text


def experience(c):
    m = re.search(r'(\d+) \+ \(query\.equipment_count \* Math\.Random\((\d+), ?(\d+)\)\)', str(c['on_death']))
    if m:
        return f'{m[1]}，每件装备再加 {m[2]}–{m[3]}'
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
            text = (f'{damage} 伤害，' if damage not in (None, '0') else '') + f'{num(reach)} 格内，间隔 {gap} 秒'
            state = ''.join(x for x in label(g) if x != '远程')
            out.append(text + (f'<small>{state}</small>' if state else ''))
    return '<br>'.join(dict.fromkeys(out))


def filter_place(f):
    s = json.dumps(f)
    return '沙漠或沙滩' if 'desert' in s else '水中或雨中' if 'in_water_or_rain' in s else ''


def armour(e):
    sensors = [c['minecraft:damage_sensor'] for c in (e['components'], *e.get('component_groups', {}).values()) if 'minecraft:damage_sensor' in c]
    out = {}
    for s in sensors:
        triggers = s.get('triggers', [])
        for t in triggers if isinstance(triggers, list) else [triggers]:
            if 'damage_multiplier' in t and 'cause' not in t:
                out[filter_place(t.get('on_damage', {}).get('filters'))] = 1 - t['damage_multiplier']
    return '<br>'.join(pct(v) + (f'<small>{k}</small>' if k else '') for k, v in sorted(out.items()))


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
    if 'any_of' in f:
        return '、'.join(x for x in map(families, f['any_of']) if x)
    if 'all_of' in f:
        yes = [families(x) for x in f['all_of'] if not negative(x)]
        no = [NAMES['families'][x['value']] for x in f['all_of'] if negative(x) and x['test'] == 'is_family']
        worn = ''.join(NAMES['tags'][x['value']] for x in f['all_of'] if x.get('test') == 'has_tag' and not negative(x))
        text = worn + '、'.join(x for x in yes if x) or ('其他所有生物' if no else '')
        return text + (f'（{"、".join(no)}除外）' if no else '')
    if f.get('test') == 'is_family':
        name = NAMES['families'].get(f['value'])
        if name is None:
            raise Broken(f'wiki/names.json: no Chinese name for family {f["value"]}')
        return f'{name}以外的生物' if negative(f) else name
    return ''


def negative(f):
    return f.get('operator') in ('!=', 'not')


def targets(e):
    out = []
    parts = [(('', e['components']))] + [(''.join(label(g)), c) for g, c in e.get('component_groups', {}).items()]
    for state, c in parts:
        goal = c.get('minecraft:behavior.nearest_attackable_target')
        if not goal:
            continue
        kinds = goal.get('entity_types', [])
        for t in kinds if isinstance(kinds, list) else [kinds]:
            who = families(t.get('filters', {}))
            reach = t.get('max_dist', goal.get('within_radius'))
            if who:
                sight = '，需要看见' if t.get('must_see', goal.get('must_see')) else ''
                far = f'<small>{num(reach)} 格{sight}</small>' if reach else ''
                out.append(who + far + (f'<small>{state}</small>' if state else ''))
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
        '水中速度': show(variants(e, 'minecraft:underwater_movement'), v),
        '击退抗性': show(variants(e, 'minecraft:knockback_resistance', lambda x: x['value']), pct),
        '跟踪距离': show(variants(e, 'minecraft:follow_range'), lambda x: num(x['value']) + ' 格'),
        '主动攻击': targets(e),
        '阳光下燃烧': '是' if 'minecraft:burns_in_daylight' in c else '',
        '阵营': '、'.join(NAMES['families'][f] for f in ('human', 'friend', 'darkness', 'raged') if f in c.get('minecraft:type_family', {}).get('family', [])),
        '掉落经验': reward(e),
    }


def comparison(name):
    mine = stats(entity(name))
    calm = INDEX['calm_form'].get(name)
    if not calm and not original(name):  # a mob of our own, moved by scripts
        return table(['', MOBS[name]], [[k, v] for k, v in mine.items() if v and k != '移动速度'], 'stats')
    other = stats(entity(calm)) if calm else stats(original(name))
    head = ['', f'<a href="#{calm}">{MOBS[calm]}</a>' if calm else '原版', MOBS[name] if calm else '复生']
    rows = []
    for key in mine:
        if mine[key] or other[key]:
            no = '否' if key == '阳光下燃烧' else '无'
            a, b = other[key] or no, mine[key] or no
            rows.append([key, a, b if a == b else f'<b>{b}</b>'])
    return table(head, rows, 'stats')


# ---------- loot, equipment, spawning ----------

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
            looting = f['count']
        elif f['function'] == 'set_data' and not isinstance(f['data'], dict):
            data = f['data']
    return count, looting, data


def loot_rows(table_path):
    rows = []
    for pool in read(table_path)['pools']:
        chance, per_level, kill, who = 1, 0, False, []
        for c in pool.get('conditions', []):
            if c['condition'] == 'killed_by_player_or_pets':
                kill = True
            elif c['condition'] == 'is_baby':
                who.append('幼年')
            elif c['condition'] == 'passenger_of_entity':
                who.append(f'骑着{NAMES["mobs"][c["entity_type"].split(":")[1]]}')
            elif c['condition'] == 'random_chance':
                chance *= c['chance']
            elif c['condition'] == 'random_chance_with_looting':
                chance, per_level = chance * c['chance'], c['looting_multiplier']
        rolls = pool.get('rolls', 1)
        rolls = range(int(rolls['min']), int(rolls['max']) + 1) if isinstance(rolls, dict) else [int(rolls)]
        for x, part in share(pool):
            if x['type'] == 'loot_table':  # the diaries: a table of the same item with different contents
                x = {'name': read(x['name'])['pools'][0]['entries'][0]['name']}
            elif x['type'] != 'item':
                continue
            part = sum(1 - (1 - part) ** n for n in rolls) / len(rolls)
            (low, high), looting, data = entry(x)
            some = (high - max(low, 1) + 1) / (high - low + 1)  # chance that the rolled count is not 0
            more = [f'数量最多 +{num(looting["max"])}' if looting else '', f'概率 +{pct(per_level * part * some)}' if per_level else '']
            rows.append((x['name'], data, chance * part * some, [max(low, 1), high], '，'.join(m for m in more if m), kill, '，'.join(who)))
    return rows


def loot_table(table_path):
    rows = [[item_link(n, d) + (f'<small>{who}</small>' if who else ''), pct(p), num(c), more, '是' if kill else ''] for n, d, p, c, more, kill, who in loot_rows(table_path)]
    if 'chests/' in table_path or 'blocks/' in table_path:
        return table(['物品', '概率', '数量'], [r[:3] for r in rows])
    return table(['物品', '概率', '数量', '每级抢夺', '需玩家击杀'], rows, 'stack')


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


def equipment(name):
    e = entity(name)
    c = base(e).get('minecraft:equipment')
    if not c or 'table' not in c or not (PACK / c['table']).exists():
        return ''
    hand, sets = {}, []
    for pool in read(c['table'])['pools']:
        conditions = pool.get('conditions', [])
        chance = 1
        for x in conditions:
            chance *= x.get('chance', x.get('max_chance', 1))
        regional = any('regional' in x['condition'] for x in conditions)
        most = '最高 ' if regional else ''
        if 'tiers' in pool:
            odds = tiers(pool['tiers'])
            for i, x in enumerate(pool['entries']):
                first = read(x['name'])['pools'][0]['entries'][0]['name']
                sets.append([item_name(first)[:-2], most + pct(chance * odds.get(i, 0))])
        else:
            for x, part in share(pool):
                enchant = next((f['chance'] for f in x.get('functions', []) if f['function'] == 'enchant_random_gear'), None)
                hand.setdefault((most + pct(chance * part), pct(enchant) if enchant else ''), []).append(item_link(x['name']))
    out = table(['手持', '每种的概率', '附魔概率'], [['、'.join(names), *k] for k, names in hand.items()])
    out += table(['护甲套装', '概率'], sets)
    drops = [d for d in c.get('slot_drop_chance', []) if d['drop_chance']]
    slots = {'slot.weapon.mainhand': '主手', 'slot.weapon.offhand': '副手'}
    if drops:
        out += '<p>死亡时掉落装备的概率：' + '、'.join(f'{slots[d["slot"]]} {pct(d["drop_chance"])}' for d in drops) + '。</p>'
    return out


def biomes(f):
    if 'any_of' in f:
        return '、'.join(map(biomes, f['any_of']))
    if 'all_of' in f:
        no = [NAMES['biomes'][x['value']] for x in f['all_of'] if negative(x)]
        return '、'.join(biomes(x) for x in f['all_of'] if not negative(x)) + (f'（{"、".join(no)}除外）' if no else '')
    return NAMES['biomes'][f['value']]


def spawning(name):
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
    mine, text = rows(read(path)), vanilla.fetch(VANILLA, path)
    base = rows(jsonc.Doc(text).data) if text else {}
    body = []
    for biome, cells in mine.items():
        old = base.get(biome)
        body.append([biome, *(c if not old or old[i] == c else f'{old[i]} → <b>{c}</b>' for i, c in enumerate(cells))])
    return table(['群系', '权重', '每群数量', '亮度'], body)


# ---------- developer data ----------

def developer(name):
    mine, base = entity(name), original(name) or {}
    out = [f'<p><code>{esc(mine["description"]["identifier"])}</code>　<a href="{SOURCE}/resurge_behavior/entities/{name}.json">源文件</a></p>']
    for part, title in (('components', '组件'), ('component_groups', '组件组'), ('events', '事件')):
        a, b = mine.get(part, {}), base.get(part, {})
        rows = []
        for key, val in a.items():
            if key.startswith('universal:') or b.get(key) == val:
                continue
            state = ('修改' if key in b else '新增') if base else ''
            body = esc(jsonc.dump(val).rstrip().replace('\t', '  '))
            rows.append(f'<details><summary><code>{esc(key)}</code> {state}</summary><pre>{body}</pre></details>')
        rows += [f'<p class="gone"><code>{esc(k)}</code> 移除</p>' for k in b if k not in a]
        if rows:
            out.append(f'<h4>{title}</h4>' + ''.join(rows))
    return '<details class="dev"><summary>开发者数据</summary>' + ''.join(out) + '</details>'


# ---------- items ----------

@cached
def items():
    out = {}
    for p in sorted((PACK / 'items').glob('*.json')):
        d = jsonc.load(p).data['minecraft:item']
        ident = d['description']['identifier']
        out[ident] = {'c': d['components'], 'name': re.sub('§.', '', d['components']['minecraft:display_name']['value'].split('\n')[0]), 'file': p.name}
    for p in sorted((PACK / 'blocks').glob('*.json')):
        d = jsonc.load(p).data['minecraft:block']
        out[d['description']['identifier']] = {'c': d['components'], 'name': d['components']['minecraft:display_name'], 'file': p.name}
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
            out += [f'<a href="#{name}">{title}</a>掉落，{pct(p)}' for n, _, p, *_ in loot_rows(path) if n == ident]
        gear = c.get('minecraft:equipment', {})
        if gear.get('table') and (PACK / gear['table']).exists() and ident in json.dumps(read(gear['table'])):
            drop = next((d['drop_chance'] for d in gear.get('slot_drop_chance', []) if d['slot'].endswith('mainhand')), None)
            out.append(f'<a href="#{name}">{title}</a>手持' + (f'，死亡时掉落 {pct(drop)}' if drop else ''))
    out += [f'<a href="#moon">满月夜</a>击败狂暴僵尸族，{pct(p)}' for n, _, p, *_ in loot_rows('loot_tables/specials/moon_loot.json') if n == ident]
    for place, it in INDEX['places'].items():
        for chest in it['chests']:
            out += [f'<a href="#{place}">{it["name"]}</a>的箱子，{pct(p)}' for n, _, p, *_ in loot_rows(f'loot_tables/chests/{chest}.json') if n == ident]
        for goods in it.get('goods', []):
            out += [f'<a href="#{place}">{it["name"]}</a>的陪葬品，{pct(p)}' for n, _, p, *_ in loot_rows(f'loot_tables/{goods}.json') if n == ident]
        if ident in it.get('blocks', []):
            out.append(f'从<a href="#{place}">{it["name"]}</a>挖走')
    if ident == 'resurge:soul':
        out.append('怪物的第二条命')
    boss = config()['moonitar']
    if ident == boss['first_reward'] or ident in boss['rewards']:
        out.append(('首次' if ident == boss['first_reward'] else '') + '击败<a href="#moonitar">月神</a>')
    out += ['<a href="#recipes">合成</a>' for r in recipes() if r['result'] == ident]
    return out


def note(short):
    path = ROOT / 'wiki' / 'items' / f'{short}.md'
    return prose(path, None) if path.exists() else ''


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
    used = ['<a href="#recipes">合成</a>' for r in recipes() if ident in r['uses']]
    rows.append(['获得方式', '<br>'.join(sources(ident)) or '目前无法在生存模式中获得'])
    if used:
        rows.append(['用途', '、'.join(dict.fromkeys(used))])
    return rows


def items_page():
    out = []
    for title, group in INDEX['items'].items():
        out.append(f'<h2>{title}</h2>')
        for short in group:
            ident = f'resurge:{short}'
            body = ''.join(f'<tr><td>{a}</td><td>{b}</td></tr>' for a, b in item_rows(ident))
            out.append(f'<article class="thing" id="item-{short}"><img src="img/{short}.png" alt=""><div><h3>{esc(items()[ident]["name"])}</h3>'
                       f'{note(short)}<div class="scroll"><table class="plain">{body}</table></div></div></article>')
    return ''.join(out)


@cached
def recipes():
    out = []
    for p in sorted((PACK / 'recipes').glob('*.json')):
        d = jsonc.load(p).data
        kind = next(k for k in d if k.startswith('minecraft:recipe'))
        r = d[kind]
        if kind == 'minecraft:recipe_furnace':
            out.append({'kind': '烧炼', 'grid': [[r['input']]], 'result': r['output'], 'count': 1, 'uses': [r['input']]})
        else:
            key = {k: v['item'] for k, v in r['key'].items()}
            grid = [[key.get(ch) for ch in line] for line in r['pattern']]
            out.append({'kind': '合成', 'grid': grid, 'result': r['result']['item'], 'count': r['result'].get('count', 1), 'uses': list(key.values())})
    return out


def recipes_page():
    def cell(i):
        if not i:
            return '<span></span>'
        short = i.split(':')[1]
        inner = f'<img src="img/{short}.png" alt="{item_name(i)}">' if i.startswith('resurge:') else item_name(i)
        return f'<span>{inner}</span>'
    out = []
    for r in recipes():
        grid = ''.join(cell(i) for line in r['grid'] for i in line)
        out.append(f'<article class="recipe"><h2>{item_name(r["result"])}</h2><p>{r["kind"]}</p><div class="craft">'
                   f'<div class="grid" style="--n:{len(r["grid"][0])}">{grid}</div><b>→</b><div>{item_link(r["result"])} × {num(r["count"])}</div></div></article>')
    return ''.join(out)


# ---------- prose ----------

def steps(chain):
    """A list of what turns into what."""
    names = NAMES['blocks']
    return '\n'.join(f'- {names[a.split(":")[1]]} → {names[b.split(":")[1]]}' for a, b in chain.items())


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
        out.append(f'{num(round(t, 2))} 秒<small>{num(d["workers"])} 只合挖 {num(round(t / d["workers"], 2))} 秒</small>')
    return out


def digtable(names):
    of = {n: h for h, group in hardness().items() for n in group}
    for n in names:
        if n not in of:
            raise Broken(f'digtimes: no block {n} in hardness.js')
    return table(['方块', '普通形态', '狂暴形态', '狂暴形态猎杀中'], [[NAMES['blocks'][n], *dig_cells(of[n])] for n in names], 'stack')


def hardness_page():
    rows = []
    for h, names in sorted(hardness().items(), key=lambda x: (x[0] < 0, x[0])):
        ids = ''.join(f'<code>{n}</code>' for n in names)
        title = num(h) if h >= 0 else '不可破坏'
        rows.append([title, *dig_cells(h), f'<details{" open" if len(names) < 13 else ""}><summary>{len(names)} 种</summary><div class="ids">{ids}</div></details>'])
    return ('<p>挖掘时间只由方块硬度决定，计算方法见<a href="#dig">挖掘与背包</a>。</p>'
            '<p><input id="block-search" type="search" placeholder="输入方块 ID，例如 cobblestone" aria-label="筛选方块" autocomplete="off"></p>'
            + table(['硬度', '普通形态', '狂暴形态', '狂暴形态猎杀中', '方块'], rows, 'stack blocks'))


def fill(text, mob=None):
    def one(m):
        head, _, rest = m[1].strip().partition(' ')
        if head == 'include':
            name, _, tier = rest.partition(' ')  # 0 for the calm form, 1 for the raged one
            return fill((WIKI / f'skills/{name}.md').read_text(encoding='utf-8').replace('%TIER%', tier), mob)
        if head == 'moontable':
            return moontable(rest, mob)
        if head == 'nights':
            return nights()
        if head == 'ruins':
            return num(read('worldgen/structure_sets/ruins.json')['minecraft:structure_set']['placement']['spacing'] * 16)
        if head == 'graves':
            return graves()
        if head == 'captains':
            return captains(value(rest, mob))
        if head == 'clock':
            v = value(rest, mob)
            return '、'.join(clock(t) for t in (v if isinstance(v, list) else [v]))
        if head == 'digtimes':
            return digtable(rest.split())
        if head == 'steps':
            return steps(value(rest, mob))
        if head == 'effects':
            if rest.startswith('controller '):
                name, _, path = rest.split(' ', 1)[1].partition(':')
                return effects(walk(controller(name), path, rest))
            found = value(rest, mob)
            if isinstance(found[0], list):
                return '、'.join(effect(e, a, t) for e, t, a in found)
            return effects(found)
        if head == 'weight':
            ref, i = rest.rsplit(' ', 1)
            w = [x['weight'] for x in value(ref, mob)]
            return pct(w[int(i)] / sum(w))
        if head == 'pct':
            if rest.startswith('loot '):
                name, _, path = rest[5:].partition(':')
                return pct(walk(read(f'loot_tables/{name}.json'), path, rest))
            return pct(value(rest, mob))
        if head == 'ticks':
            return num(value(rest, mob) / 20)
        if head == 'pct_rest':
            return pct(1 - value(rest, mob))
        if head == 'loot':
            return loot_table(f'loot_tables/{rest}.json')
        if head == 'vanilla':
            name, _, path = rest.partition(':')
            return num(walk(original(name), path, rest))
        if head == 'family':
            has = [k for k in MOBS if rest in base(entity(k))['minecraft:type_family']['family']]
            return '、'.join(f'[{MOBS[k]}](#{k})' for k in has)
        if head == 'targets':
            return table(['生物', '目标'], [[f'<a href="#{k}">{MOBS[k]}</a>', targets(entity(k))] for k in rest.split()], 'stack')
        return num(value(m[1].strip(), mob))
    return re.sub(r'\{\{(.+?)\}\}', one, text)


def prose(path, mob=None):
    try:
        return MD.render(fill(path.read_text(encoding='utf-8'), mob))
    except Broken as e:
        raise Broken(f'{path.relative_to(ROOT).as_posix()}: {e}') from None


def changelog():
    text = (ROOT / '更新日志.md').read_text(encoding='utf-8')
    parts = re.split(r'(?m)^# +(?=\d{8} *-)', text)[1:]
    out = []
    for i, part in enumerate(parts):
        title, _, body = part.partition('\n')
        body = re.split(r'(?m)^# ', body)[0]
        body = re.sub(r'(?s)<!--.*?-->', '', body)
        body = re.sub(r'(?ms)^( *)```mermaid\n(.*?)^ *```', lambda m: '\n'.join(
            f'{m[1]}- {a} → {b}' for a, b in re.findall(r'(\S+) *--> *(\S+)', m[2])) + '\n', body)
        day, _, version = title.replace(' ', '').partition('-')
        head = f'{version} <small>{day[:4]}-{day[4:6]}-{day[6:]}</small>'
        out.append(f'<details class="release"{" open" if i == 0 else ""}><summary>{head}</summary>{MD.render(body)}</details>')
    return ''.join(out).replace('<table>', '<div class="scroll"><table>').replace('</table>', '</table></div>')


# ---------- images ----------

@cached
def atlas():
    return {**read_res('textures/item_texture.json')['texture_data'], **read_res('textures/terrain_texture.json')['texture_data']}


def images():
    out = SITE / 'img'
    out.mkdir()
    for ident, it in items().items():
        key, short = it['c'].get('minecraft:icon') or it['c']['minecraft:material_instances']['*']['texture'], ident.split(':')[1]
        if (RES / f'models/blocks/{short}.geo.json').exists():
            portrait(short, 'blocks').save(out / f'{short}.png')
        else:
            shutil.copy(RES / (atlas()[key]['textures'] + '.png'), out / f'{short}.png')
    for name in INDEX['calm_form']:
        client = read_res(f'entity/{name}.entity.json')['minecraft:client_entity']['description']
        sprite(Image.open(RES / (client['textures']['default'] + '.tga')).convert('RGBA'), 'skeleton' in name).save(out / f'{name}.png')
    for name in MOBS:
        if (RES / f'models/entity/{name}.geo.json').exists() and (RES / f'textures/entity/{name}.png').exists():
            portrait(name, 'entity').save(out / f'{name}.png')
    for ruin in structures.RUINS:
        ruin().picture().save(out / f'{ruin.__name__}.png')
    for phase in range(8):
        sky_moon(phase).save(out / f'moon-{phase}.png')


def sky_moon(phase):
    """One moon of the sheet the game draws in the sky. The sky adds it to the night, so black means nothing there."""
    sheet = Image.open(RES / 'textures/environment/moon_phases.png').convert('RGB')
    size = sheet.width // 4
    x, y, rim = phase % 4 * size, phase // 4 * size, size * 7 // 32
    tile = sheet.crop((x + rim, y + rim, x + size - rim, y + size - rim))
    out = Image.new('RGBA', tile.size)
    for at in product(range(tile.width), range(tile.height)):
        color = tile.getpixel(at)
        light = max(color)
        if light:
            out.putpixel(at, (*(c * 255 // light for c in color), light))
    return out


def portrait(name, kind):
    """The front of our own model: the front face of every cube, far ones first."""
    skin = Image.open(RES / f'textures/{kind}/{name}.png').convert('RGBA')
    faces = []
    for bone in read_res(f'models/{kind}/{name}.geo.json')['minecraft:geometry'][0]['bones']:
        turn = round(bone.get('rotation', [0, 0, 0])[1] / 90) % 4
        for c in bone.get('cubes', []):
            (x, y, z), (w, h, d), (u, v) = c['origin'], c['size'], c['uv']
            for _ in range(turn):  # the small moons are the same cube turned around the body
                x, z = -z - d, x
            faces.append((z, x, y + h, skin.crop((u + d, v + d, u + d + w, v + d + h))))
    left, top = min(f[1] for f in faces), max(f[2] for f in faces)
    out = Image.new('RGBA', (max(int(f[1]) + f[3].width for f in faces) - int(left) + 1, int(top) + 1))
    for z, x, y, face in sorted(faces, key=lambda f: -f[0]):
        out.alpha_composite(face, (int(x - left), int(top - y)))
    return out.crop(out.getbbox())


def read_res(rel):
    return jsonc.load(RES / rel).data


def sprite(skin, thin):
    """The front of a mob, put together from its own texture."""
    body = Image.new('RGBA', (16, 32))
    arm, leg = ((42, 18, 2), (2, 18, 2)) if thin else ((44, 20, 4), (4, 20, 4))

    def put(x, y, w, h, at, flip=False):
        piece = skin.crop((x, y, x + w, y + h))
        body.alpha_composite(piece.transpose(Image.FLIP_LEFT_RIGHT) if flip else piece, at)
    put(20, 20, 8, 12, (4, 8))
    ax, lx = (2, 5) if thin else (0, 4)
    put(*arm, 12, (ax, 8))
    put(*arm, 12, (16 - ax - arm[2], 8), True)
    put(*leg, 12, (lx, 20))
    put(*leg, 12, (16 - lx - leg[2], 20), True)
    put(8, 8, 8, 8, (4, 0))
    if skin.height == 64:  # only the drowned model has a second layer
        put(40, 8, 8, 8, (4, 0))
    return body


# ---------- the almanac in the game ----------

ICON = 'textures/items/'
EGGS = {'evocation_illager': 'evoker', 'villager_v2': 'villager', 'zombie_villager_v2': 'zombie_villager'}
OWN_ICONS = {'moonitar': 'moon_scepter', 'night_watcher': 'night_watcher_bow_standby'}  # they have no egg


def almanac_pages():
    """The same prose as the wiki, cut down to what is worth reading in the middle of a game."""
    def node(title, html_, icon=None, ident=None, pages=None):
        return {'title': title, 'text': almanac.text(html_), 'icon': icon, 'id': ident, 'pages': pages}

    def drops(table_path):
        return '、'.join(f'{item_name(n, d)} {num(c)}（{pct(p)}{"，" + who if who else ""}）' for n, d, p, c, _, _, who in loot_rows(table_path))

    def mob(name, title):
        note, rows = WIKI / f'mobs/{name}.md', []
        intro, sep, skills = (prose(note, name) if note.exists() else '').partition('<h3>')
        if (PACK / f'entities/{name}.json').exists():
            rows = [(k, v) for k, v in stats(entity(name)).items() if v and k in ('生命值', '减伤', '免疫', '近战伤害', '远程攻击')]
            path = base(entity(name)).get('minecraft:loot', {}).get('table')
            if path and (PACK / path).exists():
                rows.append(('掉落', drops(path)))
        short = INDEX['calm_form'].get(name, name)
        icon = atlas()[OWN_ICONS[name]]['textures'] if name in OWN_ICONS else f'{ICON}spawn_eggs/spawn_egg_{EGGS.get(short, short)}'
        return node(title, intro + table(['', ''], rows) + sep + skills, icon, name)

    def item(short):
        ident = f'resurge:{short}'
        body = note(short) + table(['', ''], [r for r in item_rows(ident) if r[0] != '用途'])
        for r in recipes():
            if r['result'] == ident:
                grid = '<br>'.join(' | '.join(item_name(i) if i else '空' for i in line) for line in r['grid'])
                body += f'<h3>{r["kind"]}，得到 {num(r["count"])} 个</h3><p>{grid}</p>'
        c = items()[ident]['c']
        key = c.get('minecraft:icon') or c['minecraft:material_instances']['*']['texture']
        return node(items()[ident]['name'], body, atlas()[key]['textures'])

    def place(name, it):
        chests = ''.join(f'<h3>{"木桶" if i else "箱子"}</h3><p>{drops(f"loot_tables/chests/{c}.json")}</p>' for i, c in enumerate(it['chests']))
        return node(it['name'], prose(WIKI / f'places/{name}.md') + chests, ident=name)

    return [
        node('怪物', '', ICON + 'spawn_eggs/spawn_egg_zombie', pages=[node(g, '', pages=[mob(k, v) for k, v in m.items()]) for g, m in INDEX['mobs'].items()]),
        node('物品', '', ICON + 'moon_debris', pages=[node(g, '', pages=[item(k) for k in m]) for g, m in INDEX['items'].items()]),
        node('地点', '', ICON + 'map_filled', pages=[place(k, v) for k, v in INDEX['places'].items()]),
        node('规则', '', ICON + 'book_writable', pages=[node(v, prose(WIKI / f'mechanics/{k}.md'), ident=k) for k, v in INDEX['mechanics'].items()]),
    ]


# ---------- pages ----------

def mob_page(name):
    e = entity(name)
    note = WIKI / f'mobs/{name}.md'
    text = prose(note, name) if note.exists() else ''
    if not (PACK / f'entities/{name}.json').exists():
        return text  # changed by scripts only
    intro, _, skills = text.partition('<h3>')
    art = f'<img class="sprite" src="img/{name}.png" alt="{MOBS[name]}">' if (SITE / f'img/{name}.png').exists() else ''
    out = [f'<div class="lead">{art}<div>{intro}{comparison(name)}</div></div>']
    if skills:
        out.append(f'<h2>技能</h2><h3>{skills}')
    loot = base(e).get('minecraft:loot', {}).get('table')
    if loot and (PACK / loot).exists():
        out.append('<h2>掉落物</h2>' + loot_table(loot))
        if name in INDEX['calm_form']:
            out.append('<p>在满月夜死亡时，还可能掉落<a href="#moon">月亮的馈赠</a>。</p>')
    gear = equipment(name)
    if gear:
        out.append('<h2>装备</h2>' + gear)
    spawn = spawning(name)
    if spawn:
        out.append('<h2>自然生成</h2>' + spawn)
    return ''.join(out) + developer(name)


def place_page(name, it):
    chests = ''.join('<h2>箱子</h2>' + loot_table(f'loot_tables/chests/{c}.json') for c in it['chests'][:1])
    chests += ''.join('<h2>木桶</h2>' + loot_table(f'loot_tables/chests/{c}.json') for c in it['chests'][1:])
    lead, more, rest = prose(WIKI / f'places/{name}.md').partition('<h3>')
    return f'<div class="lead"><img class="ruin" src="img/{name}.png" alt="{it["name"]}"><div>{lead}</div></div>{more}{rest}{chests}'


def home_data():
    c = config()
    level = lambda v: [num(x) for x in v]
    n, r, s = c['tiers']['normal'], c['tiers']['raged'], c['squad']
    return [
        ['死而复生的概率', rebirth()],
        ['每秒进入猎杀', hunt()],
        ['僵尸自带方块', level(n['start_blocks'])],
        ['狂暴僵尸自带方块', level(r['start_blocks'])],
        ['小队人数', level(s['size'])],
        ['进攻方向', level(s['routes'])],
    ]


def home():
    data = home_data()
    numbers = ''.join(f'<div><dt>{k}</dt><dd>{v[4]}</dd></div>' for k, v in data)
    picks = ''.join(f'<button type="button" id="moon-{i}" data-level="{i}" aria-pressed="{str(i == 4).lower()}"><i class="moon" data-moon="{i}"></i>{m}</button>' for i, m in enumerate(MOONS))
    raged = ''.join(f'<a href="#{k}"><img src="img/{k}.png" alt=""><span>{MOBS[k]}</span></a>' for k in INDEX['calm_form'])
    nights = '<h2>夜晚</h2><p class="links nights">' + ''.join(f'<a href="#night">{phase_icon(i)}{PHASES[i]}<b>{star["name"]}</b></a>' for i, star in enumerate(config()['night']['stars'])) + '</p>'
    groups = ''.join(f'<h2>{g}</h2><p class="links">' + ''.join(f'<a href="#{k}">{v}</a>' for k, v in m.items()) + '</p>' for g, m in INDEX['mobs'].items())
    groups += '<h2>地点</h2><p class="links">' + ''.join(f'<a href="#{k}">{v["name"]}</a>' for k, v in INDEX['places'].items()) + '</p>'
    rules = '<h2>机制</h2><p class="links">' + ''.join(f'<a href="#{k}">{v}</a>' for k, v in INDEX['mechanics'].items()) + '</p>'
    return (f'<div class="hero"><canvas id="sky" width="60" height="60" aria-hidden="true"></canvas><div class="title"><h1>复生</h1><p>基岩版生存附加包。每种月相的夜晚，来的怪物都不一样。</p>'
            f'<div class="picks" role="group" aria-label="月相">{picks}</div><dl id="numbers">{numbers}</dl></div><div class="crowd">{raged}</div></div>'
            f'<div class="index">{nights}{groups}{rules}</div>')


def build():
    files, notes = {p.stem for p in (PACK / 'entities').glob('*.json')}, {p.stem for p in (WIKI / 'mobs').glob('*.md')}
    missing = (files - set(MOBS) - set(INDEX['no_page'])) | (set(MOBS) - files - notes) | (notes - set(MOBS))
    if missing:
        raise Broken(f'wiki/index.json does not match the entities and wiki/mobs: {", ".join(sorted(missing))}')
    if sorted(f'resurge:{k}' for g in INDEX['items'].values() for k in g) != sorted(items()):
        raise Broken('wiki/index.json does not list every item exactly once')
    SITE.mkdir(exist_ok=True)  # kept, because a preview server may be running in it
    shutil.rmtree(SITE / 'img', ignore_errors=True)
    images()
    pages = [('home', '首页', home())]
    pages += [(k, v, mob_page(k)) for k, v in MOBS.items()]
    pages += [(k, v['name'], place_page(k, v)) for k, v in INDEX['places'].items()]
    pages += [('items', '物品', items_page()), ('recipes', '合成与烧炼', recipes_page())]
    pages += [(k, v, prose(WIKI / f'mechanics/{k}.md')) for k, v in INDEX['mechanics'].items()]
    pages.append(('hardness', '方块硬度与挖掘时间', hardness_page()))
    pages.append(('changelog', '更新日志', changelog()))

    def links(entries):
        return ''.join(f'<a href="#{k}">{v}</a>' for k, v in entries)
    nav = links([('home', '首页')]) + ''.join(f'<h2>{g}</h2>{links(m.items())}' for g, m in INDEX['mobs'].items())
    nav += f'<h2>地点</h2>{links((k, v["name"]) for k, v in INDEX["places"].items())}'
    nav += f'<h2>物品</h2>{links([("items", "物品"), ("recipes", "合成与烧炼")])}<h2>机制</h2>{links([*INDEX["mechanics"].items(), ("hardness", "方块硬度")])}<h2>版本</h2>{links([("changelog", "更新日志")])}'
    main = ''.join(f'<section id="{k}" data-title="{v}">{"" if k == "home" else f"<h1>{v}</h1>"}{body}</section>' for k, v, body in pages)
    version = '.'.join(num(x) for x in jsonc.load(PACK / 'manifest.json').data['header']['version'])
    page = (WIKI / 'theme/page.html').read_text(encoding='utf-8')
    for key, val in {'NAV': nav, 'MAIN': main, 'VERSION': version, 'VANILLA': VANILLA.lstrip('v'), 'REPO': REPO, 'SOURCE': SOURCE,
                     'DATA': json.dumps(home_data(), ensure_ascii=False)}.items():
        page = page.replace(f'%{key}%', val)
    (SITE / 'index.html').write_text(page, encoding='utf-8', newline='\n')
    for f in ('style.css', 'app.js'):
        shutil.copy(WIKI / 'theme' / f, SITE / f)
    almanac.write(PACK / 'scripts/almanac_pages.js', almanac_pages(), {k: MOBS.get(k) or NAMES['mobs'][k] for k in dict.fromkeys(m.split(':')[1] for star in config()['night']['stars'] for m, _ in star.get('mobs', []))})
    print(f'{len(pages)} pages -> {SITE / "index.html"}')


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    try:
        build()
    except Broken as e:
        sys.exit(f'wiki build stopped: {e}')
