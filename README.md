# Resurge for Minecraft Bedrock Edition

English | [简体中文](README_CN.md)

Resurge is a Minecraft Bedrock survival add-on that ties undead encounters to the moon. A zombie can survive a lethal hit and return in an enraged form.

The beta includes four enraged variants: zombie, husk, drowned, and skeleton. The [zombie behavior file](resurge_behavior/entities/zombie.json) shows how the moon phase changes the chance of a transformation.

From v0.4.0, zombies chasing the same target form a squad. When the way is blocked they plan the quickest route together, then dig, bridge or pillar up with blocks from their own bags. A brighter moon makes larger, better organised squads. All values are in [config.js](resurge_behavior/scripts/config.js).

## Install the Beta

1. Download [resurge-addon-v0.3.2.mcaddon](https://github.com/SanJerry007/Resurge-Minecraft-Bedrock-Edition-Addon/releases/download/beta/resurge-addon-v0.3.2.mcaddon) and open it with Minecraft Bedrock Edition.
2. In your world's settings, activate Resurge under both **Behavior Packs** and **Resource Packs**.

This beta targets Bedrock 1.20.0 and does not load fully on current versions. The source on this branch is v0.4.0, which requires Bedrock 1.26.70 and has been loaded on Bedrock Dedicated Server 1.26.71. See the [release notes](https://github.com/SanJerry007/Resurge-Minecraft-Bedrock-Edition-Addon/releases/tag/beta) for changes to individual mobs.

## Compare Bedrock Survival Add-Ons

| Add-On | What Changes in Survival |
| --- | --- |
| [Resurge](resurge_behavior/entities/zombie.json) | The moon phase affects whether a lethal blow triggers a zombie's enraged form. |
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

| Chapter | Planned Gameplay |
| --- | --- |
| Anger of Moonitars (in Development) | Enraged Overworld mobs, death effects, equipment and structures. |
| End of Days | End creatures, ruins and treasure. |
| Fire Walk with Me | The moon's influence on the Nether. |
| Moonless Doom | Changes in the Deep Dark. |

The [behavior pack](resurge_behavior/) contains entity rules, and the [resource pack](resurge_resource/) contains models and textures. The older [development notes](documentation/) describe changes from vanilla in Chinese.

## Maintain the Docs

The Chinese wiki is generated from the pack, so a changed value never has to be copied into a document.

1. Edit the pack JSON or [scripts/config.js](resurge_behavior/scripts/config.js).
2. Run `pip install markdown-it-py pillow` once, then `python tools/wiki.py`, and open `site/index.html`. The build stops when a page refers to a value that no longer exists.
3. Skill descriptions are in [wiki/](wiki/). Write numbers there as `{{placeholders}}`.

To follow a new Minecraft version, run `python tools/vanilla.py diff` to list what Mojang changed since the version in [vanilla.json](vanilla.json), then `python tools/vanilla.py update <tag>` to merge it.

Block hardness comes from [EndstoneMC Bedrock Data](https://github.com/EndstoneMC/bedrock-data) (CC BY 4.0).
