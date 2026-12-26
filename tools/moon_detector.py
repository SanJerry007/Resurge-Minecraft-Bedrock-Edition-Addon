"""Draw the moon detector (月相检测仪) and write its files into both packs. Run it after changing something here, or the speed of
a wave in scripts/config.js.

    python tools/moon_detector.py

An item cannot change its picture while the game runs, so every face of the dial is an item of its own: eight moon phases,
each as usual, red, with a black bite, ash-white or covered in static, and one dark face for the other dimensions.
scripts/detector.js swaps them. Only the usual full moon, resurge:moon_detector, can be crafted and shows up in the creative menu.
Needs: pip install numpy pillow
"""
import json
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image

import jsonc
import pack

ROOT = Path(__file__).resolve().parent.parent
PACK, RES = ROOT / 'resurge_behavior', ROOT / 'resurge_resource'
NAME = 'moon_detector'
SIGNS = ['calm', 'blood', 'eclipse', 'visitor', 'noise']
FACES = [(phase, sign, '_'.join([NAME, *([sign] if sign != 'calm' else []), *([str(phase)] if phase else [])])) for sign in SIGNS for phase in range(8)]
FACES.append((None, 'dark', f'{NAME}_dark'))


# ---------- the picture, 16 by 16 ----------


def colour(text, alpha=255):
    return *(int(text[i:i + 2], 16) for i in (0, 2, 4)), alpha


BLACK = colour('050508')
RIM = [colour(c) for c in ('4a2c0e', 'a8701c', 'd9a02c', 'f3cd55', 'fff0a8')]  # outline, then dark to bright
USUAL = 'f6f1de ddd3b8 b9ae92 343064 131024 c9d4ff'
TONES = {sign: [colour(c) for c in tones.split()] for sign, tones in {  # lit, shade, crater, dark side, dial, wave
    'calm': USUAL,
    'blood': 'f2574a c9332a 8f1a1b 4c121d 1d060c ff4a3c',
    'eclipse': USUAL,
    'visitor': 'ffffff eef1ef c9d0cd 6f7876 b3bab7 434a49',
    'noise': USUAL,
    'dark': '000000 000000 000000 100e1c 0b0a14 3a3750',
}.items()}
# The square moon of the sky in the order of getMoonPhase: L lit, S shade, C crater, . dark side, o edge of the new moon
MOONS = [
    ['LLLLLLLS', 'LLCLLLLS', 'LCCLLLLS', 'LLLLLCLS', 'LLLLLLLS', 'LCLLLCCS', 'LLLLLLSS', 'SSLLSSSC'],
    ['LLLLLS..', 'LLCLLLS.', 'LCCLLLS.', 'LLLLLLS.', 'LLLLLLS.', 'LCLLLLS.', 'LLLLLLS.', 'SSLLSS..'],
    ['LLLS....', 'LLCS....', 'LCCS....', 'LLLS....', 'LLLS....', 'LCLS....', 'LLLS....', 'SSLS....'],
    ['LLLS....', 'LLS.....', 'LS......', 'LS......', 'LS......', 'LS......', 'LLS.....', 'SLSS....'],
    ['oooooooo', *['o......o'] * 6, 'oooooooo'],
]
MOONS += [[row[::-1] for row in MOONS[8 - phase]] for phase in (5, 6, 7)]
MOON = 4, 3, 8, 8  # where it is: x, y, width, height
LAMP = 7, 1  # this pixel always has the colour of the wave; the lamp and the bars of the held model take it from here
BITE = 13.2, 5, 5.2  # the middle and radius of the piece that is missing in an eclipse


def between(a, b):
    return tuple((x + y) // 2 for x, y in zip(a, b))


def far(x, y):
    """How far a pixel is from the middle: the dial ends at 6, the rim at 7, the outline at 8."""
    return math.hypot(x - 7.5, y - 7.5)


def icon(phase, sign):
    im = Image.new('RGBA', (16, 16))
    px = im.load()
    lit, shade, crater, dark, dial, wave = TONES[sign]
    for y in range(16):
        for x in range(16):
            light = (15 - x - y) / 11  # it comes from the top left
            if far(x, y) < 6:
                px[x, y] = dial
            elif far(x, y) < 7:
                px[x, y] = RIM[4] if light > 0.75 else RIM[3] if light > 0.2 else RIM[2] if light > -0.5 else RIM[1]
            elif far(x, y) < 8:
                px[x, y] = RIM[0]
    left, top, wide, high = MOON
    tones = {'L': lit, 'S': shade, 'C': crater, '.': dark, 'o': between(dark, shade)}
    for y, x in np.ndindex(high, wide):
        px[left + x, top + y] = tones[MOONS[phase][y][x]] if phase is not None else dial
    for x in range(4, 12):  # the line the waves stand on
        px[x, 12] = between(dial, between(dial, wave))
    if sign == 'noise':
        rng = random.Random(phase)
        for _ in range(16):
            px[rng.randint(3, 12), rng.randint(4, 12)] = rng.choice([wave, colour('8b88a8'), dial])
    if sign == 'eclipse':
        x0, y0, radius = BITE
        for y, x in np.ndindex(16, 16):
            if far(x, y) < 7 and math.hypot(x - x0, y - y0) < radius:
                px[x, y] = BLACK
    px[LAMP] = px[LAMP[0] + 1, LAMP[1]] = wave
    return im


# ---------- the waves on the action bar: font/glyph_F7.png, 16 by 16 characters of 16 pixels ----------
# A wave is 32 pixels long and 32 characters show it, each one pixel further, so it takes two rows. The fuller the moon, the
# higher it is: rows 0 to 7 from crescent to full moon, 8 and 9 of the blood moon. 10 to 12 are static from weak to strong,
# 13 and 14 the dials of calm, blood, eclipse and visitor, 15 the flat line and the dark dial.

LONG = 32


def bump(x, at, half, high):
    distance = min(abs(x - at), LONG - abs(x - at))
    return high * max(0, 1 - distance / half)


def heartbeat(x):
    return bump(x, 2, 2.2, 6) - bump(x, 5, 1.6, 3) + bump(x, 11, 2, 4) - bump(x, 13.5, 1.5, 2)


WAVES = [lambda x, high=high: high * math.sin(math.radians(x * 360 / LONG)) for high in (1.3, 2.5, 3.8, 5.2)] + [heartbeat]


def cell(sign, heights):
    """One character with a line through 17 heights. It is opaque from edge to edge, or the game would cut it to its contents."""
    _, _, _, dark, dial, wave = TONES[sign]
    im = Image.new('RGBA', (16, 16))
    px = im.load()
    for y, x in np.ndindex(14, 16):
        px[x, 1 + y] = *(dark if y in (0, 13) else dial)[:3], 190
    ys = [min(13, max(2, math.floor(8 - h))) for h in heights]
    for x in range(16):
        for y in range(min(ys[x], ys[x + 1]), max(ys[x], ys[x + 1]) + 1):
            if y != ys[x + 1] or ys[x] == ys[x + 1]:  # the next pixel begins there
                px[x, y] = wave
    return im


def static(strength, seed):
    rng = random.Random(f'noise{strength}{seed}')
    return cell('noise', [0, *(rng.choice([-1, 1]) * rng.uniform(0.3, 1) * strength * 2 for _ in range(15)), 0])


def glyphs():
    sheet = Image.new('RGBA', (256, 256))
    put_at = lambda im, row, column: sheet.paste(im, (column % 16 * 16, (row + column // 16) * 16))
    for i, wave in enumerate(WAVES):
        for column in range(LONG):
            put_at(cell('calm' if i < 4 else 'blood', [wave((column + x) % LONG) for x in range(17)]), 2 * i, column)
    for column in range(16):
        for strength in (1, 2, 3):
            put_at(static(strength, column), 9 + strength, column)
    for i, sign in enumerate(('calm', 'blood', 'eclipse', 'visitor')):
        for phase in range(8):
            put_at(icon(phase, sign), 13, 8 * i + phase)
    put_at(cell('calm', [0] * 17), 15, 0)
    put_at(icon(None, 'dark'), 15, 1)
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


def slabs(radius):
    """The pixels closer to the middle than radius as few boxes: [x, y, width, height]."""
    out = []
    for y in range(16):
        xs = [x for x in range(16) if far(x, y) < radius]
        if xs and out and out[-1][::2] == [xs[0], len(xs)]:
            out[-1][3] += 1
        elif xs:
            out.append([xs[0], y, len(xs), 1])
    return out


def geometry():
    lamp, moon = [*LAMP, 1, 1], list(MOON)
    dial = [{**solid(*r, -0.8, -0.8, r, lamp), 'uv': {'north': {'uv': r[:2], 'uv_size': r[2:]}}} for r in slabs(6)]
    bones = [
        {'name': 'case', 'pivot': [0, 4, 0], 'binding': 'q.item_slot_to_bone_name(c.item_slot)', 'cubes': [solid(*r, -0.75, 0.75, r, [0, 7, 1, 1], [1, 7, 1, 1]) for r in slabs(8)]},
        {'name': 'dial', 'parent': 'case', 'pivot': [0, 4, 0], 'cubes': dial},
        {'name': 'moon', 'parent': 'dial', 'pivot': [0, 4, 0], 'cubes': [solid(*moon, -1.2, -0.8, moon, [moon[0], moon[1] + moon[3] - 1, 1, 1])]},
        {'name': 'lamp', 'parent': 'dial', 'pivot': [0, 7.25, -0.75], 'cubes': [solid(*LAMP, 2, 1, -1.05, -0.75, [*LAMP, 2, 1], lamp)]},
    ]
    for i in range(8):
        x = (4 + i) * UNIT - 3.93
        bones.append({'name': f'bar{i}', 'parent': 'dial', 'pivot': [round(x + 0.18, 3), 1.5, -1], 'cubes': [{'origin': [round(x, 3), 1.5, -1.05], 'size': [0.36, 1, 0.1], 'uv': {'north': {'uv': [*LAMP], 'uv_size': [1, 1]}}}]})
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


def spike(at, sharp, high, time):
    return f'{high} * math.max(0, 1 - math.abs(math.mod({time}, 1) - {at}) * {sharp})'


def height(sign, i):
    """Molang for bar i, between 0 and 1. The newest reading is at bar 7, and two waves stand on the dial. A number means the
    usual wave of that moon, from 0 to 4."""
    told = pack.config()['detector']
    if sign == 'dark' or sign == 0:
        return '0.12'
    if sign == 'noise':
        return f'0.2 + 0.4 * math.abs(math.sin(q.life_time * {611 + i * 97})) + 0.4 * math.abs(math.sin(q.life_time * {1733 - i * 59}))'
    if sign == 'blood':
        time = f'q.life_time * {told["blood"]["speed"]} + {round(8 + i / 8, 3)}'
        return f'0.12 + {spike(0.12, 11, 0.88, time)} + {spike(0.4, 11, 0.55, time)}'
    speed, high = (told['eclipse']['speed'], 0.45) if sign == 'eclipse' else (told['calm']['speed'][sign], 0.12 + 0.08 * sign)
    return f'0.55 + {round(high, 2)} * math.sin(q.life_time * {round(speed * 360, 1)} + {i * 90})'


def animations():
    out = {hand: {'case': pose(hand)} for hand in HANDS}
    for name, sign in [('blood', 'blood'), ('eclipse', 'eclipse'), ('noise', 'noise'), *((f'calm{level}', level) for level in range(5))]:
        out[name] = {**{f'bar{i}': {'scale': [1, height(sign, i), 1]} for i in range(8)}, 'lamp': {'scale': f'0.7 + 0.5 * ({height(sign, 7)})'}}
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
    wave = sign if sign in ('blood', 'eclipse', 'noise') else f'calm{0 if phase is None else abs(4 - phase)}'
    return {'format_version': '1.10.0', 'minecraft:attachable': {'description': {
        'identifier': f'resurge:{name}', 'materials': {'default': 'entity_alphatest'}, 'textures': {'default': f'textures/items/{NAME}/{name}'}, 'geometry': {'default': f'geometry.{NAME}'},
        'render_controllers': [f'controller.render.{NAME}.case', f'controller.render.{NAME}.glow'],
        'animations': {**{h: f'animation.{NAME}.{h}' for h in hands}, 'wave': f'animation.{NAME}.{wave}'},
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
    data, entries = jsonc.load(atlas).data, {}
    for key, entry in data['texture_data'].items():
        entries |= {name: {'textures': f'textures/items/{NAME}/{name}'} for _, _, name in FACES} if key == NAME else {} if key.startswith(NAME) else {key: entry}
    put(atlas, {**data, 'texture_data': entries})
    print(f'{len(FACES)} faces')
