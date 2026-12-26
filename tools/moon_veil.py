"""Make the colours a moon event lays over the sky: a texture and a fog per event, and the shapes they are drawn on.
Run it after changing a tint in scripts/config.js or a number here.

    python tools/moon_veil.py

The moon and its phases stay those of the game. scripts/sky.js keeps an invisible resurge:moon_veil above every player,
and its client entity draws three layers around the camera: a tint that multiplies the moon, a glow around the moon and
over the sky, and a colourless box far away that marks where the sky is, so that the glow never lies over the land.
A new event also needs its texture in entity/moon_veil.entity.json and render_controllers/moon_veil.render_controllers.json,
in the order of config.js.
Needs: pip install numpy pillow
"""
import json
import math
from pathlib import Path

import numpy as np
from PIL import Image

import pack

RES = Path(__file__).resolve().parent.parent / 'resurge_resource'

DISTANCE = 48              # from the camera to the tint of the moon, blocks. Entities further than 72 are not drawn
CELL = 1 / 3               # side of the square the game draws its moon on, per block of distance; it has 32 pixels
DOME, FOOT = 28, 1         # half size of the box that carries the glow of the sky, and how far above the eye it starts
MARK = 625                 # half size of the box that marks the sky, behind all land
FULL, CLEAR = 7, 15        # the tint is full up to FULL and gone at CLEAR, in pixels of the moon from its centre
RING, RING_END = 4.3, 15   # the glow around the moon starts at the edge of the disc and ends here
CORONA, SKY = 0.42, 0.155  # strongest opacity of the glow around the moon and over the sky
LOW, HIGH = 2, 28          # the glow of the sky grows between these elevations, degrees
SKY_AT, MOON_AT, RING_AT, SOLID_AT = (0, 0, 128, 64), (0, 64, 32, 32), (32, 64, 32, 32), (64, 64, 64, 64)  # x, y, w, h


def smooth(t):
    t = min(1.0, max(0.0, t))
    return t * t * (3 - 2 * t)


def texture(tint):
    """128 by 128: the glow of the sky on top, below it the tint of the moon, the glow around it and a solid square."""
    out = np.zeros((128, 128, 4))
    glow = [c * c for c in tint]                  # deeper than the tint, because it is added to black
    hot = [min(1.0, c * c + 0.22) for c in tint]  # paler next to the disc
    x0, y0, w, h = SKY_AT
    for j in range(h):
        for i in range(w):
            across, up = (i + 0.5) / w * 2 * DOME - DOME, DOME - (j + 0.5) / h * (DOME - FOOT)
            elevation = math.degrees(math.atan2(up, math.hypot(across, DOME)))
            out[y0 + j, x0 + i] = (*glow, SKY * smooth((elevation - LOW) / (HIGH - LOW)))
    for j in range(32):
        for i in range(32):
            r = math.hypot(i - 15.5, j - 15.5)
            keep = smooth((r - FULL) / (CLEAR - FULL))
            out[MOON_AT[1] + j, MOON_AT[0] + i] = (*[c + (1 - c) * keep for c in tint], 1)
            t = (RING_END - r) / (RING_END - RING)
            disc = max(abs(i - 15.5), abs(j - 15.5)) < 4  # its 8 by 8 pixels stay free
            colour = [a * t + b * (1 - t) for a, b in zip(hot, glow)] if 0 < t <= 1 else glow
            out[RING_AT[1] + j, RING_AT[0] + i] = (*colour, 0 if disc or t <= 0 else CORONA * min(1, t) ** 2)
    x0, y0, w, h = SOLID_AT
    out[y0:y0 + h, x0:x0 + w] = 1
    out = np.round(out * 255)
    out[out[..., 3] == 0] = 0
    return Image.fromarray(out.astype('uint8'), 'RGBA')


def fog(name, tint):
    """The distances of minecraft:fog_default in other colours, for clear weather and for rain."""
    def air(start, end, *rgb):
        return {'fog_start': start, 'fog_end': end, 'fog_color': '#' + ''.join(f'{round(a * b):02X}' for a, b in zip(rgb, tint)), 'render_distance_type': 'render'}
    return {'format_version': '1.16.100', 'minecraft:fog_settings': {
        'description': {'identifier': f'resurge:moon_{name}_fog'},
        'distance': {'air': air(0.92, 1.0, 0xAB, 0xD2, 0xFF), 'weather': air(0.23, 0.7, 0x66, 0x66, 0x66)}}}


# ---------- the shapes, 16 units per block ----------


def flat(origin, size, face, at):
    x, y, w, h = at
    return {'origin': origin, 'size': size, 'uv': {face: {'uv': [x, y], 'uv_size': [w, h]}}}


def on_moon(name, at):
    """A square straight above the orbit bone, turned so that its picture lies like the moon of the game."""
    side, y = 16 * DISTANCE * CELL, 16 * DISTANCE
    return {'name': name, 'parent': 'orbit', 'pivot': [0, y, 0], 'rotation': [-90, -90, 0],
            'cubes': [flat([-side / 2, y - side / 2, 0], [side, side, 0], 'south', at)]}


def shape(name, cubes, *bones):
    follow = {'name': 'follow', 'pivot': [0, 0, 0], **({'cubes': cubes} if cubes else {})}
    return {'description': {'identifier': f'geometry.moon_veil.{name}', 'texture_width': 128, 'texture_height': 128,
                            'visible_bounds_width': 160, 'visible_bounds_height': 160, 'visible_bounds_offset': [0, 0, 0]},
            'bones': [follow, {'name': 'orbit', 'parent': 'follow', 'pivot': [0, 0, 0]}, *bones]}


def shapes():
    a, foot, top = 16 * DOME, 16 * FOOT, (SKY_AT[2] // 2, 0, 1, 1)
    dome = [flat([-a, foot, -a], [2 * a, a - foot, 0], 'north', SKY_AT), flat([-a, foot, a], [2 * a, a - foot, 0], 'south', SKY_AT),
            flat([-a, foot, -a], [0, a - foot, 2 * a], 'west', SKY_AT), flat([a, foot, -a], [0, a - foot, 2 * a], 'east', SKY_AT),
            flat([-a, a, -a], [2 * a, 0, 2 * a], 'up', top)]
    x, y, w, h = SOLID_AT
    mark = {'origin': [-16 * MARK] * 3, 'size': [32 * MARK] * 3,
            'uv': {face: {'uv': [x, y], 'uv_size': [w, h]} for face in ('north', 'east', 'south', 'west', 'up', 'down')}}
    return {'format_version': '1.12.0', 'minecraft:geometry': [
        shape('moon', [], on_moon('moon', MOON_AT)), shape('glow', dome, on_moon('corona', RING_AT)), shape('mark', [mark])]}


def write(rel, data):
    path = RES / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent='\t') + '\n', encoding='utf-8', newline='\n')


if __name__ == '__main__':
    art = RES / 'textures/entity/moon_veil'
    art.mkdir(parents=True, exist_ok=True)
    for name, event in pack.config()['moon']['events'].items():
        texture(event['tint']).save(art / f'{name}.png')
        write(f'fogs/moon_{name}_fog.json', fog(name, event['tint']))
    write('models/entity/moon_veil.geo.json', shapes())
