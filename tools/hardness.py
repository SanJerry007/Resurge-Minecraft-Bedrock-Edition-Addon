"""Generate resurge_behavior/scripts/core/hardness.js from a dump of the game itself.

    python tools/hardness.py r26_u7

Scripts cannot read block hardness, so the add-on carries a table. The branch names of
EndstoneMC/bedrock-data follow the game: r26_u7 is 1.26.7x.
"""
import io
import json
import re
import sys
import tarfile
import urllib.request
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / 'resurge_behavior' / 'scripts' / 'core' / 'hardness.js'
URL = 'https://codeload.github.com/EndstoneMC/bedrock-data/tar.gz/refs/heads/'
# Full cubes that make sense as a zombie's building material. Falling blocks are left out.
MATERIAL = re.compile(r'(dirt|stone|deepslate|netherrack|planks|log|wood|stem|hyphae|terracotta|concrete|bricks?|'
                      r'brick_block|granite|diorite|andesite|tuff|clay|mud|snow|basalt|calcite|soul_soil|podzol|'
                      r'grass_block|mycelium)$')
ADMIN = {'allow', 'deny', 'border_block'}  # world-builder blocks with a token hardness
NOT_MATERIAL = re.compile(r'redstone|glowstone|lodestone|grindstone|infested')


def main(branch):
    data = urllib.request.urlopen(URL + branch, timeout=90).read()
    groups, materials, version = {}, [], None
    with tarfile.open(fileobj=io.BytesIO(data)) as tar:
        for m in tar:
            if m.name.endswith('/manifest.json'):
                version = json.load(tar.extractfile(m))['game']['version']
            if '/blocks/' not in m.name or not m.name.endswith('.json'):
                continue
            block = json.load(tar.extractfile(m))['block']
            name = block['identifier'].removeprefix('minecraft:')
            hardness = -1 if name in ADMIN else round(block['destroy_speed'], 2)
            groups.setdefault(hardness, []).append(name)
            cube = block.get('collision_shapes') == [[0, 0, 0, 1, 1, 1]]
            if cube and block['destroy_speed'] >= 0 and MATERIAL.search(name) and not NOT_MATERIAL.search(name):
                materials.append(name)
    lines = [f'  "{h:g}": "{" ".join(sorted(groups[h]))}",' for h in sorted(groups)]
    OUT.write_text(
        f'// 由 tools/hardness.py 从游戏 {version} 生成，不要手改。\n'
        '// Bedrock Data by EndstoneMC, generated from Minecraft Bedrock Dedicated Server with\n'
        '// bedrock-dumper, licensed CC BY 4.0. Not an official Minecraft product.\n\n'
        '// 硬度: 方块。-1 为不可破坏\nexport const HARDNESS = {\n' + '\n'.join(lines) + '\n};\n\n'
        '// 可以装进背包当建材的完整方块\nexport const MATERIALS = "' + ' '.join(sorted(materials)) + '";\n',
        encoding='utf-8', newline='\n')
    print(f'{version}: {sum(map(len, groups.values()))} blocks, {len(groups)} hardness values, {len(materials)} materials')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
