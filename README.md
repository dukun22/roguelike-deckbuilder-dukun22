# Ashes of the Ember Court — 64 cards, 22 relics, 20 foes, 15 floors

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/dukun22/roguelike-deckbuilder-dukun22/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/dukun22/roguelike-deckbuilder-dukun22/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete, original roguelike deckbuilder built for the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600). The palace is burning and the Ashen Regent has locked the throne room from inside. You are the last fire-keeper: climb 15 floors with a deck of ember cards, or join the ash.

## What's inside

- **64 cards** — attacks, skills and powers across common/uncommon/rare, with upgrades (+), Exhaust and Ethereal keywords, Shivs, status cards and build-around rares (Dead Branch fuel, Thousand Cuts, Phoenix Heart, Grand Finale…)
- **Turn-based combat** — 3 Energy, draw 5, Block, Strength/Dexterity, Vulnerable/Weak/Poison/Burn/Intangible/Thorns, and a visible **intent bubble** over every enemy (⚔ attack, 🛡 block, ☠ curse, ↑ buff)
- **Branching map of ~50 rooms** over 15 floors: battles, elites, events, shops, rest sites, treasure, and the boss
- **20 enemy types** — 16 courtiers, 3 elites, and the Ashen Regent — each with its own move pattern and procedural canvas portrait
- **22 relics** with real hooks (Pen Nib, Kunai/Shuriken/Fan, Ice Cream, Torii, Dead Branch…), 8 potions in 3 slots
- **Draft rewards** (choose 1 of 3), gold, shops with card removal, rest sites (heal or upgrade), 10 story events with choices
- Deck / draw / discard / exhaust pile viewers, HP/gold/floor HUD, victory and death screens with run stats
- **Seeded runs** (`?seed=`), procedural WebAudio music + SFX (mutable), mouse play plus keyboard (1–9 play card, E end turn, M deck)
- All art and audio procedural in code; zero external assets, plays offline from static files

## Play

Serve `game/` with any static server and open `index.html` in desktop Chrome. Screenshot modes: `?shot=play|map|reward|end&seed=1`. Source is split into named modules under `game/js/` (cards, enemies, combat, map, relics, events, art, audio, rng, main) so the whole design reads at a glance.
