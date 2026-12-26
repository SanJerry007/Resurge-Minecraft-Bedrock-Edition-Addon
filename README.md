# Resurge for Minecraft Bedrock Edition

English | [简体中文](README_CN.md)

Resurge is a Minecraft Bedrock survival add-on that ties the danger of each night to the moon. Every moon phase has its own attackers, zombies lay siege to your base as a squad, and many mobs take a lethal hit and get up again in a form of their own.

All in-game text is in Chinese. So is the **[Resurge Wiki](https://sanjerry007.github.io/Resurge-Minecraft-Bedrock-Edition-Addon/)**, which covers every mob, item, ruin and rule with values taken from the pack.

## What Changes in Survival

- **Eight Kinds of Night.** Each moon has its own color, so one look at the sky tells you who is coming. Dusk shows an omen. Three waves follow, and a horn sounds from the side each wave comes from. A full moon brings a zombie horde, a waxing gibbous brings phantoms and creepers, and a new moon brings nobody. Holding out until dawn pays in moon debris.
- **Zombie Squads.** Zombies chasing the same target plan one route together. They dig at a speed set by block hardness, build bridges and stairs from blocks in their own bags, and break in from several sides at once.
- **Hide-Outs Under Attack.** Creepers breach stone walls, endermen carry bricks away, spiders web players who run, drowned capsize boats, and silverfish crawl out of the stone around deep shelters. Obsidian walls still hold.
- **Second Lives.** A lethal hit may push a mob into a second life. Each species has its own, and each one can be countered. Beating it can leave a soul, and souls make charms that save you once.
- **Ruins and the Moonitar.** Graveyards, watchtowers and moon altars appear in the wild. Repair an altar and offer a ritual stone at night to fight the Moonitar. Its scepter moves the moon one phase ahead.
- **The Almanac.** Every player starts with a book that shows who comes tonight and explains every mob, item and rule.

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
| `/resurge:wave` | Starts a wave right away. It works after dark. |
| `/resurge:wave true` | Starts a wave led by tonight's captains. |

## Compare Bedrock Survival Add-Ons

| Add-On | What Changes in Survival |
| --- | --- |
| [Resurge](resurge_behavior/scripts/config.js) | The moon phase decides who attacks at night, how many come, and how well zombies work together. |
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
| Anger of Moonitars (Playable on This Branch) | Overworld nights, squad AI, second lives, charms, ruins and the Moonitar. |
| Fire Walk with Me (Planned) | The moon's influence on the Nether. |
| End of Days (Planned) | End creatures, ruins and treasure. |
| Moonless Doom (Planned) | Changes in the Deep Dark. |

[PHILOSOPHY.md](PHILOSOPHY.md) explains the design in Chinese. The [behavior pack](resurge_behavior/) contains entity rules and scripts, and the [resource pack](resurge_resource/) contains models and textures.

## Maintain the Docs

The Chinese wiki and the pages of the in-game almanac are generated from the pack, so a changed value never has to be copied into a document.

1. Edit the pack JSON or [scripts/config.js](resurge_behavior/scripts/config.js).
2. Run `pip install markdown-it-py numpy pillow` once, then `python tools/wiki.py`, and open `site/index.html`. The build stops when a page refers to a value that no longer exists.
3. Skill descriptions are in [wiki/](wiki/). Write numbers there as `{{placeholders}}`.
4. After a push, GitHub Actions rebuilds and deploys the [online wiki](https://sanjerry007.github.io/Resurge-Minecraft-Bedrock-Edition-Addon/).

To follow a new Minecraft version, run `python tools/vanilla.py diff` to list what Mojang changed since the version in [vanilla.json](vanilla.json), then `python tools/vanilla.py update <tag>` to merge it.

Block hardness comes from [EndstoneMC Bedrock Data](https://github.com/EndstoneMC/bedrock-data) (CC BY 4.0).

Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.
