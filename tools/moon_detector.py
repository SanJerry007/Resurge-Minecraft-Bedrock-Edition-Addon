"""Draw the moon detector (月相检测仪) and write its files into both packs. Run it after changing something here.

    python tools/moon_detector.py

An item cannot change its picture while the game runs, so every face of the dial is an item of its own: eight moon phases,
each calm, in the colour of an event, or covered in static. scripts/detector.js swaps them. Only the calm full moon,
resurge:moon_detector, can be crafted and shows up in the creative menu.
Needs: pip install numpy pillow
"""
import json
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image

import jsonc

ROOT = Path(__file__).resolve().parent.parent
PACK, RES = ROOT / 'resurge_behavior', ROOT / 'resurge_resource'
NAME = 'moon_detector'
SIGNS = ['calm', 'blood', 'eclipse', 'visitor', 'noise']
FACES = [(phase, sign, '_'.join([NAME, *([sign] if sign != 'calm' else []), *([str(phase)] if phase else [])])) for sign in SIGNS for phase in range(8)]


# ---------- the picture, 16 by 16 ----------


def colour(text, alpha=255):
    return *(int(text[i:i + 2], 16) for i in (0, 2, 4)), alpha


RIM = [colour(c) for c in ('6b3a0e', 'b26411', 'e3a51a', 'fad64a', 'fff3a6')]  # dark outline to highlight
TONES = {sign: [colour(c) for c in tones.split()] for sign, tones in {  # lit, shade, crater, dark side, dial, edge of the dial, lamp
    'calm': 'fbf8e6 e9e1c8 bfb497 3d3370 191430 2c2452 c9d4ff',
    'blood': 'ff5a4a e0322b a3161f 4a0f1c 22060d 3d0b16 ff3b30',
    'eclipse': 'd8fffb 6fe9e4 2f9fae 0f4756 04202a 0a3340 4ff2ea',
    'visitor': 'fff6b8 ffd84a d99a18 5c3d08 2a1b03 443009 ffd23f',
    'noise': 'fbf8e6 e9e1c8 bfb497 3d3370 191430 2c2452 ffffff',
}.items()}
# The square moon of the sky in the order of getMoonPhase: L lit, S shade, C crater, . dark side, o rim of the new moon
MOONS = [
    ['LLLLLS', 'LLCLLL', 'LLLLSC', 'LCLLLL', 'LLLLLS', 'SLLSCS'],
    ['LLLS..', 'LLCLS.', 'LLLLS.', 'LCLLS.', 'LLLLS.', 'SLLS..'],
    ['LLS...', 'LLC...', 'LLS...', 'LCS...', 'LLS...', 'SLS...'],
    ['LLS...', 'LS....', 'L.....', 'L.....', 'LS....', 'SLS...'],
    ['oooooo', 'o....o', 'o....o', 'o....o', 'o....o', 'oooooo'],
]
MOONS += [[row[::-1] for row in MOONS[8 - phase]] for phase in (5, 6, 7)]
STRIPS = {'calm': '........', 'blood': '.##..##.', 'eclipse': '.##..+..', 'visitor': '#.#.#.#.', 'noise': '#.##+.#+'}  # the wave under the moon
LAMP = (7, 1)  # this pixel always has the colour of the sign; the lamp and the bars of the held model take it from here


def between(a, b):
    return tuple((x + y) // 2 for x, y in zip(a, b))


def icon(phase, sign):
    im = Image.new('RGBA', (16, 16))
    px = im.load()
    lit, shade, crater, dark, dial, edge, lamp = TONES[sign]
    for y in range(16):
        for x in range(16):
            dx, dy = x - 7.5, y - 7.5
            d = math.hypot(dx, dy)
            light = -(dx + dy) / d / math.sqrt(2)  # it comes from the top left
            if d <= 5.2:
                px[x, y] = edge if d > 4.4 else dial
            elif d <= 6.1:  # the inner edge is lit the other way
                px[x, y] = RIM[1] if light > 0 else RIM[3]
            elif d <= 7:
                px[x, y] = RIM[4] if light > 0.8 else RIM[3] if light > 0.1 else RIM[2] if light > -0.6 else RIM[1]
            elif d <= 7.95:
                px[x, y] = RIM[0] if light < 0.55 else RIM[1]
    tones = {'L': lit, 'S': shade, 'C': crater, '.': dark, 'o': between(dark, shade)}
    for row, line in enumerate(MOONS[phase]):
        for column, k in enumerate(line):
            px[5 + column, 4 + row] = tones[k]
    if sign == 'noise':
        rng = random.Random(phase)
        for _ in range(9):
            x, y = rng.randint(4, 11), rng.randint(4, 10)
            px[x, y] = rng.choice([lamp, colour('8b88a8')])
    for column, k in enumerate(STRIPS[sign]):
        if k != '.' and px[4 + column, 11][3]:
            px[4 + column, 11] = lamp if k == '#' else between(lamp, dial)
    if sign == 'calm':
        for column in range(1, 7):
            px[4 + column, 11] = dark
    px[LAMP] = px[LAMP[0] + 1, LAMP[1]] = colour('8f86c9') if sign == 'calm' else lamp
    return im


# ---------- the wave on the action bar: font/glyph_F7.png, 16 by 16 characters of 16 pixels ----------
# Rows 0 to 3 are the waves of the calm moon and the three events, 4 to 6 static, weak to strong. One wave is 32 pixels long,
# and column c starts 2c pixels into it. Rows 8 and 9 hold the dials.

WAVE = 32


def bump(x, at, half, high):
    distance = min(abs(x - at), WAVE - abs(x - at))
    return high * max(0, 1 - distance / half)


WAVES = {
    'calm': lambda x: 2 * math.sin(math.radians(x * 360 / WAVE)),
    'blood': lambda x: bump(x, 2, 2.2, 6) - bump(x, 5, 1.6, 3) + bump(x, 11, 2, 4) - bump(x, 13.5, 1.5, 2),
    'eclipse': lambda x: math.sin(math.radians(x * 90)) * (bump(x, 5, 7, 6) + bump(x, 21, 6, 2.4)),
    'visitor': lambda x: bump(x % 8 + 8, 9, 2.5, 6) - 0.5,
}


def cell(sign, column, static=0):
    """One character. It is opaque from edge to edge, or the game would cut it to its contents."""
    _, _, _, dark, dial, _, lamp = TONES[sign]
    im = Image.new('RGBA', (16, 16))
    px = im.load()
    for x in range(16):
        for y in range(1, 15):
            px[x, y] = *(dark if y in (1, 14) else dial)[:3], 190
    if static:
        rng = random.Random(f'noise{static}{column}')
        heights = [0, *(rng.choice([-1, 1]) * rng.uniform(0.3, 1) * static * 2 for _ in range(15)), 0]
    else:
        heights = [WAVES[sign]((2 * column + x) % WAVE) for x in range(17)]
    for x in range(16):
        a, b = sorted((round(7.5 - heights[x]), round(7.5 - heights[x + 1])))
        for y in range(max(2, a), min(13, b) + 1):
            px[x, y] = lamp
    return im


def glyphs():
    sheet = Image.new('RGBA', (256, 256))
    for column in range(16):
        for row, sign in enumerate(WAVES):
            sheet.paste(cell(sign, column), (column * 16, row * 16))
        for static in (1, 2, 3):
            sheet.paste(cell('noise', column, static), (column * 16, (3 + static) * 16))
    for i, sign in enumerate(WAVES):
        for phase in range(8):
            sheet.paste(icon(phase, sign), ((i % 2 * 8 + phase) * 16, (8 + i // 2) * 16))
    return sheet


# ---------- the model in the hand: the icon, half a unit per pixel, with a raised moon, eight moving bars and a lamp ----------

UNIT = 0.5


def solid(px, py, w, h, near, far, front, edge, back=None):
    """A box over pixels of the icon. front, edge and back say where in the icon the faces get their colour: [u, v, width, height]."""
    face = lambda r: {'uv': r[:2], 'uv_size': r[2:]}
    uv = {'north': face(front), 'east': face(edge), 'west': face(edge), 'up': face(edge), 'down': face(edge)}
    if back:
        uv['south'] = face(back)
    return {'origin': [px * UNIT - 4, (16 - py - h) * UNIT, near], 'size': [w * UNIT, h * UNIT, round(far - near, 3)], 'uv': uv}


def geometry():
    alpha, rows = icon(0, 'calm').getchannel('A').load(), []
    for y in range(16):
        xs = [x for x in range(16) if alpha[x, y]]
        run = (min(xs), len(xs))
        if rows and rows[-1][0] == run:
            rows[-1][2] += 1
        else:
            rows.append([run, y, 1])
    lamp = [*LAMP, 1, 1]
    dial = [{**solid(x, y, w, h, -0.8, -0.8, [x, y, w, h], lamp), 'uv': {'north': {'uv': [x, y], 'uv_size': [w, h]}}} for x, y, w, h in ((3, 5, 10, 6), (4, 4, 8, 1), (4, 11, 8, 1), (5, 3, 6, 1), (5, 12, 6, 1))]
    bones = [
        {'name': 'case', 'pivot': [0, 4, 0], 'binding': 'q.item_slot_to_bone_name(c.item_slot)', 'cubes': [solid(x, y, w, h, -0.75, 0.75, [x, y, w, h], [0, 7, 1, 1], [2, 7, 1, 1]) for (x, w), y, h in rows]},
        {'name': 'dial', 'parent': 'case', 'pivot': [0, 4, 0], 'cubes': dial},
        {'name': 'moon', 'parent': 'dial', 'pivot': [0, 4, 0], 'cubes': [solid(5, 4, 6, 6, -1.3, -0.8, [5, 4, 6, 6], [5, 9, 1, 1])]},
        {'name': 'lamp', 'parent': 'dial', 'pivot': [0, 7.25, -0.75], 'cubes': [solid(*LAMP, 2, 1, -1.05, -0.75, [*LAMP, 2, 1], lamp)]},
    ]
    for i in range(8):
        x = (4 + i) * UNIT - 3.93
        bones.append({'name': f'bar{i}', 'parent': 'dial', 'pivot': [round(x + 0.18, 3), 2, -1], 'cubes': [{'origin': [round(x, 3), 2, -1.05], 'size': [0.36, 1, 0.1], 'uv': {'north': {'uv': [*LAMP], 'uv_size': [1, 1]}}}]})
    return {'format_version': '1.16.0', 'minecraft:geometry': [{
        'description': {'identifier': f'geometry.{NAME}', 'texture_width': 16, 'texture_height': 16, 'visible_bounds_width': 3, 'visible_bounds_height': 3, 'visible_bounds_offset': [0, 0.5, 0]},
        'bones': bones,
    }]}


# ---------- where the hand holds it ----------


def move(x, y, z):
    m = np.eye(4)
    m[:3, 3] = x, y, z
    return m


def turn(x, y, z):
    (cx, sx), (cy, sy), (cz, sz) = ((math.cos(math.radians(a)), math.sin(math.radians(a))) for a in (x, y, z))
    m = np.eye(4)
    m[:3, :3] = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]]) @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    return m


HANDS = {  # what the game does to an item in each hand
    'first_main': move(-8.5, 12, 12) @ turn(-95, 45, 115) @ move(1, -31, 0),
    'first_off': move(-6, -9, 0),
    'third_main': move(5, 22, 0) @ turn(18, 0, 0) @ move(1, -31, 1),
    'third_off': move(-5, 22, 0) @ turn(18, 0, 0) @ move(-1, -31, 1),
}


def on_screen(right, up, distance, pitch, yaw):
    """A place in the first-person view: right and up as shares of half the screen, 16 units of distance are one block."""
    half = distance * math.tan(math.radians(70.25 / 2))
    return move(-right * half * 16 / 9, 27.41 + up * half, distance) @ turn(pitch, yaw, 0)


def facing(center, normal):
    """A place beside the body, with the dial turned to normal."""
    z = -np.array(normal, float) / np.linalg.norm(normal)
    y = np.array([0, 0, -1.])
    y -= z * (y @ z)
    y /= np.linalg.norm(y)
    m = np.eye(4)
    m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = np.cross(y, z), y, z, center
    return m


POSES = {
    'first_main': on_screen(0.56, -0.5, 16, 20, -18),
    'first_off': on_screen(-0.6, -0.6, 19, 20, 18),
    'third_main': facing((5, 13, -8), (-0.25, 1, 0.9)),
    'third_off': facing((-5, 13, -8), (0.25, 1, 0.9)),
}


def pose(hand):
    """The numbers an animation needs to bring the model there."""
    m = np.linalg.inv(HANDS[hand]) @ POSES[hand]
    (x, y, z), r = m[:3, 3], m[:3, :3]
    angles = -math.atan2(r[2, 1], r[2, 2]), math.asin(max(-1, min(1, r[2, 0]))), math.atan2(r[1, 0], r[0, 0])
    return {'position': [round(float(v), 1) for v in (-x, y - 4, z)], 'rotation': [round(math.degrees(a), 1) for a in angles]}


# ---------- how the bars move ----------


def spike(time, period, at, sharp, high):
    return f'{high} * math.max(0, 1 - math.abs(math.mod({time}, {period}) - {at}) * {sharp})'


def height(sign, i):
    """Molang for bar i. Bar 7 shows the newest reading, and the others follow it."""
    time = lambda lag: f'q.life_time + {round(20 - (7 - i) * lag, 2)}'
    if sign == 'calm':
        return f'0.45 + 0.2 * math.sin(q.life_time * 200 + {i * 45})'
    if sign == 'blood':
        return f'0.12 + {spike(time(0.05), 0.8, 0.08, 14, 0.88)} + {spike(time(0.05), 0.8, 0.32, 14, 0.55)}'
    if sign == 'eclipse':
        return f'0.12 + {spike(time(0.1), 1.6, 0.2, 6, 0.88)} + {spike(time(0.1), 1.6, 0.9, 6, 0.35)}'
    if sign == 'visitor':
        return f'0.12 + {spike(time(0.05), 0.25, 0.06, 18, 0.88)}'
    return f'0.2 + 0.4 * math.abs(math.sin(q.life_time * {611 + i * 97})) + 0.4 * math.abs(math.sin(q.life_time * {1733 - i * 59}))'


def animations():
    out = {hand: {'case': pose(hand)} for hand in HANDS}
    for sign in SIGNS:
        out[sign] = {**{f'bar{i}': {'scale': [1, height(sign, i), 1]} for i in range(8)}, 'lamp': {'scale': f'0.7 + 0.5 * ({height(sign, 7)})'}}
    return {'format_version': '1.10.0', 'animations': {f'animation.{NAME}.{k}': {'loop': True, 'bones': bones} for k, bones in out.items()}}


# ---------- the files ----------


def item(phase, sign, name):
    shown = name == NAME
    return {'format_version': '1.21.90', 'minecraft:item': {
        'description': {'identifier': f'resurge:{name}', 'menu_category': {'category': 'equipment'} if shown else {'category': 'none', 'is_hidden_in_commands': True}},
        'components': {
            'minecraft:icon': name, 'minecraft:display_name': {'value': '月相检测仪\n§7读数正常。§r'}, 'minecraft:max_stack_size': 1,
            'minecraft:allow_off_hand': True, 'minecraft:hand_equipped': False, 'minecraft:tags': {'tags': [f'resurge:{NAME}']},
        },
    }}


def attachable(phase, sign, name):
    hands = {'first_main': "c.is_first_person && c.item_slot == 'main_hand'", 'first_off': "c.is_first_person && c.item_slot != 'main_hand'",
             'third_main': "!c.is_first_person && c.item_slot == 'main_hand'", 'third_off': "!c.is_first_person && c.item_slot != 'main_hand'"}
    return {'format_version': '1.10.0', 'minecraft:attachable': {'description': {
        'identifier': f'resurge:{name}', 'materials': {'default': 'entity_alphatest'}, 'textures': {'default': f'textures/items/{NAME}/{name}'}, 'geometry': {'default': f'geometry.{NAME}'},
        'render_controllers': [f'controller.render.{NAME}.case', f'controller.render.{NAME}.glow'],
        'animations': {**{h: f'animation.{NAME}.{h}' for h in hands}, 'wave': f'animation.{NAME}.{sign}'},
        'scripts': {'animate': [*({h: when} for h, when in hands.items()), 'wave']},
    }}}


def render_controllers():
    """The case takes the light of the world, the dial glows."""
    part = lambda visible, **more: {'geometry': 'Geometry.default', 'materials': [{'*': 'Material.default'}], 'textures': ['Texture.default'], 'part_visibility': visible, **more}
    return {'format_version': '1.10.0', 'render_controllers': {
        f'controller.render.{NAME}.case': part([{'*': False}, {'case': True}]),
        f'controller.render.{NAME}.glow': part([{'*': True}, {'case': False}], ignore_lighting=True),
    }}


def put(path, content):
    path.parent.mkdir(parents=True, exist_ok=True)
    if isinstance(content, Image.Image):
        content.save(path, optimize=True)
    else:
        path.write_text(json.dumps(content, ensure_ascii=False, indent='\t') + '\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    for face in FACES:
        put(PACK / f'items/{NAME}/{face[2]}.json', item(*face))
        put(RES / f'attachables/{NAME}/{face[2]}.json', attachable(*face))
        put(RES / f'textures/items/{NAME}/{face[2]}.png', icon(*face[:2]))
    put(RES / f'models/entity/{NAME}.geo.json', geometry())
    put(RES / f'animations/{NAME}.animation.json', animations())
    put(RES / f'render_controllers/{NAME}.render_controllers.json', render_controllers())
    put(RES / 'font/glyph_F7.png', glyphs())
    atlas = RES / 'textures/item_texture.json'
    data = jsonc.load(atlas).data
    kept = {k: v for k, v in data['texture_data'].items() if not k.startswith(NAME)}
    put(atlas, {**data, 'texture_data': {**kept, **{name: {'textures': f'textures/items/{NAME}/{name}'} for _, _, name in FACES}}})
    print(f'{len(FACES)} faces')
