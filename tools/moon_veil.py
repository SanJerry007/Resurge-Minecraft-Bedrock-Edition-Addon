"""Make what a moon event lays over the sky: a texture and a fog per event, and the shapes they are drawn on.
Run it after changing a tint in scripts/config.js or a number here.

    python tools/moon_veil.py

The sun, the moon and its phases stay those of the game. scripts/sky.js keeps an invisible resurge:moon_veil above every
player, and its client entity draws a few layers around the camera:

    blood     a tint that multiplies the moon, a glow around it and over the sky
    eclipse   a shade that multiplies the sky, and a black disc with a pale rim in front of the sun and of the moon
    visitor   mist: thin shells of haze, one behind the other, then a pale glow on the sky and on all land behind BANK, so that
              whoever stands nearer is a dark shape

A colourless box marks where they may be drawn: it is far behind all land, for the visitor it is BANK. The haze needs no mark.
The game mixes the colour of its fog into every entity, so the other layers stay nearer than the fog begins, and at night it
takes nearly all light from the fog: a pale night has to be drawn here.
A new event also needs its texture and shapes in entity/moon_veil.entity.json and render_controllers/moon_veil.render_controllers.json,
in the order of config.js.
Needs: pip install numpy pillow
"""
import json
import math
import re
from pathlib import Path

import numpy as np
from PIL import Image

import pack

RES = Path(__file__).resolve().parent.parent / 'resurge_resource'

REACH = {'blood': 48, 'eclipse': 20, 'visitor': 9}  # from the camera to what lies on the moon, blocks. Land nearer than that hides it
MOON, SUN = 1 / 3, 1 / 2   # sides of the squares the game draws them on, per block of distance; both have 32 pixels
WALL = 28 / 48             # half size of the box that carries the colour of the sky, per block of distance
MARK, BANK = 625, 44       # half sizes of the marking box: behind all land, and behind the haze of the visitor
FOOT = 1 / 28              # the colour of the sky starts this much of the box above the eye. Mist covers the whole box
BAND = {'blood': (2, 28), 'eclipse': (0, 14), 'visitor': (2, 28)}  # it changes between these elevations, degrees
FULL, CLEAR = 7, 15        # the tint of the moon is full up to FULL and gone at CLEAR, in pixels from its centre
RING, RING_END = 4.3, 15   # the glow around the moon starts at the edge of the disc and ends here
CORONA = {'blood': 0.42, 'visitor': 0.3}  # strongest opacity of the glow around the moon
SKY = 0.155                # strongest opacity of the glow over the sky
DISC, RIM = 6, 7           # the black disc and its rim, in pixels of the sun, whose own square has a half side of 4
RIM_COLOUR = (0.8, 0.79, 0.76, 0.55)
MIST, THIN = 0.21, 0.35    # opacity of the mist at the horizon, and how much of it is left high up
HAZE = 0.0235              # opacity of a shell of haze
SHELLS = (15, 0), (15, 45), (21, 22.5), (21, 67.5), (27, 0), (27, 45), (33, 22.5), (33, 67.5)  # half size and turn: together nearly round
SKY_AT, MOON_AT, RING_AT, HAZE_AT, SOLID_AT = (0, 0, 64, 128), (64, 0, 32, 32), (96, 0, 32, 32), (64, 32, 64, 32), (64, 64, 64, 64)  # x, y, w, h


def smooth(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def mix(a, b, t):
    return [x + (y - x) * t for x, y in zip(a, b)]


def foot(name):
    return -1 if name == 'visitor' else FOOT


def sky(name, tint, elevation):
    low, high = BAND[name]
    t = smooth((elevation - low) / (high - low))
    if name == 'eclipse':
        return *mix((1, 1, 1), tint, t), 1
    if name == 'visitor':
        return *tint, MIST * (1 - (1 - THIN) * t)
    return *[c * c for c in tint], SKY * t  # deeper than the tint, because it is added to black


def on_moon(name, tint, r):
    """What the moon is multiplied with, r pixels from its centre."""
    if name == 'eclipse':
        return (0, 0, 0, 1) if r < DISC else (1, 1, 1, 1)
    return *mix(tint, (1, 1, 1), smooth((r - FULL) / (CLEAR - FULL))), 1


def around_moon(name, tint, r, disc):
    """What is added around the moon. disc: one of its own 8 by 8 pixels. In the mist the light may lie in front of hills, so it has no hole."""
    if name == 'eclipse':
        return RIM_COLOUR if DISC <= r < RIM else (0, 0, 0, 0)
    t = (RING_END - r) / (RING_END - RING)
    if t <= 0 or disc and name == 'blood':
        return 0, 0, 0, 0
    glow, hot = [c * c for c in tint], [min(1.0, c * c + 0.22) for c in tint]  # paler next to the disc
    return *mix(glow, hot, min(1, t)), CORONA[name] * min(1, t) ** 2


def texture(name, tint):
    """128 by 128: the colour of the sky on the left, then what multiplies the moon, what is added around it and a solid square."""
    out = np.zeros((128, 128, 4))
    x0, y0, w, h = SKY_AT
    for j in range(h):
        for i in range(w):
            across, up = (i + 0.5) / w * 2 - 1, 1 - (j + 0.5) / h * (1 - foot(name))
            out[y0 + j, x0 + i] = sky(name, tint, math.degrees(math.atan2(up, math.hypot(across, 1))))
    for j in range(32):
        for i in range(32):
            x, y = i - 15.5, j - 15.5
            out[MOON_AT[1] + j, MOON_AT[0] + i] = on_moon(name, tint, math.hypot(x, y))
            out[RING_AT[1] + j, RING_AT[0] + i] = around_moon(name, tint, math.hypot(x, y), max(abs(x), abs(y)) < 4)
    for (x0, y0, w, h), colour in ((SOLID_AT, (1, 1, 1, 1)), *([(HAZE_AT, (*tint, HAZE))] if name == 'visitor' else [])):
        out[y0:y0 + h, x0:x0 + w] = colour
    out = np.round(out * 255)
    out[out[..., 3] == 0] = 0
    return Image.fromarray(out.astype('uint8'), 'RGBA')


def fog(name, tint):
    """Blood keeps the distances of minecraft:fog_default, for clear weather and for rain."""
    def air(start, end, rgb, distance='render'):
        return {'fog_start': start, 'fog_end': end, 'fog_color': '#' + ''.join(f'{round(255 * c):02X}' for c in rgb), 'render_distance_type': distance}
    if name == 'eclipse':
        clear = rain = air(0.35, 0.95, [0.6 * c for c in tint])
    elif name == 'visitor':
        clear = rain = air(10, 64, tint, 'fixed')
    else:
        clear, rain = (air(start, end, [a / 255 * b for a, b in zip(rgb, tint)]) for start, end, rgb in ((0.92, 1.0, (0xAB, 0xD2, 0xFF)), (0.23, 0.7, (0x66, 0x66, 0x66))))
    return {'format_version': '1.16.100', 'minecraft:fog_settings': {
        'description': {'identifier': f'resurge:moon_{name}_fog'}, 'distance': {'air': clear, 'weather': rain}}}


# ---------- the shapes, 16 units per block ----------


def face(origin, size, side, at):
    x, y, w, h = at
    return {'origin': origin, 'size': size, 'uv': {side: {'uv': [x, y], 'uv_size': [w, h]}}}


def square(name, event, at, cell, side=1):
    """A square straight above the orbit bone, turned so that its picture lies like the moon of the game. The sun is below."""
    y, a = 16 * REACH[event] * side, 16 * REACH[event] * cell
    return {'name': name, 'parent': 'orbit', 'pivot': [0, y, 0], 'rotation': [-90, -90, 0],
            'cubes': [face([-a / 2, y - a / 2, 0], [a, a, 0], 'south', at)]}


def walls(event):
    """The box that carries the colour of the sky. Its lids take the first and the last row of the walls."""
    a = 16 * REACH[event] * WALL
    low, (x, y, w, h) = a * foot(event), SKY_AT
    box = [face([-a, low, z], [2 * a, a - low, 0], side, SKY_AT) for side, z in (('north', -a), ('south', a))]
    box += [face([z, low, -a], [0, a - low, 2 * a], side, SKY_AT) for side, z in (('west', -a), ('east', a))]
    box.append(face([-a, a, -a], [2 * a, 0, 2 * a], 'up', (x + w // 2, y, 1, 1)))
    if low < 0:
        box.append(face([-a, low, -a], [2 * a, 0, 2 * a], 'down', (x + w // 2, y + h - 1, 1, 1)))
    return box


def boxes(at, *sizes):
    """A bone with a box around the camera for every pair of a half size and a turn."""
    x, y, w, h = at
    uv = {side: {'uv': [x, y], 'uv_size': [w, h]} for side in ('north', 'east', 'south', 'west', 'up', 'down')}
    return [{'name': f'box_{i}', 'parent': 'follow', 'pivot': [0, 0, 0], 'rotation': [0, turn, 0],
             'cubes': [{'origin': [-16 * half] * 3, 'size': [32 * half] * 3, 'uv': uv}]} for i, (half, turn) in enumerate(sizes)]


def shape(name, cubes, *bones):
    follow = {'name': 'follow', 'pivot': [0, 0, 0], **({'cubes': cubes} if cubes else {})}
    return {'description': {'identifier': f'geometry.moon_veil.{name}', 'texture_width': 128, 'texture_height': 128,
                            'visible_bounds_width': 160, 'visible_bounds_height': 160, 'visible_bounds_offset': [0, 0, 0]},
            'bones': [follow, {'name': 'orbit', 'parent': 'follow', 'pivot': [0, 0, 0]}, *bones]}


def shapes():
    both = [('sun', -1), ('moon', 1)]
    return {'format_version': '1.12.0', 'minecraft:geometry': [
        shape('moon', [], square('moon', 'blood', MOON_AT, MOON)),
        shape('glow', walls('blood'), square('corona', 'blood', RING_AT, MOON)),
        shape('shade', walls('eclipse'), *[square(name, 'eclipse', MOON_AT, SUN, side) for name, side in both]),
        shape('rim', [], *[square(name, 'eclipse', RING_AT, SUN, side) for name, side in both]),
        shape('mist', walls('visitor'), square('corona', 'visitor', RING_AT, MOON)),
        shape('haze', [], *boxes(HAZE_AT, *SHELLS)),
        shape('mark', [], *boxes(SOLID_AT, (MARK, 0))),
        shape('bank', [], *boxes(SOLID_AT, *[(BANK, turn) for turn in (0, 22.5, 45, 67.5)]))]}


def write(rel, data):
    """Short lists and objects stay on one line."""
    def line(m):
        short = ' '.join(m[0].split()).replace('[ ', '[').replace(' ]', ']')
        return short if len(short) < 100 else m[0]
    text = json.dumps(data, indent='\t')
    for kind in r'\[[^\[\]{}]*\]', r'\{[^{}]*\}':
        text = re.sub(kind, line, text)
    path = RES / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text + '\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    art = RES / 'textures/entity/moon_veil'
    art.mkdir(parents=True, exist_ok=True)
    for name, event in pack.config()['moon']['events'].items():
        texture(name, event['tint']).save(art / f'{name}.png')
        write(f'fogs/moon_{name}_fog.json', fog(name, event['tint']))
    write('models/entity/moon_veil.geo.json', shapes())
