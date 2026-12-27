"""The pictures of the wiki, drawn while it is built. Nothing of the vanilla game is stored in the repository.

A picture has a name: mob:zombie_raged, mob:zombie:baby, mob:zombie:iron_armor+iron_sword, block:resurge:gravestone, item:resurge:tooth,
structure:graveyard, structure:graveyard:back, moon:满月, moon:血月, stage:dig_wall (blocks and mobs of wiki/stages/dig_wall.json),
wave:满月, wave:血月, wave:遭遇, wave:下界 (what the moon detector shows above the hotbar).
The same name is drawn once per build.
"""
import hashlib
import html
import json
import re
import shutil
from pathlib import Path

import numpy as np
from PIL import Image

import moon_veil
import pack
import render
from pack import Broken

OUT = None  # the folder img/ of the site; set by wiki.py
esc = html.escape
sizes = {}  # file name -> (width, height) of everything drawn in this build


def save(name, draw):
    """Address of a picture; draw() makes it the first time it is asked for."""
    file = re.sub(r'[^\w.-]+', '-', name, flags=re.A).strip('-')
    if not name.isascii():
        file += hashlib.sha1(name.encode()).hexdigest()[:6]
    file += '.png'
    if file not in sizes:
        try:
            im = draw()
        except (KeyError, IndexError, StopIteration) as e:
            raise Broken(f'picture {name}: nothing is called {e}') from e
        except (TypeError, ValueError) as e:
            raise Broken(f'picture {name}: cannot be drawn like this: {e}') from e
        render.save(im, OUT / file)
        sizes[file] = im.size
    return f'img/{file}', *sizes[file]


def tag(src, width, height, alt='', smooth=False):
    """Pixel art keeps its hard edges; a rendered picture that is made smaller is marked smooth."""
    return f'<img{" class=smooth" if smooth else ""} src="{src}" width="{round(width)}" height="{round(height)}" alt="{esc(alt)}" loading="lazy" decoding="async">'


# ---------- large pictures ----------

STATES = {  # what a mob looks like in a state of ours: arguments of render.mob_layers. render.VARIANTS has more for some mobs
    'baby': dict(queries={'is_baby': 1}),
    'charged': dict(queries={'is_powered': 1}),
    'attacking': dict(variables={'attack_state': 1}),
    'still': dict(play=('animation.resurge.back_turned',)),
    'lying': dict(play=('animation.resurge.vigil_lie',)),
    'blocking': dict(also=('animation.player.shield_block_main_hand',)),
}
# how a body lies before its second life: the shapes in animations/body and animations/pose, zombie for everyone who is not listed
SHAPES = {**dict.fromkeys(('drowned', 'vindicator', 'evocation_illager'), 'drowned'), **dict.fromkeys(('spider', 'cave_spider'), 'spider'), **dict.fromkeys(('creeper', 'witch'), 'creeper'),
          'parched': 'parched', 'enderman': 'enderman'}
ARMOUR = ('leggings', 'boots', 'chestplate', 'helmet')
VIEWS = {'': -45, 'back': 135, 'left': 45, 'right': -135}


def full_id(name):
    return next((i for i in render.own_entities() if i == f'resurge:{name}'), f'minecraft:{name}')


def mob_layers(name):
    """What to draw for zombie, zombie:baby, zombie:fallen, zombie:swing@0.2 or zombie:iron_armor+iron_sword: states, moves, suits and pieces of armour, what it holds and, as left_dirt, the block in its left hand."""
    name, _, states = name.partition(':')
    ident = full_id(name)
    if states in render.VARIANTS.get(ident, {}):
        return render.layers_of(name, states)
    how = dict(render.MOBS.get(ident, {}))
    for part in filter(None, states.split('+')):
        if part.isdigit():  # the size of a slime
            how['queries'] = {**how.get('queries', {}), 'variant': int(part)}
        elif part == 'fallen':
            how.update(also=(f"animation.resurge.lie_{SHAPES.get(name, 'zombie')}",), now=1.0)
        elif '@' in part:  # one of our animations at some second
            move, _, second = part.partition('@')
            how.update(also=(f'animation.resurge.{move}',), now=float(second))
        elif part in STATES:
            for key, val in STATES[part].items():
                how[key] = {**how.get(key, {}), **val} if isinstance(val, dict) else val
        elif part.endswith('_armor'):
            kind = {'iron': 'iron', 'zombie_leather': 'resurge:zombie_leather'}.get(part[:-6], part[:-6])
            how['wear'] = tuple(f'{kind if ":" in kind else "minecraft:" + kind}_{x}' for x in ARMOUR)
        elif part.endswith(ARMOUR):
            how['wear'] = (*how.get('wear', ()), render.full(part))
        elif part.startswith('left_'):
            how['carry'] = render.full(part[5:])
        else:
            how['hold'] = render.full(part)
    return render.mob_layers(ident, **how)


def drawn_size(name):
    """How many times larger than its model the game draws a mob: the scale of its behaviour, a young one having its own, times the scale of its looks."""
    name, _, states = name.partition(':')
    young, own = 'baby' in states, 1
    if (pack.PACK / f'entities/{name}.json').exists():
        own = next((v['value'] for v, s in pack.variants(pack.entity(name), 'minecraft:scale') if any('幼年' in x for x in s) == young), 1)
    return own * render.growth(full_id(name), {'is_baby': 1} if young else {'variant': int(states)} if states.isdigit() else {})


def mob(name):
    return render.draw(mob_layers(name), (600, 600))


def item(ident):
    """An icon with every texel as a square."""
    im = icon_image(ident)
    k = max(1, 160 // max(im.size))
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def block(ident):
    return render.block(ident)


def structure(name, view=''):
    return render.structure(name, yaw=VIEWS[view])


def large(ref):
    kind, _, rest = ref.partition(':')
    if kind == 'mob':
        return lambda: mob(rest)
    if kind == 'block':
        return lambda: block(rest)
    if kind == 'item':
        return lambda: item(rest)
    if kind == 'structure':
        name, _, view = rest.partition(':')
        return lambda: structure(name, view)
    if kind == 'moon':
        return lambda: sky(rest)
    if kind == 'wave':
        return lambda: wave(rest)
    if kind == 'scene':
        return lambda: scene(rest)
    if kind == 'stage':
        return lambda: stage(rest)
    raise Broken(f'{ref}: no such kind of picture')


def picture(ref, width=None, alt='', height=None):
    """An <img> that fits the width and the height."""
    src, w, h = save(ref, large(ref))
    k = min([1, *([width / w] if width else []), *([height / h] if height else [])])
    alt = re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]', r'\1', alt)
    return tag(src, w * k, h * k, alt, not ref.startswith(('item:', 'moon:', 'wave:')))


# ---------- moons ----------


def sheet():
    """The eight vanilla moons in the order of getMoonPhase."""
    im = Image.open(render.fetch('textures/environment/moon_phases.png')).convert('RGB')
    size = im.width // 4
    return [im.crop((i % 4 * size, i // 4 * size, (i % 4 + 1) * size, (i // 4 + 1) * size)) for i in range(8)]


@pack.cached
def tints():
    return {e['name']: np.array(e['tint']) for e in pack.config()['moon']['events'].values()}


def moon_of(name):
    """Phase and event of 残月, 血月 or 残月:血月. An event alone has a full moon."""
    phase, _, event = (name or PHASES[0]).partition(':')
    return (PHASES[0], phase) if phase in tints() else (phase, event)


@pack.cached
def veils():
    """What each event lays over the 32 by 32 pixels around the moon: one picture that multiplies it and one that is added."""
    out = {}
    for ident, e in pack.config()['moon']['events'].items():
        im = np.asarray(Image.open(pack.ROOT / f'resurge_resource/textures/entity/moon_veil/{ident}.png').convert('RGBA')).astype(float) / 255
        shade, light = (im[y:y + h, x:x + w] for x, y, w, h in (moon_veil.MOON_AT, moon_veil.RING_AT))
        out[e['name']] = np.ones((32, 32, 3)) if ident == 'visitor' else shade[..., :3], light[..., :3] * light[..., 3:]
    return out


def disc(name):
    """A moon without the night around it: light becomes opacity. The black disc of an eclipse is wider than the moon it covers."""
    phase, event = moon_of(name)
    a, dark, half = np.asarray(sheet()[PHASES.index(phase)]).astype(float) / 255, 0, 4
    if event:
        shade, light = veils()[event]
        a, dark = np.minimum(a * shade + light, 1), 1 - shade.max(2)
        if dark.max() > .5:
            a, half = light, moon_veil.RIM
    hides = np.maximum(a.max(2), dark)
    out = np.dstack([a / np.maximum(hides[..., None], 1e-6), hides])[16 - half:16 + half, 16 - half:16 + half]
    return Image.fromarray((out * 255 + .5).astype(np.uint8), 'RGBA')


NIGHT = (10, 12, 26, 255)


def small_moon(name):
    """The moon on a dark square: on a light page it could not be seen."""
    moon = disc(name)
    out = Image.new('RGBA', (moon.width + 4, moon.height + 4), NIGHT)
    out.alpha_composite(moon, (2, 2))
    return out


def corona(name, high, wide, x, y, step):
    """The light an event adds around a moon with its middle at x, y, every pixel of it drawn step wide."""
    event, out = moon_of(name)[1], np.zeros((high, wide, 3))
    if event and veils()[event][0].max(2).min() > 0:  # an eclipse has only its rim
        row, col = np.mgrid[0:high, 0:wide]
        row, col = (row - y) // step + 16, (col - x) // step + 16
        near = (abs(row - 15.5) < 16) & (abs(col - 15.5) < 16) & (np.maximum(abs(row - 15.5), abs(col - 15.5)) > 4)
        out[near] = veils()[event][1][row[near], col[near]] * 255
    return out


def sky(name):
    """The moon in a piece of night sky."""
    moon, event = disc(name), moon_of(name)[1]
    k = 144 // moon.width
    moon = moon.resize((moon.width * k, moon.height * k), Image.NEAREST)
    size, out = 300, np.zeros((300, 300, 4), np.uint8)
    out[:] = NIGHT
    if event:
        out[..., :3] = np.minimum(out[..., :3] + tints()[event] ** 2 * 255 * .1 + corona(name, size, size, size // 2, size // 2, k), 255)
    rng = np.random.default_rng(7)
    for x, y, b in zip(rng.integers(0, size // 3, 40) * 3, rng.integers(0, size // 3, 40) * 3, rng.integers(70, 190, 40)):
        out[y:y + 3, x:x + 3, :3] = b
    at = (size - moon.width) // 2
    out[at:at + moon.height, at:at + moon.width] = NIGHT  # no stars in front of the dark side
    im = Image.fromarray(out, 'RGBA')
    im.alpha_composite(moon, (at, at))
    return im


PHASES = ['满月', '亏凸月', '下弦月', '残月', '新月', '蛾眉月', '上弦月', '盈凸月']


SKIES = {None: ('0b1030', '1b2355', '3a3f86', '6d63a8', 'b48fb8', 'e3b9b2'),  # from the top of the sky down to the hills
         '血月': ('120509', '210811', '350c19', '4d1220', '68192a', '842733'),
         '日蚀': ('1c2a57', '22315f', '2a3a68', '354470', '434f78', '565d7f'),
         '现身': ('2b2d31', '383b41', '4b4f57', '60656e', '757a83', '878c94')}
GROUND = ('2f5a46', '274d3d', '376850', '1f4034', '417657')
LIGHT = {None: (1, 1, 1), '血月': (.8, .5, .5), '日蚀': (.85, .85, .9), '现身': (.5, .47, .45)}  # on the ground


def rgb(code):
    return [int(code[i:i + 2], 16) for i in (0, 2, 4)]


def landscape(event, seed, ground=126):
    """A night with hills, 554 by 300 pixels. An event has a sky of its own: the eclipse is seen by day. ground: where the meadow begins.

    event may also be a phase, or both: 残月:血月."""
    kind = moon_of(event)[1] or None
    wide, high = 277, 150  # drawn at half the size
    rng = np.random.default_rng(sum(map(ord, seed)))
    x, y = np.arange(wide), np.arange(high)[:, None]
    stops = np.array([rgb(c) for c in SKIES[kind]], float)
    at = np.minimum(y / (ground - 9), .9999) * (len(stops) - 1)
    low, part = at.astype(int), (np.floor(at % 1 * 4 + (x + y) % 2 * .5) / 4)[..., None]  # four steps to the next colour, with a chequered edge
    out = stops[low] * (1 - part) + stops[low + 1] * part
    stars = {'日蚀': 0, '现身': 60}.get(kind, 190)
    for sx, sy, b in zip(rng.integers(0, wide, stars), rng.integers(0, high * 3 // 5, stars), rng.choice([.25, .45, .8], stars)):
        out[sy, sx] += (255 - out[sy, sx]) * b
    moon = disc(event)
    moon = moon.resize([n * (44 // moon.width) for n in moon.size], Image.NEAREST)
    left, top = wide * 4 // 5 - moon.width // 2, 40 - (126 - ground) * 3 // 4
    out = np.minimum(out + corona(event, high, wide, left + moon.width // 2, top + moon.height // 2, 5), 255)
    im = Image.fromarray(out.astype(np.uint8)).convert('RGBA')
    im.alpha_composite(moon, (left, top))
    out = np.asarray(im.convert('RGB')).astype(float).copy()
    for k, (height, base, waves, shift) in enumerate(((9, 96, 2, .4), (7, 108, 3, 2.2), (4, 119, 4, 1.1))):  # hills, the nearest darkest
        ridge = (base + ground - 126 - height * (np.sin(2 * np.pi * waves * x / wide + shift) + .4 * np.sin(2 * np.pi * (waves * 3 + 1) * x / wide))).astype(int)
        land = y >= ridge
        for tx, tall in zip(rng.integers(0, wide, 24 - 8 * k), rng.integers(7, 15, 24 - 8 * k)):  # firs
            for j in range(tall):
                half = int(j % 4 * .9 + j * .18)
                land[ridge[tx] - tall + j, max(0, tx - half):tx + half + 1] = True
        far = (.8, .55, .25)[k] if kind == '现身' else 0  # how much of it the mist takes
        out[land] = stops[1] * (.95 - .2 * k) * (1 - far) + stops[-1] * far
    tones = np.array([rgb(c) for c in GROUND], float) * LIGHT[kind]
    soil = tones[np.repeat(rng.integers(0, len(tones), (high, wide // 3 + 1)), 3, 1)[:, :wide]]
    front = y >= ground + (3 * np.sin(4 * np.pi * x / wide + 1)).astype(int)
    out[front] = soil[front]
    return Image.fromarray(out.astype(np.uint8)).convert('RGBA').resize((wide * 2, high * 2), Image.NEAREST)


def in_front(im, front):
    im.alpha_composite(front, ((im.width - front.width) // 2, im.height - front.height - 12))
    return im.convert('RGB')


def scene(ref):
    """The night behind a structure: scene:graveyard, or scene:moon_altar:血月 with the moon of an event."""
    name, _, event = ref.partition(':')
    return in_front(landscape(event, ref), render.structure(name, box=(300, 225)))


# ---------- blocks and mobs together ----------


@pack.cached
def colours():
    """The colours the scripts give their dust."""
    text = (pack.PACK / 'scripts/core/fx.js').read_text(encoding='utf-8')
    return {k: [float(x) for x in v.split(',')] for k, v in re.findall(r'(\w+): \[([\d., ]+)\]', text.split('TONE = {')[1].split('}')[0])}


def specks(points, colour, sizes, view):
    """The particles of core/fx.js at some places, turned to the viewer: dust of a colour, or the dots of a warning ring. sizes are halves of their sides in pixels of a block."""
    right, up, ahead = view
    look = render.texture('textures/particle/resurge_mote') * np.array([*colour, 1], np.float32) if colour else render.texture('textures/particle/resurge_mark')
    rows = [[*(p - right * h + up * h), *(right * 2 * h), *(up * -2 * h), *-ahead, 4 * i % look.shape[1], 0, 4, 4] for i, (p, h) in enumerate(zip(points, sizes))]
    return render.Layer([np.array(rows, float)], look, look.shape[1::-1], flat=True)


def bolt(foot, high, view, rng):
    """A stroke of lightning that ends at foot: a crooked line of light in a pale glow."""
    right, _, ahead = view
    n = max(4, round(high * 1.5))
    path = [foot + np.array([0, 16 * high * i / n, 0]) + right * (rng.uniform(-9, 9) if i else 0) for i in range(n + 1)]

    def line(half, colour, near, blend):
        rows = [[*(a - right * half - ahead * near), *(right * 2 * half), *(b - a), *-ahead, 0, 0, 1, 1] for a, b in zip(path, path[1:])]
        return render.Layer([np.array(rows, float)], np.array([[colour]], np.float32), (1, 1), blend=blend, flat=True)
    return [line(3.2, (.62, .7, 1, .4), 0, 'mix'), line(1.1, (.96, .97, 1, 1), 1, None)]


def stage(name):
    """What wiki/stages/<name>.json describes, seen from the south-east:

    floors  from the lowest up; each a list of rows from north to south with a letter for every block from west to east
    blocks  letter -> "stone" or ["oak_stairs", {"weirdo_direction": 0}]
    structure  "graveyard": a whole structure of the pack, its corner at 0 0 0, instead of the floors or together with them
    mobs    [["zombie:baby", x, y, z, "south"]]: where its feet are, counted in blocks from 0 0 0, and where it looks, a side or degrees
    items   [["resurge:cold_ember", x, y, z]]: lying or falling items
    motes   [["dust", x, y, z, how far they spread, count]]: colours of core/fx.js; rings [[x, y, z, radius]]: where something is about to land
    bolts   [[x, y, z, height]]: lightning that strikes there
    yaw     another point of view: 135 south-west, 45 north-west, -45 north-east; pitch: 30 is usual, 90 from above
    night   "", an event, a phase or both (残月:血月): hills and a moon behind it, and a meadow to stand on, so that floors may be empty
    """
    path = pack.WIKI / f'stages/{name}.json'
    if not path.exists():
        raise Broken(f'stage:{name}: no file wiki/stages/{name}.json')
    s = json.loads(path.read_text(encoding='utf-8'))
    placed = list(cells(s['structure'])) if 'structure' in s else []
    for y, floor in enumerate(s.get('floors', [])):
        for z, row in enumerate(floor):
            for x, letter in enumerate(row):
                if letter not in ' .':
                    what = s['blocks'][letter]
                    block, states = what if isinstance(what, list) else (what, {})
                    placed.append((x, y, z, render.full(block), {**render.facing('south', block), **states}))
    layers = render.block_layers(placed)
    at = lambda x, y, z: np.array([-16 * x, 16 * y, 16 * z], float)
    for who, x, y, z, *side in s.get('mobs', []):
        turn = render.TURN.get(side[0], side[0]) if side else render.TURN['south']
        size = drawn_size(who)
        for layer in mob_layers(who):
            layer.rows = render.turned(layer.rows, render.slide(*at(x, y, z)) @ render.matrix((0, turn, 0), scale=(size,) * 3))
            layers.append(layer)
    yaw, pitch = s.get('yaw', -135), s.get('pitch', 30)
    view, rng = render.camera(yaw, pitch), np.random.default_rng(3)
    for ident, x, y, z in s.get('items', []):
        right, up, ahead = view
        icon = np.asarray(icon_image(render.full(ident)).convert('RGBA'), np.float32) / 255
        layers.append(render.Layer([np.array([[*(at(x, y, z) - right * 4 + up * 9), *(right * 8), *(up * -8), *-ahead, 0, 0, *icon.shape[1::-1]]], float)], icon, icon.shape[1::-1], flat=True))
    for tone, x, y, z, spread, count in s.get('motes', []):
        layers.append(specks([at(x, y, z) + rng.uniform(-16, 16, 3) * spread for _ in range(count)], colours()[tone], rng.uniform(.9, 1.6, count), view))
    for x, y, z, radius in s.get('rings', []):
        n = int(np.ceil(radius * 5))
        layers.append(specks([at(x + radius * np.cos(i / n * 2 * np.pi), y + .15, z + radius * np.sin(i / n * 2 * np.pi)) for i in range(n)], None, [1.5] * n, view))
    for x, y, z, high in s.get('bolts', []):
        layers += bolt(at(x, y, z), high, view, rng)
    box = (500, 250) if 'night' in s else (640, 480)
    front = render.draw(layers, box, yaw=yaw, pitch=pitch, light=render.mob_light if s.get('mobs') else render.block_light)
    if 'night' not in s:
        return front
    shade = np.asarray(front) * [*(.55 + .38 * tints().get(moon_of(s['night'])[1], np.array([.55, .7, 1]))), 1]
    return in_front(landscape(s['night'], name, 78), Image.fromarray(shade.astype(np.uint8)))


def wave(name):
    """The dial and the wave above the hotbar, put together from the font the way scripts/detector.js does it."""
    font = Image.open(pack.RES / 'font/glyph_F7.png').convert('RGBA')
    glyph = lambda row, n=0: font.crop((n % 16 * 16, (row + n // 16) * 16, n % 16 * 16 + 16, (row + n // 16) * 16 + 16))
    long = lambda row, at=11: [glyph(row, (at + 16 * (5 - k)) % 32) for k in range(5)] if row >= 0 else [glyph(15)] * 5
    dial, phase = {'血月': 8, '日蚀': 16, '现身': 24}.get(name, 0), PHASES.index(name) if name in PHASES else 0
    cells = long(8 if name == '血月' else 2 * abs(4 - phase) - 2)
    if name in ('现身', '遭遇'):  # static in the direction of what is near
        cells[1 if name == '现身' else 3] = glyph(11 if name == '现身' else 12, 3)
    if name == '下界':
        cells = long(-1)
    out = Image.new('RGBA', (104, 16))
    for x, part in enumerate([glyph(15, 1) if name == '下界' else glyph(13, dial + phase), *cells]):
        out.alpha_composite(part, (x * 16 + 8 * (x > 0), 0))
    return out.resize((312, 48), Image.NEAREST)


# ---------- small pictures ----------

def face(name):
    """The front of a mob's head."""
    return render.portrait(name)


def egg_image(name):
    d = render.client(full_id(name)).get('spawn_egg')
    if not d:
        return None
    if 'texture' in d:
        return as_image(render.texture(render.icon_texture(f'minecraft:{d["texture"]}', d.get('texture_index', 0))))
    base, spots = (render.texture(f'textures/items/{n}') for n in ('spawn_egg', 'spawn_egg_overlay'))
    out = Image.new('RGBA', (16, 16))
    for tex, key in ((base, 'base_color'), (spots, 'overlay_color')):
        c = d[key].lstrip('#')
        out.alpha_composite(as_image(tex * np.array([*(int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)), 1], np.float32)))
    return out


def as_image(tex):
    return Image.fromarray((np.clip(tex, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA')


def icon_image(ident):
    """The inventory picture of an item: its icon, or its block seen from the corner. minecraft:potion:21 has a data value."""
    if ident.endswith('_spawn_egg'):
        return egg_image(ident.split(':')[-1].removesuffix('_spawn_egg'))
    return render.item(ident, 32)


def small_block(ident):
    return render.item(ident, 32)


def drawing(kind, ident):
    if kind == 'item':
        return icon_image(ident)
    if kind == 'block':
        return small_block(ident if ':' in ident else f'minecraft:{ident}')
    if kind == 'mob':
        return face(ident)
    if kind == 'effect':
        return as_image(render.texture(f'textures/{EFFECTS.get(ident, f"ui/{ident}_effect")}'))
    if kind == 'moon':
        return small_moon(ident)
    if kind == 'ui':
        return as_image(render.texture(f'textures/ui/{ident}'))
    raise Broken(f'icon {kind}:{ident}: no such kind')


EFFECTS = {'instant_health': 'items/potion_bottle_heal', 'instant_damage': 'items/potion_bottle_harm'}  # these two have no picture of their own
SIZE = {'ui': 9, 'effect': 18}


def icon(kind, ident, alt='', size=None):
    """A picture the size of a letter."""
    if kind == 'biome':
        return ''
    src, w, h = save(f'icon-{kind}-{ident}', lambda: drawing(kind, ident))
    size = size or SIZE.get(kind, 16)
    k = size / max(w, h)
    return tag(src, w * k, h * k, alt, max(w, h) > size * 1.5)


def boxed(ident, on=''):
    name = pack.item_name(ident)
    src, w, h = save(f'icon-item-{ident}', lambda: icon_image(ident))
    note = f' data-note="{ident}"' if ident.startswith('resurge:') else ''
    page = pack.item_page(ident, text=tag(src, 32, 32, name)).replace(' class="extiw"', '', 1)
    return re.sub('<([ab]) ', rf'<\1 class="item{on}" data-tip="{esc(name)}"{note} ', page, count=1)


def slot(ident, count=1, big=False):
    """A box of the inventory with an item in it; several items take turns."""
    several = isinstance(ident, tuple)
    inner = ''.join(boxed(x, ' is-on' if i == 0 else '') for i, x in enumerate(ident)) if several else boxed(ident)
    number = f'<span class="count" role="img" aria-label="{count:g}个">{"".join(f"""<i style="--d:{d}"></i>""" for d in f"{count:g}")}</span>' if count != 1 else ''
    return f'<span class="slot{" big" if big else ""}{" cycle" if several else ""}">{inner}{number}</span>'


def egg(name):
    """The spawn egg of a mob in its box."""
    im = egg_image(name)
    if im is None:
        return ''
    src, _, _ = save(f'egg-{name}', lambda: im)
    title = f'{esc(pack.mob_name(name))}刷怪蛋'
    return f'<span class="slot"><span class="item" data-tip="{title}" data-note="{full_id(name)}_spawn_egg" tabindex="0">{tag(src, 32, 32, title)}</span></span>'


def page_icon(page, size=None):
    """The picture that stands for a page in the boxes at the foot: `icon: item:minecraft:clock` in its header, or its own."""
    if 'icon' in page.meta:
        kind, _, ident = page.meta['icon'].partition(':')
        return icon(kind, ident, size=size)
    if page.kind == 'mobs':
        return icon('mob', page.id, size=size)
    if page.kind in ('items', 'blocks'):
        return icon('item', f'resurge:{page.id}', size=size)
    return ''


# ---------- structures ----------


@pack.cached
def cells(name):
    path = next((pack.PACK / 'structures').rglob(name + '.mcstructure'))
    return render.structure_blocks(path)


def size_of(name):
    return tuple(max(c[i] for c in cells(name)) - min(c[i] for c in cells(name)) + 1 for i in range(3))


def blocks_of(name):
    out = {}
    for _, _, _, ident, _ in cells(name):
        if ident not in ('minecraft:structure_void', 'minecraft:structure_block', 'minecraft:jigsaw'):
            out[ident] = out.get(ident, 0) + 1
    return out


def layers(name):
    """Every floor seen from above, lowest first."""
    out = []
    for i, plan in enumerate(render.floors(name)):
        src, w, h = save(f'plan-{name}-{i + 1}', lambda: plan)
        out.append(f'<li><div class="thumb-box">{tag(src, w, h, f"第{i + 1}层")}</div><div class="caption">第{i + 1}层</div></li>')
    return f'<ul class="gallery plan">{"".join(out)}</ul>'


# ---------- sounds ----------


def sounds(ident):
    """Addresses of our own files behind a sound id. A sound of the vanilla game has none here."""
    told, out = pack.read_res('sounds/sound_definitions.json')['sound_definitions'].get(ident, {}), []
    for x in told.get('sounds', []):
        file = Path((x['name'] if isinstance(x, dict) else x) + '.ogg')
        to = OUT.parent / file
        to.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(pack.RES / file, to)
        out.append(file.as_posix())
    return out


def remember():
    """After a full build: tools/render_index.json lists the vanilla files, so that the next clean build downloads only those."""
    render.remember()
