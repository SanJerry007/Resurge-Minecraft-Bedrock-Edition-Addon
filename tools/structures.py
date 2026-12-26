"""Build the pack's .mcstructure files. Every building is a function below: edit it and run this file.

    python tools/structures.py
"""
import math
import random
import struct
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'resurge_behavior/structures/resurge'
VERSION = 18168865  # block state version, 1.21.60

# ---- little-endian NBT ----
class Byte(int):
    pass


def tag(v):
    return 1 if isinstance(v, (bool, Byte)) else 3 if isinstance(v, int) else 8 if isinstance(v, str) else 9 if isinstance(v, list) else 10


def payload(v):
    t = tag(v)
    if t == 1:
        return struct.pack('<b', v)
    if t == 3:
        return struct.pack('<i', v)
    if t == 8:
        s = v.encode()
        return struct.pack('<H', len(s)) + s
    if t == 9:
        return struct.pack('<bi', tag(v[0]) if v else 0, len(v)) + b''.join(map(payload, v))
    return b''.join(struct.pack('<bH', tag(x), len(k.encode())) + k.encode() + payload(x) for k, x in v.items()) + b'\0'


class Build:
    """Blocks by position. Cells never set keep whatever the world has there."""

    def __init__(self):
        self.cells, self.extra = {}, {}

    def set(self, x, y, z, name, data=None, **states):
        """name is a block id, states its block states (use __ for the colon), data its block entity."""
        name = name if ':' in name else f'minecraft:{name}'
        self.cells[x, y, z] = (name, tuple(sorted((k.replace('__', ':'), v) for k, v in states.items())))
        self.extra.pop((x, y, z), None)
        if data:
            self.extra[x, y, z] = data

    def fill(self, a, b, name, **states):
        for x in range(a[0], b[0] + 1):
            for y in range(a[1], b[1] + 1):
                for z in range(a[2], b[2] + 1):
                    self.set(x, y, z, name, **states)

    def chest(self, x, y, z, loot, block='chest', **states):
        self.set(x, y, z, block, {'id': 'Barrel' if block == 'barrel' else 'Chest', 'LootTable': f'loot_tables/{loot}.json', 'LootTableSeed': 0}, **states)

    def save(self, name):
        size = [max(p[i] for p in self.cells) + 1 for i in range(3)]
        palette, where = {}, [-1] * (size[0] * size[1] * size[2])
        for (x, y, z), block in self.cells.items():
            where[(x * size[1] + y) * size[2] + z] = palette.setdefault(block, len(palette))
        entities = {str((x * size[1] + y) * size[2] + z): {'block_entity_data': {**data, 'x': x, 'y': y, 'z': z}} for (x, y, z), data in self.extra.items()}
        root = {
            'format_version': 1,
            'size': size,
            'structure': {
                'block_indices': [where, [-1] * len(where)],
                'entities': [],
                'palette': {'default': {
                    'block_palette': [{'name': n, 'states': dict(s), 'version': VERSION} for n, s in palette],
                    'block_position_data': entities,
                }},
            },
            'structure_world_origin': [0, 0, 0],
        }
        OUT.mkdir(parents=True, exist_ok=True)
        (OUT / f'{name}.mcstructure').write_bytes(b'\x0a\0\0' + payload(root))
        print(name, size, len(self.cells))


NORTH, SOUTH, WEST, EAST = 2, 3, 4, 5  # facing_direction
STAIR = {'east': 0, 'west': 1, 'south': 2, 'north': 3}  # weirdo_direction: the side the stair climbs towards
BRICKS, MOONSTONE = 'stone_bricks', 'resurge:moonstone_bricks'


def moon_altar():
    """Rough stones around a low table. They all lean the same way, and one of them is missing."""
    b, rng, c = Build(), random.Random(9), 8
    for x in range(19):
        for z in range(17):
            r = math.hypot(x - c, z - c)
            if r < 7.8:
                b.fill((x, 1, z), (x, 9, z), 'air')
            if r < 6.1:  # trodden by many feet, most of all around the table, but no path leads here. No tree grows on it either
                b.set(x, 0, z, 'gravel' if r < 3.3 else 'packed_mud')
            elif r < 7.8 and rng.random() < 0.55:
                b.set(x, 0, z, 'coarse_dirt')
    b.fill((c - 1, 1, c - 1), (c + 1, 1, c + 1), MOONSTONE)
    b.set(c, 1, c, MOONSTONE, resurge__middle='hollow')

    def standing(x, z, high, wide, thick, rock):
        """Every third block of height it moves over to the east. The upper half is thinner, the tip is one block."""
        stairs, rows = 'normal_stone_stairs' if rock == 'stone' else rock + '_stairs', [wide] * high + [1, 0]
        left = [x + (y + 1) // 3 + (thick - 1) * (y > high / 2) for y in range(high + 2)]
        right = [x + (y + 1) // 3 + thick - 1 for y in range(high + 2)]
        for y in range(high + 1):
            for i in range(rows[y]):
                b.fill((left[y], y, z + i), (right[y], y, z + i), rock)
                if y and left[y] > left[y - 1]:
                    b.set(left[y - 1], y, z + i, stairs, weirdo_direction=STAIR['east'], upside_down_bit=False)
                if i < rows[y + 1] and right[y + 1] > right[y]:
                    b.set(right[y] + 1, y, z + i, stairs, weirdo_direction=STAIR['west'], upside_down_bit=True)

    for stone in ((1, 7, 8, 2, 2, 'stone'), (2, 12, 5, 2, 1, 'tuff'), (7, 14, 7, 1, 2, 'andesite'), (11, 14, 3, 1, 1, 'stone'),
                  (14, 9, 4, 2, 1, 'tuff'), (9, 1, 6, 1, 2, 'stone'), (3, 2, 7, 2, 1, 'andesite')):
        standing(*stone)
    b.fill((12, 0, 2), (14, 0, 4), 'coarse_dirt')  # where it stood
    b.fill((13, 0, 3), (14, 0, 3), 'air')
    b.chest(7, 1, 13, 'chests/moon_altar', minecraft__cardinal_direction='north')
    return b


def watchtower():
    """A sealed tower with a bed, a stove and the lamp its keeper still guards."""
    b, wall = Build(), 'cobblestone'
    b.fill((0, 0, 0), (8, 0, 8), 'cobblestone')
    b.fill((0, 1, 0), (8, 13, 8), 'air')
    for y in range(1, 9):
        for i in range(1, 8):
            for x, z in ((i, 1), (i, 7), (1, i), (7, i)):
                b.set(x, y, z, BRICKS if x in (1, 7) and z in (1, 7) or y in (1, 5) else wall)
    b.fill((2, 0, 2), (6, 0, 6), 'spruce_planks')
    b.fill((2, 5, 2), (6, 5, 6), 'spruce_planks')
    # windows, and slits to shoot from
    for y, block in ((3, 'iron_bars'), (7, 'iron_bars')):
        for x, z in ((1, 4), (7, 4)) + (((4, 1),) if y == 7 else ()):
            b.set(x, y, z, block)
    # the door opens with a button on either side; its plane is a quarter turn from its cardinal_direction
    for y, upper in ((1, False), (2, True)):
        b.set(4, y, 1, 'iron_door', minecraft__cardinal_direction='west', door_hinge_bit=False, open_bit=False, upper_block_bit=upper)
    b.set(5, 2, 0, 'stone_button', facing_direction=NORTH, button_pressed_bit=False)
    b.set(5, 2, 2, 'stone_button', facing_direction=SOUTH, button_pressed_bit=False)
    for x in (2, 6):
        b.set(x, 1, 0, 'cobblestone_wall')
        b.set(x, 2, 0, 'lantern', hanging=False)
    # the top floor sticks out, with battlements
    for i in range(9):
        for x, z, side in ((i, 0, 'south'), (i, 8, 'north'), (0, i, 'east'), (8, i, 'west')):
            b.set(x, 8, z, 'stone_brick_stairs', weirdo_direction=STAIR[side], upside_down_bit=True)
            b.set(x, 9, z, BRICKS)
            b.set(x, 10, z, 'stone_brick_slab', minecraft__vertical_half='bottom')
    for x, z in ((0, 0), (8, 0), (0, 8), (8, 8)):
        b.set(x, 10, z, 'chiseled_stone_bricks')
    b.fill((1, 9, 1), (7, 9, 7), 'spruce_planks')
    # ladder through both floors
    for y in range(1, 10):
        b.set(4, y, 6, 'ladder', facing_direction=NORTH)
    # roof
    for x, z in ((1, 1), (7, 1), (1, 7), (7, 7)):
        b.fill((x, 10, z), (x, 13, z), 'spruce_fence')
    for r, y in ((4, 14), (3, 15), (2, 16), (1, 17)):
        for i in range(-r, r + 1):
            for x, z, side in ((4 + i, 4 - r, 'south'), (4 + i, 4 + r, 'north'), (4 - r, 4 + i, 'east'), (4 + r, 4 + i, 'west')):
                b.set(x, y, z, 'spruce_stairs', weirdo_direction=STAIR[side], upside_down_bit=False)
        if r > 1:
            b.fill((5 - r, y, 5 - r), (3 + r, y, 3 + r), 'air')
    b.set(4, 17, 4, 'spruce_planks')
    b.set(4, 18, 4, 'lightning_rod', facing_direction=1, powered_bit=False)
    # the lamp stands high, so its keeper can shoot over the battlements
    b.fill((3, 10, 3), (5, 11, 5), BRICKS)
    b.set(4, 12, 4, 'resurge:watch_lamp', resurge__keeper='own')
    # home
    b.set(2, 1, 2, 'crafting_table')
    b.set(2, 1, 3, 'furnace', minecraft__cardinal_direction='east')
    b.chest(6, 1, 2, 'chests/watchtower_supply', 'barrel', facing_direction=1, open_bit=False)
    b.set(6, 1, 3, 'barrel', {'id': 'Barrel'}, facing_direction=1, open_bit=False)
    b.set(2, 1, 6, 'lantern', hanging=False)
    for z, head in ((3, False), (2, True)):
        b.set(2, 6, z, 'bed', {'id': 'Bed', 'color': Byte(11)}, direction=2, head_piece_bit=head, occupied_bit=False)
    b.chest(6, 6, 2, 'chests/watchtower', minecraft__cardinal_direction='south')
    b.set(6, 6, 6, 'lantern', hanging=False)
    return b


def graveyard():
    """A walled yard of graves in front of a small tomb. The dead wake in the dark."""
    b, rng, end = Build(), random.Random(18), 16
    b.fill((0, 1, 0), (end, 8, end), 'air')
    for x in range(end + 1):
        for z in range(end + 1):
            b.set(x, 0, z, 'podzol' if rng.random() < 0.18 else 'grass_block')
    # a broken wall with a gate
    for i in range(end + 1):
        for x, z in ((i, 0), (i, end), (0, i), (end, i)):
            b.set(x, 0, z, 'cobblestone')
            if i % 4 == 0:
                b.fill((x, 1, z), (x, 2, z), BRICKS)
                b.set(x, 3, z, 'stone_brick_slab', minecraft__vertical_half='bottom')
            elif rng.random() < 0.85:
                b.set(x, 1, z, 'cobblestone_wall')
    b.fill((7, 1, 0), (9, 3, 0), 'air')
    for x in (6, 10):
        b.fill((x, 1, 0), (x, 3, 0), BRICKS)
        b.set(x, 4, 0, 'soul_lantern', hanging=False)
    for z in range(11):
        b.set(8, 0, z, 'gravel')
        b.set(rng.choice((7, 9)), 0, z, rng.choice(('gravel', 'cobblestone')))

    def grave(x, z):
        b.set(x, 1, z, 'resurge:gravestone', minecraft__cardinal_direction='north', resurge__asleep=True)
        b.fill((x, 0, z - 2), (x, 0, z - 1), 'coarse_dirt')

    for x in (2, 5, 11, 14):
        for z in (5, 9):
            grave(x, z)
    # the tomb
    b.fill((5, 0, 11), (11, 0, 16), 'deepslate_tiles')
    b.fill((5, 1, 11), (11, 3, 16), BRICKS)
    b.fill((6, 1, 12), (10, 3, 15), 'air')
    for k in range(3):
        for z in range(11, 17):
            b.set(5 + k, 4 + k, z, 'stone_brick_stairs', weirdo_direction=STAIR['east'], upside_down_bit=False)
            b.set(11 - k, 4 + k, z, 'stone_brick_stairs', weirdo_direction=STAIR['west'], upside_down_bit=False)
            b.set(8, 7, z, 'stone_brick_slab', minecraft__vertical_half='bottom')
        for z in (11, 16):
            b.fill((6 + k, 4 + k, z), (10 - k, 4 + k, z), BRICKS)
    b.set(8, 5, 11, MOONSTONE)
    b.fill((8, 1, 11), (8, 2, 11), 'air')
    grave(6, 15)
    grave(10, 15)
    b.chest(8, 1, 15, 'chests/graveyard', minecraft__cardinal_direction='north')
    for x in (7, 9):
        b.set(x, 1, 15, 'white_candle', candles=2, lit=False)
    b.set(6, 3, 12, 'web')
    b.set(10, 3, 15, 'web')
    # a dead tree
    b.fill((2, 1, 13), (2, 5, 13), 'dark_oak_log', pillar_axis='y')
    b.set(3, 4, 13, 'dark_oak_log', pillar_axis='x')
    for x, y, z in ((4, 4, 13), (4, 5, 13), (2, 6, 13), (1, 3, 13), (2, 5, 14)):
        b.set(x, y, z, 'dark_oak_fence')
    return b


RUINS = [moon_altar, watchtower, graveyard]

if __name__ == '__main__':
    for ruin in RUINS:
        ruin().save(ruin.__name__)
