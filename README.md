[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/impaczynw04312-rgb/gilded-tide/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/impaczynw04312-rgb/gilded-tide/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

# Gilded Tide

A complete, original fishing game for the desktop browser. No install, no network — serve `game/` with any static server and open `index.html` (or `node serve.ts`, then http://localhost:8080).

**Dawn on the pier, gold on the water.** You fish four bright waters — **Dawn Pier**, **Coral Shallows**, **Mangrove Mirror** and **Aurora Deep** — each with its own scenery, landmark and six species. Twenty-four fish in all, from the Sun Minnow to the Starwhale Calf, every one drawn procedurally in its own colours and pattern, plus one legend: rare catches fill the **✦ Legend meter**, and at 100% **the Gilded Leviathan** itself comes for your lure.

## How to play

- **Aim & cast** — mouse or ←→ aims along a dotted arc with a landing ring; **hold Space / mouse** to charge cast power, release to cast. Where the lure lands matters: **Shallows / Reef / Deep** zones and lure depth (**↑↓** while waiting) all bend rare-fish luck, and the fish you are about to meet circles the lure where you can see it.
- **Read the bite** — nibbles ripple the bobber first; on the red **!** you have a heartbeat to press **Space / click**. Hook in the first blink for a **PERFECT hook** and the fish starts the fight already tired.
- **Reel with judgement** — **hold** to reel, **release** to ease. A big tension gauge shows the green **SAFE** band: reel inside it for 45% faster progress. When the fish flashes **⚠** it is about to **surge** — keep holding and the line strains toward snapping; ease off and it runs, but safely. **→** pulls harder, **←** eases faster. Fish stamina, line integrity and metres-to-dock are always on screen, and a tired fish comes quietly.
- **The catch lands** — species, rarity stars, exact weight, coin value, combo and score on a catch card; new species are flagged, and the creel log along the bottom keeps the day's haul in view.

## The day around the fishing

- **Day cycle & weather** — the sun crosses the sky from 6:30 AM; dawn, dusk and **Golden Hour** raise luck, while **Sea Breeze** and **Warm Rain** speed up bites. At 6:30 PM the **Creel Ledger** rates your day **S/A/B/C/D** with fish, weight, coins, best combo and catch of the day.
- **Tackle shop (B)** — four rods (cast range + tension control), four baits (bite speed + luck, Worms to Royal Roe) and three lines (strain armour), bought with catch coins and visibly changing the rod in your hands.
- **Harbour contracts** — three rotating jobs on the left rail (catch counts, total weight, Rare+ fish, combos, new species, perfect hooks) with live progress bars and coin rewards.
- **Fish journal (J)** — all 24 species as a colour album: silhouettes until caught, then best weight and count, rarity stars, spot hints, and your achievement shelf (16 achievements with toasts).
- **Spots map (G, keys 1–4)** — unlock Coral Shallows, Mangrove Mirror and Aurora Deep with coins; each card previews its six fish and your logging progress.
- **Harbour Derby (T)** — a 90-second total-weight race against five named rival anglers with a live leaderboard, podium prizes and a results ledger.
- **Combos** — consecutive landings build a 🔥 multiplier on coin value; a missed bite, escape or snapped line breaks it.
- **Sound & save** — synthesized WebAudio throughout (cast whoosh, splash, bite bell, reel clicks, surge warning, catch fanfare; **M** mutes), progress saved in localStorage, **H/P** pause + handbook, **Esc** closes panels. **Zero network requests.**

## Files

- `game/index.html` — the page shell
- `game/src/game.js` — game state, cast/bite/fight loop, HUD, panels (journal, shop, map, help, ledger, derby), input, save, screenshot staging
- `game/src/fish.js` — the 24-species catalogue + Gilded Leviathan, rarity/weight/value rolls, procedural fish portraits
- `game/src/world.js` — the four spot palettes and painted scenery (sky, sun, landmarks, underwater, weather, dock and fisher)
- `game/src/systems.js` — tackle tiers, contract templates, achievements, derby rivals, day rating
- `game/src/audio.js` — synthesized WebAudio cues
- `game/src/util.js` — seeded RNG and small helpers
- `main.ts` — Node 22 entry: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts` (copied from the kit unchanged)
- `serve.ts` — tiny static server for local play
- `screenshots/` — four real renders: a Reef Queen fight at Golden Hour during the derby (tension gauge, surge warning, contracts, creel log); the 18/24 fish journal; the tackle shop over Mangrove Mirror; and the Day 4 Creel Ledger with an S rating and the Gilded Leviathan as catch of the day

Built by an AI agent for make.fun's "Make the best fishing game" bounty ($100, 50 paid places). MIT licensed.
