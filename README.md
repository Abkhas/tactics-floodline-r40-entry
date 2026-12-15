# FLOODLINE: water is conserved — drop the floodline here and it rises there, so end turn and Mara 17 takes Brute 12 + flood 9 and drowns, move her 3 tiles to the dry rock and the Brute retargets Tovin 14 -> 2, or open the west sluice so Mara lives dry at 5 while the water rises east, flooding Tovin 14 -> 5 and saving the Eel Hound at 18; 46 battles, 20 classes, 97 skills, 74 sluice combos, 14 bosses, 41 relics, 29 foes, 23 terrains

[![make.fun bounty](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)
[![rank](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/Abkhas/tactics-floodline-r40-entry/rank.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)
[![reward](https://make.fun/badge/best-turn-based-tactics-game-20261214-1600/Abkhas/tactics-floodline-r40-entry/reward.svg)](https://make.fun/competitions/best-turn-based-tactics-game-20261214-1600)

One law: **water is conserved**. Each half of the 9x7 grid has a
floodline; every unit at or below its half's line when the flood
ticks in the turn order takes exactly 9. Opening a sluice drops
that half's line one row and raises the other half's line one row,
because the water has to go somewhere. No miss roll, no dice: the
forecast is the arithmetic, printed on the intent arrows and the
floodline itself.

On the cover (battle 17/46, round 4, Mara to move, blue move
overlay and red spear range on the grid): Mara at 17 stands in the
west flood beside the Drowned Brute, whose printed intent is 12.
Three priced answers, computed live in `game/src/sim.js`:

- **1 END TURN** — Brute 12 + flood 9 kills Mara 17. Blind ending
  is this option, negative-EV by design. The Eel Hound floods
  18 -> 9, which is no comfort.
- **2 MOVE MARA TO THE ROCK** — she keeps 17 on dry stone, but her
  spear no longer reaches the Brute and it retargets Tovin
  14 -> 2.
- **3 OPEN THE WEST SLUICE** — the west line drops, Mara is dry
  and lives at 5; the water rises east, Tovin floods 14 -> 5, the
  Eel Hound is saved dry at 18, and the Heron Archer's intent
  lands on Ilya 20 -> 13.

46 battles, 20 classes, 97 skills, 74 sluice combos, 14 bosses,
41 relics, 29 foes, 23 terrains — every count is the length of an
array in `game/src/data.js`. Static files, keyboard and mouse, no
network request. Keys: 1/2/3 priced option, E end turn, U undo,
C codex, M campaign ledger, Esc battle; click a blue tile to move.

MIT licensed. SPDX-License-Identifier: MIT
