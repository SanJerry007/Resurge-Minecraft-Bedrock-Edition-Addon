"""Pictures for the wiki, drawn from the game's own models and textures.

    python render.py all out/                      every picture the wiki needs, and a contact sheet
    python render.py mob creeper x.png             a mob by its wiki name or full id (variant=charged)
    python render.py face creeper x.png            the front of its head, a small icon
    python render.py block watch_lamp x.png        a block (resurge:keeper=own)
    python render.py item moon_rock x.png          an inventory icon, enlarged
    python render.py structure graveyard x.png     a .mcstructure of the behavior pack (yaw=45)

As a module: mob(), portrait(), block(), item() and structure() return Pillow images, save() writes them as small PNG files.

Files of our own resource pack win over vanilla ones. Vanilla files come from Mojang/bedrock-samples at the tag in
vanilla.json and stay in the cache folder. RESURGE_ROOT and RESURGE_CACHE override where the repository and the cache are.
render_index.json remembers which vanilla files the pictures use, so that a build downloads only those and all at once.
"all" adds to it; a program that draws other pictures calls remember() at its end.

Coordinates are the ones model files use: x to the viewer's right, y up, z away from the viewer, for a viewer the mob is
facing. The mob's right arm is therefore at negative x, and world x is the negative of model x.
Needs: pip install numpy pillow
"""
import copy
import fnmatch
import heapq
import io
import json
import math
import os
import re
import struct
import subprocess
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from functools import cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = Path(os.environ.get('RESURGE_ROOT') or next((p for p in HERE.parents if (p / 'vanilla.json').exists()), HERE))
OURS, BEHAVIOR = ROOT / 'resurge_resource', ROOT / 'resurge_behavior'
TAG = json.loads((ROOT / 'vanilla.json').read_text())['version']
CACHE = Path(os.environ.get('RESURGE_CACHE') or ROOT / '.cache' / 'vanilla') / TAG / 'resource_pack'
RAW = 'https://raw.githubusercontent.com/Mojang/bedrock-samples/{}/resource_pack/{}'
SAMPLES = 'https://github.com/Mojang/bedrock-samples'
INDEX = HERE / 'render_index.json'

sys.path.insert(0, str(ROOT / 'tools'))
import jsonc  # noqa: E402


# ---- files ----
USED = {}  # identifier -> vanilla file, as far as this process looked them up; None for those, and for textures, that do not exist
FETCHED = set()  # the vanilla files this process read


def store(path, data):
    """Put a file into the cache. Another process may want the same one at the same time, so it appears in one step."""
    path.parent.mkdir(parents=True, exist_ok=True)
    part = path.with_name(f'{path.name}.{os.getpid()}')
    part.write_bytes(data)
    try:
        part.rename(path)
    except FileExistsError:  # the other one was faster (Windows; elsewhere the same bytes simply take the place of its file)
        part.unlink()


def download(rel):
    """A file of the vanilla resource pack in the cache. It is empty when that version has no such file."""
    path = CACHE / rel
    if not path.exists():
        try:
            with urllib.request.urlopen(RAW.format(TAG, urllib.parse.quote(rel)), timeout=30) as r:
                data = r.read()
        except urllib.error.HTTPError as e:
            if e.code != 404:
                raise
            data = b''
        store(path, data)
    return path


def fetch(rel):
    """A vanilla file, or None when that version has no such file."""
    if not (CACHE / rel).exists():
        prefetch_remembered()
    path = download(rel)
    if not path.stat().st_size:
        return None
    FETCHED.add(rel)
    return path


def prefetch(files):
    """Download those that are missing, many at a time."""
    with ThreadPoolExecutor(16) as pool:
        list(pool.map(download, files))


@cache
def prefetch_remembered():
    prefetch(remembered().get('files', ()))


def parse(path):
    text = path.read_text(encoding='utf-8-sig')
    try:
        return json.loads(text, strict=False)
    except ValueError:
        return jsonc.Doc(text).data


load = cache(parse)


@cache
def remembered():
    """What render_index.json says: which vanilla file defines what (ids) and which files the pictures read (files)."""
    known = json.loads(INDEX.read_text()) if INDEX.exists() else {}
    return known if known.get('tag') == TAG else {}


def index():
    return remembered() or full_index()


@cache
def listing():
    """The names of all files of the vanilla resource pack. Git tells them without the files themselves; GitHub's web
    interface for programs would do so too, but only 60 times an hour for everyone behind the same address."""
    path = CACHE / 'files.json'
    if not path.exists():
        with tempfile.TemporaryDirectory() as folder:
            subprocess.run(['git', 'clone', '-q', '--bare', '--depth=1', '--filter=blob:none', '--branch', TAG, SAMPLES, folder], check=True)
            names = ['git', '-C', folder, 'ls-tree', '-r', '-z', '--name-only', 'HEAD', 'resource_pack/']
            found = subprocess.run(names, check=True, stdout=subprocess.PIPE).stdout
        store(path, json.dumps([name.partition('/')[2] for name in found.decode().split('\0') if name]).encode())
    return frozenset(json.loads(path.read_text()))


@cache
def full_index():
    """The ids of the whole vanilla resource pack. It has to read every model file, once per version."""
    path = CACHE / 'index.json'
    if path.exists():
        return json.loads(path.read_text())
    # where several files define the same thing the later one counts, so old definitions go first
    defining = sorted((n for n in listing() if re.match(r'(models|render_controllers|animation_controllers|animations|entity|attachables)/.*\.json$', n)),
                      key=lambda n: (not n.endswith('mobs.json'), 'v1.0' not in n, n))
    prefetch(defining)
    ids, version = {}, {}
    for name in defining:
        d = parse(CACHE / name)
        kind = name.split('/')[0]
        if kind == 'models':
            found = [k.split(':')[0].lower() for k in d if k.startswith('geometry.')]
            found += [g['description']['identifier'].lower() for g in d.get('minecraft:geometry', [])]
        elif kind == 'entity':
            desc = d['minecraft:client_entity']['description']
            found, since = [desc['identifier']], [int(x) for x in desc.get('min_engine_version', '0').split('.')]
            if since < version.get(found[0], []):
                continue
            version[found[0]] = since
        elif kind == 'attachables':
            found = ['attachable ' + d['minecraft:attachable']['description']['identifier']]
        else:
            found = d.get(kind, {})
        ids.update(dict.fromkeys(found, name))
    store(path, json.dumps({'ids': ids}).encode())
    return {'ids': ids}


def source(ident):
    """The vanilla file that defines a model, controller, animation, client entity or "attachable <item>", or None."""
    ids = index()['ids'] if ident in index()['ids'] else full_index()['ids']
    USED[ident] = ids.get(ident)
    return USED[ident]


def remember(used=USED, fetched=FETCHED):
    """Add what the pictures needed to render_index.json, by default all that this process needed. A new version starts afresh."""
    known = {'ids': {}, 'files': [], **remembered()}
    ids, files = {**known['ids'], **used}, sorted({*known['files'], *fetched})
    if ids != known['ids'] or files != known['files']:
        INDEX.write_text(json.dumps({'tag': TAG, 'ids': dict(sorted(ids.items())), 'files': files}, indent=1) + '\n', encoding='utf-8', newline='\n')


@cache
def picture_file(rel):
    """The file of a texture that is named without its extension, ours before vanilla, or None."""
    names = rel + '.tga', rel + '.png'
    for own in (OURS / n for n in names):
        if own.exists():
            return own
    there = [n for n in names if n in remembered().get('files', ())]
    if not there and rel not in remembered().get('ids', {}):
        there = [n for n in names if n in listing()]
        USED.update({} if there else {rel: None})
    return fetch(there[0]) if there else None


@cache
def texture(rel):
    """A texture as an array of rows of RGBA floats."""
    path = picture_file(rel)
    if path is None:
        raise FileNotFoundError(f'no texture {rel}')
    return np.asarray(Image.open(path).convert('RGBA'), np.float32) / 255


# ---- Molang ----
TOKEN = re.compile(r"\s*(?:(\d+\.?\d*(?:e[-+]?\d+)?|\.\d+)f?|'([^']*)'|([a-z_][\w.]*)|(\?\?|&&|\|\||->|[<>=!]=|[-+*/%()\[\]{}<>!?:,;=]))", re.I)
SHORT = {'q': 'query', 'v': 'variable', 't': 'temp', 'c': 'context'}
BINARY = [
    {'||': lambda a, b: float(bool(a) or bool(b))},
    {'&&': lambda a, b: float(bool(a) and bool(b))},
    {'==': lambda a, b: float(a == b), '!=': lambda a, b: float(a != b)},
    {'<': lambda a, b: float(a < b), '<=': lambda a, b: float(a <= b), '>': lambda a, b: float(a > b), '>=': lambda a, b: float(a >= b)},
    {'+': lambda a, b: a + b, '-': lambda a, b: a - b},
    {'*': lambda a, b: a * b, '/': lambda a, b: a / b if b else 0.0, '%': lambda a, b: math.fmod(a, b) if b else 0.0},
]
MATH = {
    'sin': lambda a: math.sin(math.radians(a)), 'cos': lambda a: math.cos(math.radians(a)), 'abs': abs, 'sqrt': lambda a: math.sqrt(max(a, 0)),
    'clamp': lambda a, lo, hi: min(max(a, lo), hi), 'floor': math.floor, 'ceil': math.ceil, 'round': round, 'trunc': math.trunc, 'min': min, 'max': max,
    'pow': lambda a, b: a ** b, 'exp': math.exp, 'ln': lambda a: math.log(a) if a > 0 else 0.0, 'mod': lambda a, b: math.fmod(a, b) if b else 0.0,
    'lerp': lambda a, b, t: a + (b - a) * t, 'lerprotate': lambda a, b, t: a + ((b - a + 180) % 360 - 180) * t, 'random': lambda a=0, b=1: (a + b) / 2,
    'inverse_lerp': lambda a, b, v: (v - a) / (b - a) if b != a else 0.0, 'pi': math.pi, 'atan2': lambda y, x: math.degrees(math.atan2(y, x)),
    'asin': lambda a: math.degrees(math.asin(min(max(a, -1), 1))), 'acos': lambda a: math.degrees(math.acos(min(max(a, -1), 1))),
}


class Molang:
    """Just enough of the expression language for poses and render controllers. Names nobody set are 0."""

    def __init__(self, names=()):
        self.names = {self.full(k): v for k, v in dict(names).items()}
        self.tokens, self.at, self.live = [], 0, True  # live is off while reading the branch that is not taken

    @staticmethod
    def full(name):
        head, _, rest = name.lower().partition('.')
        return f'{SHORT.get(head, head)}.{rest}' if rest else head

    def __call__(self, text, this=0.0):
        if not isinstance(text, str):
            return float(text)
        self.names['this'] = this
        kept = self.tokens, self.at
        self.tokens, self.at = [], 0
        for number, string, name, sign in TOKEN.findall(text):
            self.tokens.append(('sign', sign) if sign else ('name', name) if name else ('value', float(number)) if number else ('value', string))
        try:
            return self.block()
        finally:
            self.tokens, self.at = kept

    def take(self, sign):
        if self.at < len(self.tokens) and self.tokens[self.at] == ('sign', sign):
            self.at += 1
            return True
        return False

    def block(self):
        value = 0.0
        while self.at < len(self.tokens) and self.tokens[self.at] != ('sign', '}'):
            done = self.tokens[self.at] == ('name', 'return')
            self.at += done
            value = self.expression()
            self.take(';')
            if done:
                self.at = len(self.tokens)
        return value

    def expression(self):
        if self.tokens[self.at][0] == 'name' and self.tokens[self.at + 1:self.at + 2] == [('sign', '=')]:
            name = self.full(self.tokens[self.at][1])
            self.at += 2
            value = self.expression()
            if self.live:
                self.names[name] = value
            return value
        value = self.binary(0)
        while self.take('??'):
            other = self.binary(0)
            value = other if value is None else value
        value = 0.0 if value is None else value
        if self.take('?'):
            live, second = self.live, 0.0
            self.live = live and bool(value)
            first = self.expression()
            if self.take(':'):
                self.live = live and not value
                second = self.expression()
            self.live = live
            return first if value else second
        return value

    def binary(self, level):
        if level == len(BINARY):
            return self.unary()
        value = self.binary(level + 1)
        while self.at < len(self.tokens) and self.tokens[self.at][0] == 'sign' and self.tokens[self.at][1] in BINARY[level]:
            sign = self.tokens[self.at][1]
            self.at += 1
            value = BINARY[level][sign](value or 0.0, self.binary(level + 1) or 0.0)
        return value

    def unary(self):
        if self.take('-'):
            return -(self.unary() or 0.0)
        if self.take('!'):
            return float(not self.unary())
        if self.take('('):
            value = self.expression()
            self.take(')')
            return value
        if self.take('{'):
            value = self.block()
            self.take('}')
            return value
        kind, value = self.tokens[self.at]
        self.at += 1
        return self.name(self.full(value)) if kind == 'name' else value

    def name(self, name):
        args = []
        if self.take('('):
            while not self.take(')'):
                args.append(self.expression())
                self.take(',')
        elif self.take('['):
            at = int(self.expression())
            self.take(']')
            return self(self.names[name][max(at, 0) % len(self.names[name])]) if self.live else 0.0
        if self.take('->'):  # another entity's value; here everything belongs to one mob
            return self.unary()
        if not self.live:
            return 0.0
        head, _, rest = name.partition('.')
        if head == 'math':
            return float(MATH[rest](*args)) if callable(MATH[rest]) else MATH[rest]
        if head in ('texture', 'geometry', 'material'):
            return rest
        value = self.names.get(name)
        return value(*args) if callable(value) else value


# ---- models ----
def axis(values):
    """Rotation matrix of a model rotation in degrees."""
    x, y, z = (math.radians(v) for v in values)
    x, z = -x, -z
    cx, sx, cy, sy, cz, sz = math.cos(x), math.sin(x), math.cos(y), math.sin(y), math.cos(z), math.sin(z)
    return (np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]]) @ np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
            @ np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]]))


def matrix(rotation=None, at=(0, 0, 0), move=(0, 0, 0), scale=(1, 1, 1)):
    """Turn and scale around the point at, then move."""
    m = np.eye(4)
    m[:3, :3] = (np.eye(3) if rotation is None else axis(rotation)) * np.asarray(scale, float)
    m[:3, 3] = np.asarray(at, float) + move - m[:3, :3] @ at
    return m


def slide(*by):
    return matrix(move=by)


def spin(x=0, y=0, z=0):
    """Right-handed turns about x, then y, then z, each in the space the one before left."""
    return matrix((-x, 0, 0)) @ matrix((0, y, 0)) @ matrix((0, 0, -z))


@cache
def own_models():
    """Identifier -> file for the geometries of our own pack."""
    out = {}
    for path in sorted((OURS / 'models').rglob('*.json')):
        d = load(path)
        out.update({k.split(':')[0].lower(): path for k in d if k.startswith('geometry.')})
        out.update({g['description']['identifier'].lower(): path for g in d.get('minecraft:geometry', [])})
    return out


def lookup(ident):
    """The parsed vanilla file that defines something."""
    rel = source(ident)
    if rel is None:
        raise KeyError(f'{ident} is neither in {OURS.name} nor in vanilla {TAG}')
    return load(fetch(rel))


# the game has the shape of boats built in; this one is made after their texture
BOAT = {'size': (128, 64), 'bones': {'boat': {'name': 'boat', 'pivot': (0, 0, 0), 'rotation': (0, 90, 0), 'cubes': [
    {'origin': (-14, 0, -8), 'size': (28, 3, 16), 'uv': {side: {'uv': uv, 'uv_size': size} for side, uv, size in (
        ('up', (3, 3), (28, 16)), ('down', (34, 3), (28, 16)), ('north', (3, 0), (28, 3)), ('south', (31, 0), (28, 3)))}},
    {'origin': (-14, 3, -10), 'size': (28, 6, 2), 'uv': (0, 35)}, {'origin': (-14, 3, 8), 'size': (28, 6, 2), 'uv': (0, 43)},
    {'origin': (-24, 3, -1), 'size': (18, 6, 2), 'uv': (0, 19), 'pivot': (-15, 3, 0), 'rotation': (0, 90, 0)},
    {'origin': (7, 3, -1), 'size': (16, 6, 2), 'uv': (0, 27), 'pivot': (15, 3, 0), 'rotation': (0, 90, 0)}]}}}


@cache
def geometry(ident):
    """A model as {'size': texture size or None, 'bones': {lower case name: bone}}, with inherited bones merged in."""
    ident = ident.lower()
    if ident == 'geometry.boat':
        return BOAT
    d = load(own_models()[ident]) if ident in own_models() else lookup(ident)
    for g in d.get('minecraft:geometry', []):
        if g['description']['identifier'].lower() == ident:
            size = g['description'].get('texture_width'), g['description'].get('texture_height')
            return {'size': size, 'bones': {b['name'].lower(): b for b in g.get('bones', [])}}
    key = next(k for k in d if k.lower().split(':')[0] == ident)
    g, base = d[key], key.partition(':')[2]
    model = copy.deepcopy(geometry(base)) if base else {'size': (None, None), 'bones': {}}
    model['size'] = g.get('texturewidth') or model['size'][0], g.get('textureheight') or model['size'][1]
    for b in g.get('bones', []):
        old = model['bones'].get(b['name'].lower(), {})
        cubes = ([] if b.get('reset') else old.get('cubes', [])) + b.get('cubes', [])
        model['bones'][b['name'].lower()] = {**old, **b, 'cubes': cubes}
    return model


def faces(cube, mirror=False, inflate=0.0):
    """The faces of a cube as rows of corner, across, down, normal (x, y, z each) and texture rectangle (u, v, wide, high).

    corner is where the rectangle starts, across and down run along its width and height.
    """
    inflate, mirror = cube.get('inflate', inflate), cube.get('mirror', mirror)
    lo = np.asarray(cube['origin'], float) - inflate
    w, h, d = (float(s) + 2 * inflate for s in cube['size'])
    x0, y0, z0 = lo
    x1, y1, z1 = x0 + w, y0 + h, z0 + d
    box = isinstance(cube['uv'], (list, tuple))
    places = {
        'north': ((x0, y1, z0), (w, 0, 0), (0, -h, 0), (0, 0, -1)), 'south': ((x1, y1, z1), (-w, 0, 0), (0, -h, 0), (0, 0, 1)),
        'east': ((x0, y1, z1), (0, 0, -d), (0, -h, 0), (-1, 0, 0)), 'west': ((x1, y1, z0), (0, 0, d), (0, -h, 0), (1, 0, 0)),
        'up': ((x0, y1, z1), (w, 0, 0), (0, 0, -d), (0, 1, 0)),
        'down': ((x0, y0, z1), (w, 0, 0), (0, 0, -d), (0, -1, 0)) if box else ((x0, y0, z0), (w, 0, 0), (0, 0, d), (0, -1, 0)),
    }
    if box:
        (u, v), (a, b, c) = cube['uv'], (math.floor(s + 1e-4) for s in cube['size'])
        rects = {'north': (u + c, v + c, a, b), 'south': (u + 2 * c + a, v + c, a, b), 'east': (u, v + c, c, b), 'west': (u + c + a, v + c, c, b),
                 'up': (u + c, v, a, c), 'down': (u + c + a, v, a, c)}
        turns = {}
    else:
        size = {'north': (w, h), 'south': (w, h), 'east': (d, h), 'west': (d, h), 'up': (w, d), 'down': (w, d)}
        rects = {k: (*f['uv'], *f.get('uv_size', size[k])) for k, f in cube['uv'].items()}
        turns = {k: int(f.get('uv_rotation', 0)) // 90 % 4 for k, f in cube['uv'].items()}
    out = []
    for side, rect in rects.items():
        corner, across, down, normal = (np.array(v, float) for v in places[side])
        if not np.linalg.norm(np.cross(across, down)) or not rect[2] * rect[3]:
            continue
        if box and mirror:
            corner[0], across[0], normal[0] = x0 + x1 - corner[0], -across[0], -normal[0]
        for _ in range(turns.get(side, 0)):
            corner, across, down = corner + across, down, -across
        out.append((*corner, *across, *down, *normal, *rect))
    rows = np.array(out, float).reshape(-1, 16)
    return turned(rows, matrix(cube['rotation'], cube.get('pivot', lo + (w / 2, h / 2, d / 2)))) if cube.get('rotation') else rows


def turned(rows, m):
    """Faces after a 4x4 transformation."""
    rows = rows.copy()
    r = m[:3, :3].T
    rows[:, 0:3] = rows[:, 0:3] @ r + m[:3, 3]
    rows[:, 3:6], rows[:, 6:9], rows[:, 9:12] = rows[:, 3:6] @ r, rows[:, 6:9] @ r, rows[:, 9:12] @ r
    rows[:, 9:12] /= np.linalg.norm(rows[:, 9:12], axis=1, keepdims=True) + 1e-12
    return rows


def sprite(tex):
    """An item sprite one texel thick, the way the game draws items in a hand. x right, y down, z into the picture; 16 wide."""
    solid = tex[..., 3] > 0.5
    high, wide = solid.shape
    k = 16 / wide
    rows = [(0, 0, 0, 16, 0, 0, 0, high * k, 0, 0, 0, -1, 0, 0, wide, high), (0, 0, 1, 16, 0, 0, 0, high * k, 0, 0, 0, 1, 0, 0, wide, high)]
    pad = np.pad(solid, 1)
    for y, x in zip(*np.nonzero(solid)):
        rect = (x + .25, y + .25, .5, .5)
        at = pad[y:y + 3, x:x + 3]
        for free, corner, across, normal in ((not at[1, 0], (x, y), (0, 1), (-1, 0)), (not at[1, 2], (x + 1, y), (0, 1), (1, 0)),
                                             (not at[0, 1], (x, y), (1, 0), (0, -1)), (not at[2, 1], (x, y + 1), (1, 0), (0, 1))):
            if free:
                rows.append((corner[0] * k, corner[1] * k, 0, across[0] * k, across[1] * k, 0, 0, 0, 1, *normal, 0, *rect))
    return np.array(rows, float)


# ---- poses ----
def animation(ident):
    own = own_animations()
    return own[ident] if ident in own else lookup(ident)['animations'][ident]


@cache
def own_animations():
    return {k: v for p in sorted((OURS / 'animations').rglob('*.json')) for k, v in load(p)['animations'].items()}


@cache
def own_controllers():
    out = {}
    for folder, key in (('render_controllers', 'render_controllers'), ('animation_controllers', 'animation_controllers')):
        for p in sorted((OURS / folder).rglob('*.json')):
            out.update(load(p)[key])
    return out


def controller(ident, kind):
    if ident == 'controller.render.iron_golem':  # named by the client entity but in no file: the game falls back to this one
        ident = 'controller.render.default'
    return own_controllers()[ident] if ident in own_controllers() else lookup(ident)[kind][ident]


def playing(desc, molang):
    """(animation id, weight) for everything the client entity plays in the state that the query values describe."""
    names = {k.lower(): v for k, v in desc.get('animations', {}).items()}
    out = []

    def play(ref, weight):
        ident = names.get(ref.lower(), ref)
        if not weight:
            return
        if not ident.startswith('controller.'):
            out.append((ident, weight))
            return
        c = controller(ident, 'animation_controllers')
        state = c.get('initial_state', 'default')
        for _ in range(8):
            ways = [s for t in c['states'][state].get('transitions', []) for s, when in t.items() if molang(when)]
            if not ways:
                break
            state = ways[0]
        entries(c['states'][state].get('animations', []), weight)

    def entries(items, weight=1.0):
        for item in items:
            for ref, w in item.items() if isinstance(item, dict) else [(item, 1.0)]:
                play(ref, molang(w) * weight)

    scripts = desc.get('scripts', {})
    if 'animate' in scripts:
        entries(scripts['animate'])
    else:
        for item in desc.get('animation_controllers', []):
            for ident in item.values() if isinstance(item, dict) else [item]:
                play(ident, 1.0)
    return out


def channel(value, molang, this, now):
    """The three numbers of an animation channel at a time."""
    if isinstance(value, dict):
        times = sorted((k for k in value if re.fullmatch(r'[\d.]+', k)), key=float)
        if not times:
            return channel(value.get('post', value.get('vector', 0)), molang, this, now)
        after = next((t for t in times if float(t) >= now), times[-1])
        before = next((t for t in reversed(times) if float(t) <= now), times[0])

        def at(t, side):
            v = value[t]
            return channel(v.get(side, v.get('post', v.get('pre'))) if isinstance(v, dict) else v, molang, this, now)
        a, b = at(before, 'post'), at(after, 'pre')
        k = (now - float(before)) / (float(after) - float(before)) if float(after) > float(before) else 0
        return a + (b - a) * min(max(k, 0), 1)
    items = value if isinstance(value, list) else [value] * 3
    return np.array([molang(v, t) for v, t in zip(items, this)])


def skeleton(model, plays, molang, now=0.0, pose=()):
    """A 4x4 matrix for each bone. plays is a list of (animation id, weight), pose sets extra {bone: (x, y, z)} rotations."""
    bones = model['bones']
    pivot = {n: np.array(b.get('pivot', (0, 0, 0)), float) for n, b in bones.items()}
    first = {n: np.array(b.get('rotation', b.get('bind_pose_rotation', (0, 0, 0))), float) for n, b in bones.items()}
    turn, move, grow = dict(first), {n: np.zeros(3) for n in bones}, {n: np.ones(3) for n in bones}
    molang.names.setdefault('query.anim_time', now)
    for ident, weight in plays:
        a = animation(ident)
        for name, channels in a.get('bones', {}).items():
            n = name.lower()
            if n not in bones:
                continue
            if a.get('override_previous_animation'):
                turn[n], move[n], grow[n] = first[n], np.zeros(3), np.ones(3)
            if 'rotation' in channels:
                turn[n] = turn[n] + weight * channel(channels['rotation'], molang, turn[n], now)
            if 'position' in channels:
                parent = bones[n].get('parent', '').lower()
                rest = pivot[n] - (pivot[parent] if parent in bones else (0, 24, 0))
                move[n] = move[n] + weight * channel(channels['position'], molang, rest + move[n], now)
            if 'scale' in channels:
                grow[n] = grow[n] * (1 + weight * (channel(channels['scale'], molang, grow[n], now) - 1))
    for n, r in dict(pose).items():
        turn[n.lower()] = np.asarray(r, float)
    done = {}

    def place(n):
        if n not in done:
            parent = bones[n].get('parent', '').lower()
            m = matrix(turn[n], pivot[n], move[n], grow[n])
            done[n] = place(parent) @ m if parent in bones else m
        return done[n]
    return {n: place(n) for n in bones}


# ---- materials ----
# What the game's entity.material and entity.fragment do with a texture. test: texels below this alpha are left out;
# glow: alpha 1 is lit and alpha 0 shines (only an all-zero texel is left out); blend: mixed or added over what is behind;
# solid: hides what is drawn after it although it is see-through.
KINDS = {
    'entity': dict(cull=True),
    'entity_alphatest': dict(test=0.5),
    'entity_emissive_alpha': dict(glow=True),
    'entity_multitexture_masked': dict(test=0.5, masked=True),
    'entity_emissive_layer_alpha_test': dict(test=0.004),
    'entity_emissive_layer_alpha_blend': dict(test=0.004, blend='mix'),
    'slime_outer': dict(blend='mix', cull=True, solid=True),
    'breeze_wind': dict(test=0.004, blend='mix'),
    'charged_creeper': dict(test=0.5, blend='add'),
}
MATERIALS = {
    **dict.fromkeys(('creeper', 'silverfish', 'snow_golem', 'snow_golem_pumpkin'), 'entity'),
    **dict.fromkeys(('spider', 'enderman', 'phantom', 'drowned'), 'entity_emissive_alpha'),
    **dict.fromkeys(('villager_v2_masked', 'zombie_villager_v2_masked'), 'entity_multitexture_masked'),
    **dict.fromkeys(('creaking_eyes', 'breeze_eyes'), 'entity_emissive_layer_alpha_test'),
    'warden_bioluminescent_layer': 'entity_emissive_layer_alpha_blend',
}


@cache
def own_materials():
    path = OURS / 'materials/entity.material'
    names = load(path)['materials'] if path.exists() else {}
    return dict(k.split(':') for k in names if ':' in k)


def material(name):
    name = own_materials().get(name, name)
    name = MATERIALS.get(name, name)
    return KINDS.get(name, KINDS['entity_alphatest'])


def prepare(textures, kind):
    """One RGBA array and one array of how much each texel ignores the light, from the textures of a layer."""
    tex = textures[0]
    if kind.get('masked') and len(textures) > 1:  # the second texture says where the first one shows
        high, wide = max(t.shape[0] for t in textures[:2]), max(t.shape[1] for t in textures[:2])
        a, b = (np.repeat(np.repeat(t, high // t.shape[0], 0), wide // t.shape[1], 1) for t in textures[:2])
        tex = np.where((b[..., :3].sum(-1) * (1 - b[..., 3]) > 0)[..., None], a, b)
    tex = tex.copy()
    shine = np.zeros(tex.shape[:2], np.float32)
    if kind.get('glow'):
        shine = 1 - tex[..., 3]
        tex[..., 3] = tex.any(-1)
    elif kind.get('blend') != 'mix':
        tex[..., 3] = tex[..., 3] >= kind['test'] if kind.get('test') else 1
    return tex, shine


# ---- drawing ----
class Layer:
    """Boxes that share a texture. parts are arrays of faces, one array per box.

    cull drops the backs of faces. blend is None, 'mix' or 'add'; solid tells whether a blended layer hides what comes
    after it. flat ignores the direction of the light, gain multiplies it, alpha fades a blended layer. over puts the
    layer on top of the earlier ones where both lie at the same depth. size is the texture size the rectangles refer to.
    """

    def __init__(self, parts, tex, size=(None, None), shine=None, cull=False, blend=None, solid=False, flat=False, gain=1.0, alpha=1.0, over=True):
        self.rows, self.tex, self.blend, self.flat, self.gain, self.alpha, self.over = np.concatenate(parts), tex, blend, flat, gain, alpha, over
        self.solid = solid or blend is None
        self.shine = np.zeros(tex.shape[:2], np.float32) if shine is None else shine
        self.tiles = {}
        high, wide = tex.shape[:2]
        self.rows[:, 12:16] *= np.tile((wide / (size[0] or wide), high / (size[1] or high)), 2)
        # nobody sees the inside of a box without holes
        boxes = np.split(self.rows, np.cumsum([len(p) for p in parts])[:-1])
        self.back = np.zeros(len(self.rows), bool) if cull else np.concatenate(
            [np.full(len(b), len(b) < 6 or not all(self.texels(tex, r[12:16])[..., 3].all() for r in b)) for b in boxes])

    @staticmethod
    def texels(tex, rect):
        """The part of a texture in a rectangle; a negative size mirrors it, and the texture repeats."""
        def places(at, size):
            n = max(round(abs(size)), 1)
            return np.floor(at + (np.arange(n) + .5) * size / n).astype(int)
        return tex[places(rect[1], rect[3]) % tex.shape[0]][:, places(rect[0], rect[2]) % tex.shape[1]]

    def tile(self, rect, bright):
        """The texels of a face in this light as an image, the colour multiplied by the alpha. Pillow maps an image with 16
        fraction bits, so every texel is 8 pixels wide."""
        key = *rect, bright
        if key not in self.tiles:
            t, shine = self.texels(self.tex, rect).copy(), self.texels(self.shine, rect)[..., None]
            t[..., :3] *= np.minimum((shine + (1 - shine) * bright), 1)
            if self.blend:
                t[..., 3] *= self.alpha
                t[..., :3] *= t[..., 3:]
            self.tiles[key] = Image.fromarray((t * 255 + 0.5).astype(np.uint8).repeat(8, 0).repeat(8, 1))
        return self.tiles[key]


def mob_light(n):
    """Java's light for mobs, which the Minecraft Wiki's pictures have too: top 1, front 0.74, sides 0.5, bottom 0.4."""
    lamps = np.array([(0.2, 1, -0.7), (-0.2, 1, 0.7)]) / 1.237
    return np.minimum(0.4 + 0.6 * np.maximum(n @ lamps.T, 0).sum(1), 1)


def block_light(n):
    """The game's fixed light for block faces: top 1, north and south 0.8, east and west 0.6, bottom 0.5."""
    return np.where(n[:, 1] > 0, 1.0, 0.5) * n[:, 1] ** 2 + 0.8 * n[:, 2] ** 2 + 0.6 * n[:, 0] ** 2


def icon_light(n):
    """Light for blocks in the inventory, measured on the Minecraft Wiki's icons: top 1, left side 0.65, right side 0.43."""
    return np.where(n[:, 1] > 0, 1.0, 0.4) * n[:, 1] ** 2 + 0.43 * n[:, 2] ** 2 + 0.65 * n[:, 0] ** 2


def camera(yaw=45, pitch=30):
    """Rows are the picture's right, up and into-the-picture axes. A positive yaw turns the mob towards the left."""
    y, p = math.radians(yaw), math.radians(pitch)
    right, ahead = np.array([math.cos(y), 0, math.sin(y)]), np.array([-math.sin(y), 0, math.cos(y)])
    up = np.array([0, 1, 0])
    return np.array([right, up * math.cos(p) + ahead * math.sin(p), ahead * math.cos(p) - up * math.sin(p)])


def draw(layers, box=(600, 600), scale=None, yaw=45, pitch=30, light=mob_light, smooth=3, whole=False):
    """The layers as a trimmed RGBA picture that fits the box, or at a fixed number of pixels per model unit (whole rounds it)."""
    view = camera(yaw, pitch)
    if scale is None:  # see on a small picture first how far the visible texels reach
        small, k = paint(layers, view, light, 160)
        ys, xs = np.nonzero(small[..., 3])
        scale = min(box[0] * k / (np.ptp(xs) + 1), box[1] * k / (np.ptp(ys) + 1))
        scale = max(int(scale), 1) if whole else scale
    im = finish(paint(layers, view, light, None, scale * smooth)[0], smooth)
    return im.crop(im.getchannel('A').getbbox())


def paint(layers, view, light, width=None, k=None):
    """All faces on one canvas, premultiplied RGBA, k pixels per model unit or width pixels wide. Returns it and k."""
    shown = []
    for layer in layers:
        r = layer.rows
        p, a, d, n = (r[:, i:i + 3] @ view.T for i in (0, 3, 6, 9))
        shown.append((layer, p, a, d, n[:, 2] < 0, (np.ones(len(r)) if layer.flat else light(r[:, 9:12])) * layer.gain))
    corners = np.concatenate([np.concatenate([p, p + a, p + d, p + a + d]) for _, p, a, d, _, _ in shown])
    lo, hi = corners.min(0), corners.max(0)
    k = k or width / max(hi[0] - lo[0], hi[1] - lo[1])
    wide, high = (math.ceil((hi[i] - lo[i]) * k) + 6 for i in (0, 1))
    color, depth = np.zeros((high, wide, 4), np.uint8), np.full((high, wide), np.inf, np.float32)
    for blended in (False, True):  # opaque layers first
        for layer, p, a, d, front, bright in shown:
            if (layer.blend is not None) != blended:
                continue
            if layer.over:
                depth += 2e-3
            order = np.nonzero(front | layer.back)[0]
            if not layer.solid:  # from back to front
                order = order[np.argsort(-(p + (a + d) / 2)[order, 2], kind='stable')]
            for i in order:
                corner = (p[i, 0] - lo[0]) * k + 3, (hi[1] - p[i, 1]) * k + 3, p[i, 2]
                face(color, depth, layer, corner, a[i] * (k, -k, 1), d[i] * (k, -k, 1), layer.tile(layer.rows[i, 12:16], bright[i]))
    return color, k


def face(color, depth, layer, corner, a, d, tile):
    """One textured parallelogram: from the corner, a runs along the texture's width and d along its height."""
    det = a[0] * d[1] - a[1] * d[0]
    if abs(det) < 1e-9:
        return
    xs, ys = (corner[0] + np.array([0, a[0], d[0], a[0] + d[0]]), corner[1] + np.array([0, a[1], d[1], a[1] + d[1]]))
    x0, x1, y0, y1 = max(int(xs.min()), 0), int(xs.max()) + 2, max(int(ys.min()), 0), int(ys.max()) + 2
    was = depth[y0:y1, x0:x1]
    high, wide = was.shape
    # the face grows by a hair to leave no gaps to its neighbours
    n, m = tile.width * (1 - 2e-4) / det, tile.height * (1 - 2e-4) / det
    dx, dy = x0 - corner[0], y0 - corner[1]
    inverse = (d[1] * n, -d[0] * n, (d[1] * dx - d[0] * dy) * n + tile.width * 1e-4, -a[1] * m, a[0] * m, (a[0] * dy - a[1] * dx) * m + tile.height * 1e-4)
    got = np.asarray(tile.transform((wide, high), Image.AFFINE, inverse))
    zx, zy = (a[2] * d[1] - d[2] * a[1]) / det, (d[2] * a[0] - a[2] * d[0]) / det
    z = ((np.arange(wide) + .5 + dx) * zx + corner[2]).astype(np.float32) + ((np.arange(high) + .5 + dy) * zy).astype(np.float32)[:, None]
    hit = (got[..., 3] > 0) & (z < was - 1e-3)
    here = color[y0:y1, x0:x1]
    if layer.solid:
        np.copyto(was, z, where=hit)
    if layer.blend is None:
        np.copyto(here, got, where=hit[..., None])
        return
    new, old = got[hit].astype(np.uint16), here[hit].astype(np.uint16)
    if layer.blend == 'add':
        new = np.minimum(old + np.column_stack([new[:, :3], new[:, :3].max(1)]), 255)
        new[:, 3] = np.maximum(old[:, 3], new[:, :3].max(1))
    else:
        new = new + (old * (255 - new[:, 3:]) + 127) // 255
    here[hit] = new


def finish(color, smooth):
    """Average the oversampled picture down and divide by the alpha again."""
    small = np.asarray(Image.fromarray(color).reduce(smooth)).astype(np.float32)
    small[..., :3] = np.minimum(small[..., :3] * 255 / np.maximum(small[..., 3:], 1), 255)
    return Image.fromarray((small + 0.5).astype(np.uint8))


# ---- mobs ----
@cache
def own_entities():
    return {d['identifier']: d for p in sorted((OURS / 'entity').rglob('*.json')) for d in [load(p)['minecraft:client_entity']['description']]}


def client(ident):
    """The description of a client entity."""
    return own_entities()[ident] if ident in own_entities() else lookup(ident)['minecraft:client_entity']['description']


def growth(ident, queries=()):
    """How many times larger than its model the game draws a mob, by the scale in its scripts."""
    scripts, molang = client(ident).get('scripts', {}), Molang({f'query.{k}': v for k, v in dict(queries).items()})
    if 'scaleX' in scripts:
        molang('\n'.join(scripts.get('pre_animation', [])))
    return float(molang(scripts.get('scaleX', scripts.get('scale', 1)), 1)) or 1.0


def matching(rules, name, molang, none):
    """The value of the last {pattern: value} rule that fits a bone name."""
    out = none
    for rule in rules:
        for pattern, value in rule.items():
            if fnmatch.fnmatchcase(name.lower(), pattern.lower()):
                out = value
    return out


def below(model, name):
    """The names of a bone and all bones that hang on it, or of all bones."""
    bones, out = model['bones'], {name}
    if name not in bones:
        return set(bones)
    while more := {n for n, b in bones.items() if b.get('parent', '').lower() in out} - out:
        out |= more
    return out


def mob_layers(ident, queries=(), variables=(), play=None, pose=(), hide=(), hold=None, wear=(), cap=None, now=0.0, skip=(), older=None, only=None):
    """What a client entity draws, layer by layer, in the state given by query values.

    play replaces the animations the entity would run by itself, pose sets bone rotations on top, hide lists bones to
    leave out, skip render controllers to leave out, hold is an item id for the right hand, wear lists pieces of armour,
    cap is a block for the head, older the file of an old vanilla definition to use instead of the current one, only a
    bone to draw with what hangs on it.
    """
    desc = load(fetch(older))['minecraft:client_entity']['description'] if older else client(ident)
    properties = dict(queries).get('property', {})
    molang = Molang({**{f'query.{k}': v for k, v in dict(queries).items()}, 'query.property': lambda name: properties.get(name, 0.0),
                     **{f'variable.{k}': v for k, v in dict(variables).items()}, 'context.hand_sign': 1.0})  # items are in the right hand
    scripts = desc.get('scripts', {})
    molang('\n'.join(scripts.get('initialize', []) + scripts.get('pre_animation', [])))
    molang.names.update({f'variable.{k}': v for k, v in dict(variables).items()})
    plays = playing(desc, molang) if play is None else [(desc['animations'].get(p, p), 1.0) for p in play]
    lower = {kind: {k.lower(): v for k, v in desc.get(kind, {}).items()} for kind in ('geometry', 'textures', 'materials')}
    out, body = [], None
    for entry in desc.get('render_controllers', ['']):
        name, when = next(iter(entry.items())) if isinstance(entry, dict) else (entry, 1)
        if not molang(when) or name in skip:
            continue
        c = controller(name, 'render_controllers') if name else PLAIN
        for group in c.get('arrays', {}).values():
            molang.names.update({k.lower(): v for k, v in group.items()})
        ident_ = lower['geometry'][molang(c['geometry'])]
        model = geometry(ident_)
        bones = skeleton(model, plays, molang, now, pose)
        body = body or (model, bones)
        textures = [texture(lower['textures'][molang(t)]) for t in c['textures']]
        parts, chosen = {}, below(model, only)
        for n, b in model['bones'].items():
            shown = n in chosen and matching(c.get('part_visibility', []), n, molang, True)
            if b.get('neverRender') or n in hide or not (shown if isinstance(shown, bool) else molang(shown)):
                continue
            if b.get('cubes'):
                kind = molang(matching(c['materials'], n, molang, 'material.default'))
                parts.setdefault(kind, []).extend(turned(faces(cube, b.get('mirror', False), b.get('inflate', 0.0)), bones[n]) for cube in b['cubes'])
        for kind, rows in parts.items():
            how = material(lower['materials'].get(kind, 'entity_alphatest'))
            tex, shine = prepare(textures, how)
            flat = c.get('ignore_lighting', False) and how is not KINDS['entity_alphatest']
            tint = c.get('color')
            alpha = 1.0
            if tint:
                r, g, b, alpha = (molang(tint.get(k, 1.0), 1.0) for k in 'rgba')
                tex[..., :3] *= (r, g, b)
            if alpha > 0:
                out.append(Layer(rows, tex, model['size'], shine, how.get('cull', False), how.get('blend'), how.get('solid', False), flat,
                                 c.get('light_color_multiplier', 1.0), alpha))
    if hold:
        out += held(hold, *body, molang)
    out += [worn(piece, body[1]) for piece in wear]
    if cap:  # 10 units wide, 0.5 above the neck, as Java draws the snow golem's pumpkin
        m = body[1]['head'] @ slide(*body[0]['bones']['head']['pivot']) @ slide(0, 0.5, 0) @ matrix(scale=(0.625,) * 3)
        out += [Layer([turned(rows, m)], block_pixels(path), (16, 16)) for path, rows in block_faces(cap, {'minecraft:cardinal_direction': 'north'})]
    return out


BOW = dict(variables={'is_holding_right': 1}, hold='minecraft:bow')
PLAIN = {'geometry': 'geometry.default', 'materials': [{'*': 'material.default'}], 'textures': ['texture.oak']}  # boats have no render controller
SPIKES = {'spike_extension': 0, 'spike_shake': 0, 'tail_base_angle': 0}
MOBS = {  # the state each mob is shown in, as arguments of mob_layers; mobs that are not listed stand idle
    **dict.fromkeys(('minecraft:skeleton', 'minecraft:stray', 'minecraft:bogged', 'minecraft:parched', 'resurge:skeleton_raged'), BOW),
    'resurge:night_watcher': {**BOW, 'hold': 'resurge:night_watcher_bow'},
    'minecraft:pillager': dict(variables={'attack_state': 1}, hold='minecraft:crossbow'),
    'minecraft:vindicator': dict(queries={'is_angry': 1, 'is_item_equipped': 1, 'life_time': 0.413}, variables={'has_target': 1}, hold='minecraft:iron_axe'),
    'minecraft:evocation_illager': dict(queries={'is_casting': 1}),
    'minecraft:vex': dict(queries={'life_time': 0.196}, hold='minecraft:iron_sword'),
    'minecraft:guardian': dict(variables=SPIKES),
    'minecraft:elder_guardian': dict(queries={'is_elder': 1}, variables=SPIKES),
    'minecraft:phantom': dict(now=0.9),
    'minecraft:silverfish': dict(play=()),
    'minecraft:endermite': dict(play=()),
    'minecraft:warden': dict(queries={'time_since_last_vibration_detection': -1}),
    # the game's code moves the arms of the current model; the older files do it themselves
    'minecraft:snow_golem': dict(older='entity/snow_golem.v1.0.entity.json', cap='minecraft:carved_pumpkin'),
    'minecraft:creaking': dict(queries={'property': {'minecraft:creaking_state': 'hostile_observed'}}),
    'minecraft:iron_golem': dict(skip=('controller.render.iron_golem_cracks',)),
}
BABY = {'baby': dict(queries={'is_baby': 1})}
VARIANTS = {  # more pictures of a mob: what replaces its usual state; "rider" names who sits on it
    **{i: BABY for i in ('minecraft:zombie', 'minecraft:husk', 'minecraft:frostbite', 'minecraft:zombie_villager_v2', 'minecraft:villager_v2',
                         'resurge:zombie_raged', 'resurge:husk_raged', 'resurge:frostbite_raged')},
    'minecraft:drowned': {**BABY, 'trident': dict(hold='minecraft:trident')},
    'resurge:drowned_raged': {**BABY, 'trident': dict(hold='resurge:thunder_trident')},
    'minecraft:creeper': {'charged': dict(queries={'is_powered': 1})},
    'minecraft:zombie_horse': {**BABY, 'rider': dict(rider=('minecraft:zombie', dict(variables={'melee_spear_equipped': 1}, hold='minecraft:iron_spear')))},
    'minecraft:skeleton_horse': {**BABY, 'rider': dict(rider=('minecraft:skeleton', {**BOW, 'queries': {'has_target': 1}}))},
    'minecraft:armor_stand': {'zombie_leather': dict(wear=tuple(f'resurge:zombie_leather_{p}' for p in ('leggings', 'boots', 'chestplate', 'helmet')))},
}
SEAT = 0, 8, 3.2  # where the feet of a rider would be on a horse: its seat (0, 1.1, -0.2) in blocks less 0.6 for the legs


def full(name):
    """The identifier of a mob, item or block that is named without its namespace: ours if we have one."""
    ours = 'resurge:' + name
    return name if ':' in name else ours if ours in {**own_entities(), **own_items(), **own_blocks()} else 'minecraft:' + name


def layers_of(name, variant=None):
    """What a mob looks like in the wiki, as layers."""
    ident = full(name)
    state = {**MOBS.get(ident, {}), **(VARIANTS[ident][variant] if variant else {})}
    rider = state.pop('rider', None)
    out = mob_layers(ident, **state)
    if rider:
        who, how = rider
        for layer in mob_layers(who, **{**how, 'queries': {**how.get('queries', {}), 'is_riding': 1}}):
            layer.rows = turned(layer.rows, slide(*SEAT))
            out.append(layer)
    return out


def mob(name, variant=None, box=(600, 600), yaw=45, pitch=30):
    """A mob the way the Minecraft Wiki shows it."""
    return draw(layers_of(name, variant), box, yaw=yaw, pitch=pitch)


def portrait(name, size=64):
    """The front of a mob's head without shadows, to stand next to its name. The size is a limit: texels stay whole."""
    ident = full(name)
    state = {**MOBS.get(ident, {}), 'hold': None, 'hide': ('right_tendril', 'left_tendril', *(f'spikepart{i}' for i in range(12)))}
    if ident == 'minecraft:warden':  # it tilts its head
        state['play'] = ()
    return draw(mob_layers(ident, **state, only='head'), (size, size), yaw=45 if ident.endswith('_horse') else 0, pitch=0,
                light=lambda n: np.ones(len(n)), smooth=1, whole=True)


# ---- items on a mob ----
@cache
def own_attachables():
    return {d['identifier']: d for p in sorted((OURS / 'attachables').rglob('*.json')) for d in [load(p)['minecraft:attachable']['description']]}


def attachable(ident):
    """The description of how an item looks in a hand or on a body, or None for a plain sprite."""
    if ident.endswith('_spear'):  # the game has these built in
        kind = ident.split(':')[1].removesuffix('_spear').replace('golden', 'gold').replace('wooden', 'wood')
        return {'geometry': {'default': 'geometry.spear'}, 'textures': {'default': f'textures/entity/spear/{kind}_spear'},
                'animations': {'wield': 'animation.spear.held_third_person'}}
    if ident in own_attachables():
        return own_attachables()[ident]
    if ident.startswith('minecraft:copper_') and ident.endswith(('_helmet', '_chestplate', '_leggings', '_boots')):  # so are these
        return {**(like := attachable(ident.replace('copper', 'iron'))), 'textures': {'default': like['textures']['default'].replace('iron', 'copper')}}
    rel = source('attachable ' + ident)
    return load(fetch(rel))['minecraft:attachable']['description'] if rel else None


def held(ident, model, bones, molang):
    """Layers of an item in the right hand: its attachable, or its sprite placed like a tool."""
    desc = attachable(ident)
    if desc:
        shape, tex = geometry(desc['geometry']['default']), texture(desc['textures']['default'])
        wield = [i for i in desc['animations'].values() if re.fullmatch(r'animation.*\.(wield|held|third_main)(_third_person)?', i)]
        own = skeleton(shape, [(i, 1.0) for i in wield], molang)
        grip = bones['rightitem'] @ slide(*model['bones']['rightitem'].get('pivot', (0, 0, 0)))
        rows, flat = [], False
        bound = {n for top, b in shape['bones'].items() if b.get('binding') for n in below(shape, top)}  # these count from the shoulders
        for n, b in shape['bones'].items():
            here = grip @ (slide(0, -24, 0) if n in bound else np.eye(4)) @ own[n]
            rows += [turned(faces(cube), here) for cube in b.get('cubes', [])]
            for m in b.get('texture_meshes', []):  # the sprite lies flat, its top edge towards the front, before it is turned
                (px, py, pz), (x, y, z), flat = m.get('position', (0, 0, 0)), m.get('local_pivot', (0, 0, 0)), True
                lay = np.array([[1, 0, 0, -x], [0, 0, -1, y], [0, 1, 0, -z], [0, 0, 0, 1]], float)
                place = slide(px, b.get('pivot', (0, 0, 0))[1] - py, pz) @ matrix(m.get('rotation', (0, 0, 0)), scale=m.get('scale', (1, 1, 1)))
                rows.append(turned(sprite(tex), here @ place @ lay))
        return [Layer(rows, prepare([tex], KINDS['entity_alphatest'])[0], (None, None) if flat else shape['size'])]
    tex = texture(icon_texture(ident))
    # Java's "handheld" pose: the arm's space with y down, then the item's own turn and size
    m = bones.get('rightitem', bones['rightarm']) @ slide(*model['bones']['rightarm']['pivot']) @ np.diag([1, -1, 1, 1]) @ spin(x=-90, y=180) @ slide(1, 2, -10)
    m = m @ slide(0, 4, 0.5) @ spin(y=-90, z=55) @ matrix(scale=(0.85, 0.85, 0.85)) @ slide(-8, -8, -8)
    m = m @ np.array([[1, 0, 0, 0], [0, -1, 0, 16], [0, 0, -1, 8.5], [0, 0, 0, 1]], float)
    return [Layer([turned(sprite(tex), m)], prepare([tex], KINDS['entity_alphatest'])[0])]


def worn(ident, bones):
    """The layer of a piece of armour, whose boxes follow the bones of the same names."""
    desc = attachable(ident)
    shape, tex = geometry(desc['geometry']['default']), texture(desc['textures']['default'])
    tex = dyed(tex) if ident.startswith('minecraft:leather_') else tex
    parts = [turned(faces(cube, b.get('mirror', False), b.get('inflate', 0.0)), bones[n])
             for n, b in shape['bones'].items() if n in bones for cube in b.get('cubes', [])]
    return Layer(parts, prepare([tex], KINDS['entity_alphatest'])[0], shape['size'])


# ---- item icons ----
@cache
def own_items():
    """Our items: identifier -> texture key."""
    out = {}
    for p in sorted((BEHAVIOR / 'items').rglob('*.json')):
        d = load(p)['minecraft:item']
        icon = d['components'].get('minecraft:icon')
        if icon:
            out[d['description']['identifier']] = icon if isinstance(icon, str) else icon.get('texture') or icon['textures']['default']
    return out


@cache
def icon_table():
    """Item texture keys -> texture path or a list of them, ours over vanilla."""
    out = {}
    for path in (fetch('textures/item_texture.json'), OURS / 'textures/item_texture.json'):
        out.update({key: v['textures'] for key, v in load(path)['texture_data'].items()})
    return out


ICONS = {  # vanilla items whose icon has a name of its own
    'bow': 'bow_standby', 'crossbow': 'crossbow_standby', 'book': 'book_normal', 'written_book': 'book_written', 'writable_book': 'book_writable',
    'enchanted_book': 'book_enchanted', 'bone_meal': 'dye_powder_white', 'golden_apple': 'apple_golden', 'enchanted_golden_apple': 'apple_golden',
    'golden_carrot': 'carrot_golden', 'scute': 'turtle_shell_piece', 'turtle_scute': 'turtle_shell_piece', 'glass_bottle': 'potion_bottle_empty',
    'redstone': 'redstone_dust', 'slime_ball': 'slimeball', 'cod': 'fish_raw', 'cooked_cod': 'fish_cooked', 'tropical_fish': 'fish_clownfish_raw',
    'tropical_fish_bucket': 'bucket_tropical', 'tropical_fish_spawn_egg': 'spawn_eggs/spawn_egg_tropicalfish',
    'zombie_pigman_spawn_egg': 'spawn_eggs/spawn_egg_zombified_piglin', 'clock': 'clock_item', 'compass': 'compass_item',
    'lodestone_compass': 'lodestonecompass_item', 'minecart': 'minecart_normal', 'melon_slice': 'melon', 'glistering_melon_slice': 'melon_speckled',
    'sugar_cane': 'reeds', 'totem_of_undying': 'totem', 'iron_chain': 'chain', 'fire_charge': 'fireball', 'firework_rocket': 'fireworks',
    'firework_star': 'fireworks_charge', 'oak_sign': 'sign', 'dark_oak_sign': 'sign_darkoak', 'ink_sac': 'dye_powder_black', 'lapis_lazuli': 'dye_powder_blue',
    'cocoa_beans': 'dye_powder_brown', 'glow_ink_sac': 'dye_powder_glow', 'light_gray_dye': 'dye_powder_silver',
    **{f'{color}_dye': f'dye_powder_{color}_new' for color in ('black', 'blue', 'brown', 'white')},
}
HEADS = {  # item -> texture, in the order of the data values that minecraft:skull has for them
    'skeleton_skull': 'skeleton/skeleton', 'wither_skeleton_skull': 'skeleton/wither_skeleton', 'zombie_head': 'zombie/zombie', 'player_head': 'steve',
    'creeper_head': 'creeper/creeper',
}
SOLID_HOLES = re.compile('glass$|leaves|spawner|grate|lightning_rod')  # blocks with holes that are shown as blocks all the same


POTIONS = [name for name, n in (  # the effect of every potion id, as the files spell it; the first five have none
    ('', 5), ('nightVision', 2), ('invisibility', 2), ('jump', 3), ('fireResistance', 2), ('moveSpeed', 3), ('moveSlowdown', 2), ('waterBreathing', 2),
    ('heal', 2), ('harm', 2), ('poison', 3), ('regeneration', 3), ('damageBoost', 3), ('weakness', 2), ('wither', 1), ('turtleMaster', 3), ('slowFall', 2),
    ('moveSlowdown', 1), ('windCharged', 1), ('weaving', 1), ('oozing', 1), ('infested', 1)) for _ in range(n)]


def icon_name(short, data):
    """The file name of a vanilla item's icon, as far as names follow a rule."""
    if short in ICONS:
        return ICONS[short]
    if short.endswith('_spawn_egg'):
        return 'spawn_eggs/spawn_egg_' + short.removesuffix('_spawn_egg')
    if short.endswith('_dye'):
        return 'dye_powder_' + short.removesuffix('_dye')
    if short.endswith('potion'):
        kind = short.removesuffix('potion').strip('_') or (not POTIONS[data] and 'drinkable')
        return '_'.join(filter(None, ('potion_bottle', kind, POTIONS[data])))
    if short == 'arrow' and data:  # potion id + 1; the effects of lingering potions and of arrows are listed in the same order
        effects = [path.rpartition('_')[2] for path in icon_table()['potion_bottle_lingering']]
        return icon_table()['tipped_arrow'][effects.index(POTIONS[data - 1] or 'lingering')].rpartition('/')[2]
    return re.sub('^music_disc_', 'record_', re.sub('^golden_', 'gold_', re.sub('^wooden_', 'wood_', short)))


@cache
def icons_by_words():
    """The icon files by the words in their names, because many items have the same words in another order: acacia_boat is boat_acacia."""
    return {frozenset(re.split('[_/]', name[15:-4])): name[:-4] for name in sorted(listing(), reverse=True) if re.match('textures/items/.*[.]png', name)}


def icon_texture(ident, data=0):
    """The path of the flat picture that stands for an item in the inventory, or None for a block that is shown as a block."""
    short = ident.split(':')[1].removeprefix('waxed_')
    if ident in own_items():
        return icon_table()[own_items()[ident]]
    if ident in own_blocks():
        return None
    name, paths = icon_name(short, data), []
    if name != short:
        paths.append(f'textures/items/{name}')
    if short in icon_table():
        path = icon_table()[short]
        paths.append(path[min(data, len(path) - 1)] if isinstance(path, list) else path)
    looks = block_looks(short)
    key = looks.get('carried_textures', looks.get('textures'))
    if short.endswith(('bars', 'pane')) and isinstance(key, dict):
        key = key['north']
    if isinstance(key, str) and key in block_tables()[1]:
        path = terrain_texture(key, data)
        if path.startswith('textures/items') or (texture(path)[..., 3] == 0).any() and not SOLID_HOLES.search(short):
            paths.append(path)
    if not key or short.endswith('sign'):
        paths += [f'textures/items/{short}', f'textures/items/{short}_raw']
    found = next((path for path in paths if path.startswith(('textures/items', 'textures/blocks')) and picture_file(path)), None)
    return found or (None if key else icons_by_words().get(frozenset(re.split('[_/]', name))))


def dyed(tex):
    """Leather: opaque texels take the dye, almost clear ones keep their colour."""
    out = tex.copy()
    out[..., :3] *= np.where(tex[..., 3:] > 0.5, (0.627, 0.396, 0.251), 1)
    out[..., 3] = tex[..., 3] > 0
    return out


TIPPED = {'slowness': 2, 'weakness': 12, 'poison': 13, '42': 16}  # potion, or data value -> its arrow in item_texture.json


def item(name, size=320):
    """An item as in the inventory: its icon with every texel enlarged alike, or the block. "sand:1" names a data value."""
    name = re.sub(r'^minecraft:arrow:(\w+)$', lambda m: f'minecraft:tipped_arrow:{TIPPED[m[1]]}', name)
    name, data = re.fullmatch(r'(.*?)(?::(\d+))?', name).groups()
    ident, data = full(name), int(data or 0)
    if ident == 'minecraft:shield':
        shape = geometry('geometry.shield')
        return draw([Layer([faces(c) for c in shape['bones']['shield']['cubes']], texture('textures/entity/shield'), shape['size'])], (size, size), pitch=15)
    head = [*HEADS.values()][data] if ident == 'minecraft:skull' else HEADS.get(ident.split(':')[1])
    if head:
        rows = faces({'origin': (-4, 0, -4), 'size': (8, 8, 8), 'uv': (0, 0)})
        tex = prepare([texture('textures/entity/' + head)], KINDS['entity'])[0]
        return draw([Layer([rows], tex, (64, tex.shape[0] * 64 / tex.shape[1]))], (size, size), yaw=-45, light=icon_light)
    path = icon_texture(ident, data)
    if path is None:
        return block_icon('minecraft:red_sand' if (ident, data) == ('minecraft:sand', 1) else ident, data, size)
    tex = dyed(texture(path)) if ident.startswith('minecraft:leather_') else texture(path)
    im = Image.fromarray((tex * 255 + 0.5).astype(np.uint8))
    im = im.crop((0, 0, im.width, min(im.width, im.height)))  # the first picture of a moving icon
    k = max(size // im.width, 1)
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


# ---- blocks ----
# Shapes and texture cut-outs are in world axes (x east, y up, z south) and sixteenths of a block.
TURN = {'north': 0, 'east': 90, 'south': 180, 'west': -90}  # model turn that brings a front from north to a side
STEP = {'north': (0, 0, -1), 'south': (0, 0, 1), 'west': (-1, 0, 0), 'east': (1, 0, 0), 'up': (0, 1, 0), 'down': (0, -1, 0)}
BACK = {'north': 'south', 'south': 'north', 'west': 'east', 'east': 'west', 'up': 'down', 'down': 'up'}
AROUND = ('south', 'west', 'north', 'east')  # clockwise from above; also the direction of beds
FACING = ('down', 'up', 'north', 'south', 'west', 'east')  # facing_direction
CLIMB = ('east', 'west', 'south', 'north')  # weirdo_direction of stairs: the side they climb towards
SOLID = re.compile(r'^(?!.*(air|stairs|slab|wall|fence|bars|(?<!sea_)lantern|lamp|candle|rod|door|carpet|layer|plate|chest|bed|web|button|ladder|gravestone|ice|water|glass|slime|honey_block|leaves|fire|portal|kelp|grass_plant|vein|clump)$)')
CLEAR = re.compile(r'^(ice|frosted_ice|(flowing_)?water|slime|honey_block|portal|(\w+_)?(stained|tinted)_glass)$')  # one sees through these
WATER = '#44aff5'  # most biomes
LEAVES = {'spruce_leaves': '#619961', 'birch_leaves': '#80a755', **dict.fromkeys(('oak_leaves', 'jungle_leaves', 'acacia_leaves', 'dark_oak_leaves'), '#77ab2f')}
GRASS = '#91bd59'  # plains
AIR = 'air', {}


@cache
def block_tables():
    blocks, terrain = {}, {}
    for find_in in (fetch, lambda rel: OURS / rel):
        blocks.update(load(find_in('blocks.json')))
        terrain.update(load(find_in('textures/terrain_texture.json'))['texture_data'])
    return blocks, terrain


def terrain_texture(key, pick=0):
    """Path of a terrain texture; pick chooses from a list."""
    paths = block_tables()[1][key]['textures']
    path = paths[min(pick, len(paths) - 1)] if isinstance(paths, list) else paths
    return path['path'] if isinstance(path, dict) else path


def block_looks(short):
    """What blocks.json says about a vanilla block, which it lists by an older name now and then."""
    return block_tables()[0].get({'grass_block': 'grass', 'sea_lantern': 'seaLantern'}.get(short, short), {})


def side_texture(short, side, states):
    """Texture of one side of a vanilla block that stands the way its states say."""
    looks = block_looks(short)
    keys = looks.get('textures', short)
    if states.get('carried') and isinstance(looks.get('carried_textures'), str):  # leaves in their colour
        keys = looks['carried_textures']
    if short.endswith('door') and not short.endswith('trapdoor'):
        return terrain_texture('door_upper' if states.get('upper_block_bit') else 'door_lower', 6)
    if isinstance(keys, str):
        return terrain_texture(keys, states.get('pick', int(bool(states.get('lit'))))) + ('' if states.get('carried') else LEAVES.get(short, ''))
    if short == 'barrel':
        front = FACING[states.get('facing_direction', 1)]
        side = {front: 'north', BACK[front]: 'south'}.get(side, 'east')
    elif 'pillar_axis' in states:
        side = 'up' if STEP[side]['xyz'.index(states['pillar_axis'])] else 'side'
    elif short == 'pumpkin' and side in AROUND:  # the table still gives it the face of a carved one
        side = 'north'
    elif side in AROUND:
        ahead = ['north'] if short == 'observer' else [s for s in AROUND if re.search('front(?!_vertical)|face', keys.get(s, ''))]
        if len(ahead) == 1:  # the table is for a block that has its front there
            side = AROUND[(AROUND.index(side) - AROUND.index(states.get('minecraft:cardinal_direction', 'north')) + AROUND.index(ahead[0])) % 4]
        if short in ('dispenser', 'dropper') and side == 'east':  # here the table has the front of one that looks up
            side = 'west'
    path = terrain_texture(keys.get(side) or keys['side'])
    return path + (GRASS if short == 'grass_block' and side != 'down' else WATER if short.endswith('water') else '')


@cache
def block_pixels(path):
    """A block texture, tinted where its alpha says so when the path ends in a colour, as RGBA. Alpha is 0 or 1, but one sees through ice and the like."""
    path, _, tint = path.partition('#')
    tex = texture(path).copy()
    if tint:
        tex[..., :3] *= np.where(tex[..., 3:] > 0, [int(tint[i:i + 2], 16) / 255 for i in (0, 2, 4)], 1)
        if 'leaves' not in path:  # theirs has holes, elsewhere it only says where the colour goes
            tex[..., 3] = 0.65 if path.endswith(('water_still_grey', 'water_flow_grey')) else 1
    if 0.3 < tex[..., 3].min() < 1:
        return tex
    tex[..., 3] = tex[..., 3] >= 0.5
    return tex


def cuboid(lo, hi, rects=()):
    """{side: face} of a box. A side shows the part of the texture where it lies, or its rectangle (u, v, wide, high)."""
    (x0, y0, z0), (x1, y1, z1) = lo, hi
    w, h, d = x1 - x0, y1 - y0, z1 - z0
    out = {
        'north': (x1, y1, z0, -w, 0, 0, 0, -h, 0, 0, 0, -1, 16 - x1, 16 - y1, w, h), 'south': (x0, y1, z1, w, 0, 0, 0, -h, 0, 0, 0, 1, x0, 16 - y1, w, h),
        'west': (x0, y1, z0, 0, 0, d, 0, -h, 0, -1, 0, 0, z0, 16 - y1, d, h), 'east': (x1, y1, z1, 0, 0, -d, 0, -h, 0, 1, 0, 0, 16 - z1, 16 - y1, d, h),
        'up': (x0, y1, z0, w, 0, 0, 0, 0, d, 0, 1, 0, x0, z0, w, d), 'down': (x0, y0, z1, w, 0, 0, 0, 0, -d, 0, -1, 0, x0, 16 - z1, w, d),
    }
    for side, rect in dict(rects).items():
        out[side] = out[side][:12] + tuple(rect)
    return {side: f for side, f in out.items() if f[14] * f[15] and any(f[3:6]) and any(f[6:9])}


def around(rect, up=None, down=None):
    """The same rectangle for the four sides, and others for the ends."""
    return {**dict.fromkeys(('north', 'south', 'west', 'east'), rect), **({'up': up} if up else {}), **({'down': down or up} if down or up else {})}


def shape(short, states, near):
    """The boxes of a vanilla block, each {side: face}. near(side) is the neighbour's short name and states."""
    def links(*kin):
        return [s for s in ('north', 'south', 'west', 'east') if near(s)[0].endswith(kin) or SOLID.match(near(s)[0])]

    def arm(side, thin, low, high):  # from the middle of the block to one side
        lo, hi = [8 - thin, low, 8 - thin], [8 + thin, high, 8 + thin]
        x = 'xyz'.index('x' if side in ('west', 'east') else 'z')
        lo[x], hi[x] = (0, 8 - thin) if side in ('north', 'west') else (8 + thin, 16)
        return cuboid(lo, hi)

    if short.endswith('slab'):
        y = 8 if states.get('minecraft:vertical_half') == 'top' else 0
        return [cuboid((0, y, 0), (16, y + 8, 16))]
    if short.endswith('stairs'):
        return stairs(states, near)
    if short.endswith('water'):
        return [cuboid((0, 0, 0), (16, 16 if near('up')[0] == short else 14, 16))]
    if short.endswith(('trapdoor', 'carpet', 'snow_layer', 'pressure_plate')):
        edge, high = int(short.endswith('plate')), 3 if short.endswith('door') else 2 if short.endswith('layer') else 1
        return [cuboid((edge, 0, edge), (16 - edge, high, 16 - edge))]
    if short.endswith('wall'):
        sides, above = links('wall', 'bars'), near('up')[0]
        high = 16 if SOLID.match(above) or above.endswith('wall') else 14
        straight = set(sides) in ({'north', 'south'}, {'west', 'east'})
        post = [] if straight and high == 14 and above == 'air' else [cuboid((4, 0, 4), (12, 16, 12))]
        middle = [cuboid((5, 0, 4), (11, high, 12)) if 'north' in sides else cuboid((4, 0, 5), (12, high, 11))] if not post else []
        return post + middle + [{k: f for k, f in arm(s, 3, 0, high).items()} for s in sides]
    if short.endswith('fence'):
        rails = [arm(s, 1, y, y + 3) for s in links('fence') for y in (6, 12)]
        return [cuboid((6, 0, 6), (10, 16, 10))] + rails
    if short.endswith('bars'):
        return [arm(s, 1, 0, 16) for s in links('bars', 'wall') or ('north', 'south', 'west', 'east')] + [cuboid((7, 0, 7), (9, 16, 9))]
    if short.endswith('lantern') and short != 'sea_lantern':
        ring = [cuboid((6.5, 9, 8), (9.5, 11, 8), around((11, 1, 3, 2))), cuboid((8, 9, 6.5), (8, 11, 9.5), around((11, 10, 3, 2)))]
        return [cuboid((5, 0, 5), (11, 7, 11), around((0, 2, 6, 7), (0, 9, 6, 6))), cuboid((6, 7, 6), (10, 9, 10), around((1, 0, 4, 2), (1, 10, 4, 4)))] + ring
    if short.endswith('candle'):
        spots = (((7, 7, 6),), ((5, 7, 6), (9, 6, 5)), ((7, 9, 3), (5, 7, 5), (8, 6, 6)),
                 ((6, 8, 3), (9, 8, 5), (5, 5, 5), (8, 5, 6)))[states.get('candles', 0)]
        wax = [cuboid((x, 0, z), (x + 2, h, z + 2), around((0, 8, 2, h), (0, 6, 2, 2))) for x, z, h in spots]
        return wax + [cuboid((x + .5, h, z + 1), (x + 1.5, h + 1, z + 1), around((0, 5, 1, 1))) for x, z, h in spots]
    if short.endswith('lightning_rod'):
        return [cuboid((6, 12, 6), (10, 16, 10), around((0, 0, 4, 4), (0, 0, 4, 4))), cuboid((7, 0, 7), (9, 12, 9), around((0, 4, 2, 12), (0, 4, 2, 2)))]
    if short == 'web':
        flat = np.array([list(cuboid((0, 0, 8), (16, 16, 8)).values())], float)[0]
        return [dict(zip(('north', 'south'), turned(flat, matrix((0, a, 0), (8, 8, 8))))) for a in (45, -45)]
    if short == 'ladder':  # hangs on the block behind it
        side = FACING[states.get('facing_direction', 2)]
        return [wall_box(BACK[side], 0, 16, 0, 16, 1, 1)]
    if short.endswith('button'):
        side = FACING[states.get('facing_direction', 2)]
        return [wall_box(BACK[side], 5, 11, 6, 10, 0, 2)] if side not in ('up', 'down') else [cuboid((5, 0, 6), (11, 2, 10))]
    if short.endswith('door'):  # a closed door stands on the side a quarter turn from its direction
        side = {'west': 'north', 'east': 'south', 'south': 'west', 'north': 'east'}[states.get('minecraft:cardinal_direction', 'west')]
        return [wall_box(side, 0, 16, 0, 16, 0, 3)]
    return [cuboid((0, 0, 0), (16, 16, 16))]


def wall_box(side, left, right, low, high, near, far):
    """A box on the inner face of one side of the block, between two distances from it."""
    lo, hi = [left, low, left], [right, high, right]
    x = 0 if side in ('west', 'east') else 2
    lo[x], hi[x] = (near, far) if side in ('north', 'west') else (16 - far, 16 - near)
    return cuboid(lo, hi)


def stairs(states, near):
    """A slab and the quarters above it (or below, upside down). Neighbours make corners as in the game."""
    top, up = CLIMB[states.get('weirdo_direction', 3)], states.get('upside_down_bit', 0)

    def climbs(side):
        name, other = near(side)
        return CLIMB[other.get('weirdo_direction', 3)] if name.endswith('stairs') and other.get('upside_down_bit', 0) == up else None

    def free(side):
        return climbs(side) != top
    ahead, behind = climbs(top), climbs(BACK[top])
    quarters = {(top, s) for s in STEP if s not in (top, BACK[top], 'up', 'down')}
    if ahead and ahead not in (top, BACK[top]) and free(BACK[ahead]):
        quarters = {(top, ahead)}
    elif behind and behind not in (top, BACK[top]) and free(behind):
        quarters |= {(BACK[top], behind)}
    y = 0 if up else 8
    out = [cuboid((0, 8 - y, 0), (16, 16 - y, 16))]
    for pair in sorted(quarters):
        x, z = 8 * ('east' in pair), 8 * ('south' in pair)
        out.append(cuboid((x, y, z), (x + 8, y + 8, z + 8)))
    return out


@cache
def own_blocks():
    """Our blocks: identifier -> (first value of each state, components, permutations)."""
    out = {}
    for p in sorted((BEHAVIOR / 'blocks').rglob('*.json')):
        d = load(p)['minecraft:block']
        first = {k: v[0] for k, v in d['description'].get('states', {}).items() if isinstance(v, list)}
        out[d['description']['identifier']] = first, d['components'], d.get('permutations', [])
    return out


def block_faces(name, states=(), near=lambda side: AIR):
    """[(texture path, faces)] of a block in model axes, its bottom centre at the origin."""
    states = dict(states)
    if name in own_blocks():
        first, parts, options = own_blocks()[name]
        states, parts = {**first, **states}, dict(parts)
        when = Molang({'query.block_state': lambda key: states.get(key, 0.0)})
        for option in options:
            if when(option['condition']):
                parts.update(option['components'])
        path = terrain_texture(parts['minecraft:material_instances']['*']['texture'])
        shape_id = parts['minecraft:geometry']
        shape_id = shape_id if isinstance(shape_id, str) else shape_id['identifier']
        if not shape_id.startswith('geometry.'):
            return [(path, world([f for s, f in cuboid((0, 0, 0), (16, 16, 16)).items() if not SOLID.match(near(s)[0])]))]
        turn = parts.get('minecraft:transformation', {}).get('rotation', (0, 0, 0))
        model = geometry(shape_id)
        rows = [turned(faces(c, b.get('mirror', False), b.get('inflate', 0.0)), matrix(b.get('rotation'), b.get('pivot', (0, 0, 0))))
                for b in model['bones'].values() for c in b.get('cubes', [])]
        tex = texture(path)
        rows = np.concatenate(rows)
        rows[:, 12:16] *= np.tile((16 / model['size'][0], 16 / model['size'][1] * tex.shape[0] / tex.shape[1]), 2)
        return [(path, turned(rows, matrix((0, -turn[1], 0))))]
    short = name.split(':')[1]
    if short == 'chest':
        cubes = [((-7, 9, -7), (14, 5, 14), (0, 0)), ((-7, 0, -7), (14, 10, 14), (0, 19)), ((-1, 7, -8), (2, 4, 1), (0, 0))]
        rows = np.concatenate([faces({'origin': o, 'size': s, 'uv': uv}) for o, s, uv in cubes])
        rows[:, 12:16] /= 4
        return [('textures/entity/chest/normal', turned(rows, matrix((0, TURN[states.get('minecraft:cardinal_direction', 'north')], 0))))]
    if short == 'bed':
        return bed(states, near)
    out = {}
    for part in shape(short, states, near):
        for side, f in part.items():
            edge = {'north': f[2] == 0, 'south': f[2] == 16, 'west': f[0] == 0, 'east': f[0] == 16, 'up': f[1] == 16, 'down': f[1] == 0}[side]
            if edge and (SOLID.match(near(side)[0]) or CLEAR.match(short) and near(side)[0] == short):
                continue
            if (states.get('pillar_axis'), side) in LYING:
                f = lying(f)
            out.setdefault(side_texture(short, side, states), []).append(f)
    return [(path, world(rows)) for path, rows in out.items()]


# a lying log's sides that show the bark sideways
LYING = {('x', 'up'), ('x', 'down'), ('x', 'north'), ('x', 'south'), ('z', 'west'), ('z', 'east')}


def lying(f):
    """A face with its texture turned a quarter."""
    f = np.array(f, float)
    f[0:3], f[3:6], f[6:9] = f[0:3] + f[3:6], f[6:9].copy(), -f[3:6]
    return tuple(f)


def world(rows):
    """Faces from world axes and a corner origin to model axes and a bottom centre origin."""
    rows = np.array(rows, float).reshape(-1, 16)
    rows[:, 0], rows[:, 2] = 8 - rows[:, 0], rows[:, 2] - 8
    rows[:, [3, 6, 9]] *= -1
    return rows


def bed(states, near):
    """The whole bed, drawn from its head half; the texture's colour is not in the block, so it is blue."""
    if not states.get('head_piece_bit', 1):
        return []
    rows = [(8, 9, -8, -16, 0, 0, 0, 0, 32, 0, 1, 0, 6, 6, 16, 32), (8, 3, -8, 0, 6, 0, 0, 0, 32, 1, 0, 0, 0, 6, 6, 32),
            (-8, 9, -8, 0, -6, 0, 0, 0, 32, -1, 0, 0, 22, 6, 6, 32), (8, 3, -8, -16, 0, 0, 0, 6, 0, 0, 0, -1, 6, 0, 16, 6),
            (-8, 3, 24, 16, 0, 0, 0, 6, 0, 0, 0, 1, 22, 0, 16, 6)]
    legs = [faces({'origin': (x, 0, z), 'size': (3, 3, 3), 'uv': {s: {'uv': (0, 41), 'uv_size': (3, 3)} for s in ('north', 'south', 'east', 'west')}})
            for x in (-8, 5) for z in (-8, 21)]
    rows = np.concatenate([np.array(rows, float), *legs])
    rows[:, 12:16] /= 4
    turn = TURN[AROUND[states.get('direction', 2)]]
    return [('textures/entity/bed/blue', turned(rows, matrix((0, turn, 0))))]


def block_layers(placed):
    """Layers of blocks: [(x, y, z, name, states)] at world places."""
    at = {(x, y, z): (name.split(':')[1], states) for x, y, z, name, states in placed}
    rows = {}
    for x, y, z, name, states in placed:
        for path, faces_ in block_faces(name, states, lambda side: at.get((x + STEP[side][0], y + STEP[side][1], z + STEP[side][2]), AIR)):
            if len(faces_):
                rows.setdefault(path, []).append(turned(faces_, slide(-16 * x, 16 * y, 16 * z)))
    out = []
    for path, parts in rows.items():
        tex = block_pixels(path)
        out.append(Layer(parts, tex, (16, 16 * tex.shape[0] / tex.shape[1]), cull=True, over=False, blend='mix' if 0 < tex[..., 3].max() < 1 else None))
    return out


def facing(side, name):
    """The states of a block that has its front on this side."""
    return {'minecraft:cardinal_direction': side, 'facing_direction': 1 if name.endswith('barrel') else FACING.index(side),
            'weirdo_direction': CLIMB.index(BACK[side]), 'direction': AROUND.index(BACK[side])}


def block(name, states=(), box=(300, 300)):
    """A block as the Minecraft Wiki shows it: from the south-east, its front to the south and so on the left.
    states are the game's, such as {'resurge:keeper': 'own'}."""
    name = full(name)
    return draw(block_layers([(0, 0, 0, name, {**facing('south', name), **dict(states)})]), box, yaw=-135, light=block_light)


def block_icon(name, data, size):
    """A block as the inventory shows it: from the north-east, its front to the north and so on the right."""
    states = {**facing('north', name), 'pick': data, 'carried': 1}  # which one of several textures; leaves in their colour
    return draw(block_layers([(0, 0, 0, name, states)]), (size, size), yaw=-45, light=icon_light)


# ---- structures ----
def nbt(data):
    """The root of an uncompressed little-endian NBT file."""
    data = io.BytesIO(data)
    kinds = {1: 'b', 2: 'h', 3: 'i', 4: 'q', 5: 'f', 6: 'd'}

    def number(kind):
        return struct.unpack('<' + kind, data.read(struct.calcsize('<' + kind)))[0]

    def text():
        return data.read(number('H')).decode()

    def value(tag):
        if tag in kinds:
            return number(kinds[tag])
        if tag == 8:
            return text()
        if tag == 9:
            kind = number('b')
            return [value(kind) for _ in range(number('i'))]
        if tag == 10:
            out = {}
            while tag := number('b'):
                key = text()
                out[key] = value(tag)
            return out
        return [number({7: 'b', 11: 'i', 12: 'q'}[tag]) for _ in range(number('i'))]
    tag, _ = number('b'), text()
    return value(tag)


def structure_blocks(path):
    """[(x, y, z, name, states)] of a .mcstructure file, without air."""
    root = nbt(Path(path).read_bytes())
    _, sy, sz = root['size']
    palette = [(b['name'], b['states']) for b in root['structure']['palette']['default']['block_palette']]
    cells = root['structure']['block_indices'][0]
    return [(i // (sy * sz), i // sz % sy, i % sz, *palette[k]) for i, k in enumerate(cells) if k >= 0 and palette[k][0] != 'minecraft:air']


def structure_file(name):
    return next((BEHAVIOR / 'structures').rglob(name + '.mcstructure'))


def structure(name, yaw=-45, box=(900, 900)):
    """A .mcstructure of the behavior pack as an isometric picture; yaw -45 looks from the north-east, 45 from the north-west."""
    return draw(block_layers(structure_blocks(structure_file(name))), box, yaw=yaw, light=block_light)


def floors(name):
    """Every floor of a structure from above, lowest first, 16 pixels a block. All have the same size, so that they fit over
    each other. South is at the top, because the entrances face north."""
    blocks = structure_blocks(structure_file(name))
    (x0, y0, z0), (x1, y1, z1) = (f(np.array([b[:3] for b in blocks]), 0) for f in (np.min, np.max))
    ground = world([cuboid((16 * x0, 0, 16 * z0), (16 * x1 + 16, 0, 16 * z1 + 16))['up']])
    frame = Layer([ground], np.zeros((1, 1, 4), np.float32), cull=True)  # clear, only there for its size
    out = []
    for y in range(y0, y1 + 1):
        here = block_layers([(x, 0, z, *what) for x, at, z, *what in blocks if at == y])
        im = finish(paint([*here, frame], camera(0, 90), lambda n: np.ones(len(n)), k=1)[0], 1)
        out.append(im.crop((3, 3, im.width - 3, im.height - 3)))
    return out


# ---- files of pictures ----
def save(im, path):
    """Write a picture as a small PNG file. Its palette is exact when 256 colours are enough, else the 256 that fit best."""
    px = np.asarray(im.convert('RGBA'))
    keys, at, count = np.unique(px.reshape(-1).view('<u4'), return_inverse=True, return_counts=True)
    colors = keys.view(np.uint8).reshape(-1, 4)
    if len(keys) > 256:
        group = groups(colors.astype(float), count, 256)
        weight = np.bincount(group, count)
        alpha = np.bincount(group, count * colors[:, 3])
        rgb = [np.bincount(group, count * colors[:, 3] * colors[:, i]) / np.maximum(alpha, 1) for i in range(3)]
        colors, at = (np.column_stack([*rgb, alpha / weight]) + 0.5).astype(np.uint8), group[at.reshape(-1)]
    out = Image.fromarray(at.reshape(px.shape[:2]).astype(np.uint8))
    out.putpalette(colors[:, :3].tobytes())
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    out.save(path, optimize=True, transparency=colors[:, 3].tobytes())


def groups(colors, count, most):
    """Put similar colours together: which group each one belongs to. Splits the group with the largest error, again and again.

    What is fully opaque or fully clear stays so.
    """
    seen = colors * np.column_stack([colors[:, 3:] / 255] * 3 + [np.ones(len(colors))])
    out, heap = np.zeros(len(colors), int), []

    def add(ids, number):
        out[ids] = number
        x, w = seen[ids], count[ids, None]
        mean = (x * w).sum(0) / w.sum()
        error = ((x - mean) ** 2 * w).sum(0)
        heapq.heappush(heap, (-error.sum(), number, int(error.argmax()), ids))
    for part in (colors[:, 3] == 255, (colors[:, 3] > 0) & (colors[:, 3] < 255), colors[:, 3] == 0):
        if part.any():
            add(np.nonzero(part)[0], len(heap))
    while len(heap) < most:
        _, number, axis_, ids = heapq.heappop(heap)
        ids = ids[np.argsort(seen[ids, axis_], kind='stable')]
        x, w = seen[ids, axis_], count[ids]
        left, sums = np.cumsum(w)[:-1], np.cumsum(x * w)
        cut = (sums[:-1] ** 2 / left + (sums[-1] - sums[:-1]) ** 2 / (left[-1] + w[-1] - left)).argmax() + 1
        add(ids[:cut], number)
        add(ids[cut:], len(heap))
    return out


def pictures(mobs=None, items=()):
    """Everything the wiki shows: file name -> (function, arguments). mobs are the ones in wiki/index.json unless given,
    items are more item ids, vanilla ones for example."""
    if mobs is None:
        mobs = [name for group in json.loads((ROOT / 'wiki/index.json').read_text(encoding='utf-8'))['mobs'].values() for name in group]
    out = {}
    for name in mobs:
        out[f'mob/{name}'] = mob, name
        out.update({f'mob/{name}_{variant}': (mob, name, variant) for variant in VARIANTS.get(full(name), ())})
    out['mob/zombie_leather_armor'] = mob, 'armor_stand', 'zombie_leather'
    out.update({f'face/{name}': (portrait, name) for name in mobs})
    out.update({'block/' + ident.split(':')[1]: (block, ident) for ident in own_blocks()})
    out['block/watch_lamp_lit'] = block, 'watch_lamp', {'resurge:keeper': 'own'}
    out.update({'item/' + re.sub('^(resurge|minecraft):', '', name).replace(':', '_'): (item, name) for name in [*own_items(), *items]})
    out.update({'structure/' + path.stem: (structure, path.stem) for path in sorted((BEHAVIOR / 'structures').rglob('*.mcstructure'))})
    return out


def make(job):
    """Draw and save one picture. Returns what it needed, because this may run in a process of its own."""
    path, (function, *arguments) = job
    save(function(*arguments), path)
    return USED, FETCHED


def everything(folder, mobs=None, items=(), jobs=None):
    """All pictures() as files in a folder, drawn by several processes. Returns their paths."""
    index()  # built here once, not in every process
    prefetch_remembered()
    todo = {Path(folder) / f'{name}.png': how for name, how in pictures(mobs, items).items()}
    with ProcessPoolExecutor(jobs) as pool:
        done = list(pool.map(make, todo.items(), chunksize=4))
    remember({k: v for used, _ in done for k, v in used.items()}, {f for _, fetched in done for f in fetched})
    return list(todo)


def sheet(paths, out, columns=10, cell=236):
    """All pictures on one page, each with its name."""
    font, rows = ImageFont.load_default(14), math.ceil(len(paths) / columns)
    page = Image.new('RGB', (columns * cell, rows * (cell + 22)), (238, 238, 238))
    pen = ImageDraw.Draw(page)
    for i, path in enumerate(paths):
        im, x, y = Image.open(path).convert('RGBA'), i % columns * cell, i // columns * (cell + 22)
        k = min((cell - 16) / max(im.size), 1)
        im = im.resize([max(round(n * k), 1) for n in im.size], Image.LANCZOS)
        page.paste(im, (x + (cell - im.width) // 2, y + 8 + (cell - 16 - im.height) // 2), im)
        pen.text((x + cell // 2, y + cell + 10), f'{path.parent.name}/{path.stem}', (40, 40, 40), font, 'mm')
    page.save(out, optimize=True)


def main(kind, name, *rest):
    if kind == 'all':
        done = everything(name)
        sheet(done, Path(name) / 'contact_sheet.png')
        return print(len(done), 'pictures in', name)
    options = {k: json.loads(v) if re.fullmatch(r'-?[\d.]+', v) else v for k, _, v in (r.partition('=') for r in rest[1:])}
    draw_it = {'mob': mob, 'face': portrait, 'block': block, 'item': item, 'structure': structure}[kind]
    save(draw_it(name, options) if kind == 'block' else draw_it(name, **options), rest[0])


if __name__ == '__main__':
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
