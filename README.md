# Resurge for Minecraft Bedrock Edition

English | [简体中文](README_CN.md)

Resurge is a Minecraft Bedrock survival add-on in which the dead get up again. Zombies come as a squad that digs through walls and builds bridges, and they get smarter as the moon grows fuller. On some days something is wrong with the moon, and nobody can say why.

All in-game text is in Chinese. So is the **[Resurge Wiki](https://sanjerry007.github.io/Resurge-Minecraft-Bedrock-Edition-Addon/)**, which covers every mob, item, structure and rule with values taken from the pack.

## What Changes in Survival

- **Second Lives.** A mob that takes a lethal hit may get up again, and each species has one way of doing it. Creepers light their own fuse, spiders burst into a brood, and frostbites seal themselves in ice. Each one can be countered.
- **Zombie Squads.** Zombies chasing the same target plan one route together. They dig at a speed set by block hardness, build bridges and stairs from blocks in their own bags, and break in from several sides at once. Obsidian walls hold.
- **Traces.** Mobs leave something where they walk. Grass turns to sand behind a husk and grows tall behind a creeper. Torches go out near an enderman and light themselves again later. Learn the traces and you know who is around.
- **The Moon.** Any night can go wrong, and a fuller moon makes it more likely. A blood moon is a siege. On the day of an eclipse, time runs too fast. And on some nights somebody is standing outside.
- **Encounters.** The village bell rings by itself. There are more cobwebs in the trees than before. The torches go out, the farthest one first. After the first sign you have about half a minute.
- **The Moon Detector.** Its dial shows tonight's phase next to a number. On a day that is wrong, it knows first.
- **The Vigil.** Graveyards, watchtowers and moon altars appear in the wild. Each of the three wrong days leaves something behind, and together they make a ritual stone. Take it to an altar and stay the night.

Damage, odds, squad sizes and all other script values are in [config.js](resurge_behavior/scripts/config.js).

## Install

Version 0.4.0 needs Bedrock 1.26.70 or later and no experiments. It has no release yet, so build the file from this branch:

1. Download the [branch as a ZIP file](https://github.com/SanJerry007/Resurge-Minecraft-Bedrock-Edition-Addon/archive/refs/heads/feat/bedrock-1.26.zip) and unpack it.
2. Put the folders `resurge_behavior` and `resurge_resource` into a new ZIP file, rename it to `resurge.mcaddon`, and open it with Minecraft.
3. In your world's settings, activate Resurge under both **Behavior Packs** and **Resource Packs**.

The latest release, [v0.3.2](https://github.com/SanJerry007/Resurge-Minecraft-Bedrock-Edition-Addon/releases/tag/beta), was made for Bedrock 1.20.0 and does not load fully on current versions.

## Preview a Night

These commands need operator rights, or cheats in a single-player world. Phase names are in Chinese.

| Command | Effect |
| --- | --- |
| `/resurge:night 满月` | Skips to the dusk of the next full moon. The game suggests the other seven phases. |
| `/resurge:moon 血月` | Makes tonight a blood moon. The game suggests the other events and a calm night. |
| `/resurge:encounter 尸潮` | Starts one of the six encounters after half a minute of signs. |
| `/resurge:raid true` | Starts an attack like those of a blood moon, led by its captains. It works after dark. |

The wiki has a [quick tour by commands](https://sanjerry007.github.io/Resurge-Minecraft-Bedrock-Edition-Addon/tutorial_tour.html) (in Chinese) that shows the main content in about 30 minutes.

## Compare Bedrock Survival Add-Ons

| Add-On | What Changes in Survival |
| --- | --- |
| [Resurge](resurge_behavior/scripts/config.js) | Dead mobs get up again in their own ways. The moon phase decides how many come and how well zombies work together. |
| [Mutant Creatures Bedrock](https://www.curseforge.com/minecraft-bedrock/addons/mutant-creatures-addon) | Players can brew Chemical X and use it on mobs for a chance to turn them into mutants. |
| [Sols Apocalypse](https://www.curseforge.com/minecraft-bedrock/addons/sols-apocalypse) | The outbreak advances as days pass. Players defend against waves of infected and use antidotes to treat infection. |

## Roadmap

> When does the Black Moon howl?
>
> Not during the full moon time.
>
> Not during the end of days.
>
> Not when walking alongside the flames.
>
> **Only during the moonless night**.

| Chapter | Gameplay |
| --- | --- |
| Anger of Moonitars (Playable on This Branch) | Zombie squads, second lives, moon events, encounters, structures and the vigil in the Overworld. |
| Fire Walk with Me (Planned) | The moon's influence on the Nether. |
| End of Days (Planned) | End creatures, ruins and treasure. |
| Moonless Doom (Planned) | Changes in the Deep Dark. |

[PHILOSOPHY.md](PHILOSOPHY.md) explains the design in Chinese. The [behavior pack](resurge_behavior/) contains entity rules and scripts, and the [resource pack](resurge_resource/) contains models and textures.

## Maintain the Docs

The numbers, tables and pictures in the Chinese wiki are read from the pack, so a changed value never has to be copied into a document. The in-game almanac holds no numbers: its few sentences per creature come from the headers of the wiki pages.

1. Edit the pack JSON or [scripts/config.js](resurge_behavior/scripts/config.js).
2. Run `pip install markdown-it-py numpy pillow` once, then `python tools/wiki.py`, and open `site/index.html`. The build stops when a page refers to a value that no longer exists.
3. The articles are in [wiki/pages/](wiki/pages/). Write numbers there as `{{placeholders}}`. The [editing guide](wiki/pages/main/editing.md) lists them all, in Chinese.
4. After a push, GitHub Actions rebuilds and deploys the [online wiki](https://sanjerry007.github.io/Resurge-Minecraft-Bedrock-Edition-Addon/).

To follow a new Minecraft version, run `python tools/vanilla.py diff` to list what Mojang changed since the version in [vanilla.json](vanilla.json), then `python tools/vanilla.py update <tag>` to merge it.

Block hardness comes from [EndstoneMC Bedrock Data](https://github.com/EndstoneMC/bedrock-data) (CC BY 4.0).

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
