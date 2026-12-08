# Orebit

A merge + idle browser game. No build step: `index.html` loads `css/style.css` and plain `<script src>` files in `js/`. Open `index.html` in a browser to play (works on file://, which is why the scripts are not ES modules). The pre-split single-file version is in `backup/index-v2.html`. The roadmap is `PLAN.md` (Phases 0 and 1 are done).

## Core loop
- Ore spawns onto a grid on a timer; the Dig button speeds up the next spawn.
- Drag (or tap-tap) two matching ores to merge them into the next tier. 20 tiers, Stardust (1) to Heart of the Nova (20), themed as asteroid mining. Two relics are radioactive (Uranium Rod, Radium Shard: ids `dyn`, `echo`) and get acid-green flickering art. Relic and ore ids never change; only display names do.
- Every ore on the board earns the currency (Nuggets; display name is `CUR` in data.js, the save field is still `S.gold`) per second: tier t earns 3^t × multipliers. Merges also pay an instant bonus.
- Gold buys shop upgrades (Sharper Picks, Richer Veins, Wider Tunnels, Polishing Wheel, Mine Cart auto-merge, Night Shift offline %, Geologist, Bedrock Drill).

## Meta systems (v2)
- **Combos**: manual merges within ~2s chain ×2, ×3… for bonus gold. Auto-merges don't count.
- **Relic crates**: bought with gold (cost ≈ 90s of income) or crate keys. 24 relics in 4 sets of 6 (Miner's Kit, Gem Cutter, Alchemist, Deep Lore). Rarity odds 60/28/10/2. Duplicates level a relic up to 5; past max they melt into gold. Completing a set gives a set bonus. Relics persist through prestige.
- **Supernova (prestige, replaced Descend)**: reach the target tier (min(19, 10 + 2×depth)) and found min(8, 4 + depth) stars. Stardust is stored as `S.shards`, +1% income each. Your stardust total is `dustTotal()` = 8 × (all-time gold / 1e16)^0.25 × bonuses × (1 + 0.02 × Σ star levels and rings); a Supernova pays the difference from what you have. Resets gold, board, shop upgrades, stars and links; keeps relics, keys, Book, achievements and `S.bestStyle` (each style's best level; levelling up to it again costs 25%). Each depth is a new star system (`BIOMES`: Kepler Belt, Vela Drift, …) that tints the dust.
- **Stars and constellation (`js/stars.js`, Sky view)**: tap an empty slot to found a star (gold) and pick one of five styles; level 0–6 and up to 3 rings each; drag star to star to link (max 4 links per star, unlinking is free). Each ring holds one moon with a chosen perk (`MOONS`: Gilded income, Tide combo, Spark catalysts). Free cosmetics per star: colour (`HUES`, remembered in `S.styleHue`), liquid (LV4+), corona (after the Perfected achievement). Star canvas kinds can carry them: `s:<style>:<level>:<hue>:<liquid 0/1>`. Patterns: Triangulum (+25% income), Serpens (5-chain, +1 order slot), Corona Hub (4 links, events +50%), Gemini (linked pair of one style, both ×2). All bonuses sum into `SB` in `skyCalc()`, which feeds `mult`, `comboWin`, merge/combo pay, geode timer, event length, order rewards/slots and rich spawns.
- **Timed events** every ~2.5–4.5 min: Gold Rush, Crystal Rain, Lucky Strike, Geode Swarm.
- **Geodes**: appear on the board, tap to crack for gold, a high-tier ore, or (8%) a crate key.
- **Daily streak**: 7-day reward track (keys, gold, epic crate on day 7). Missing a day resets.
- **Achievements**: 46, each pays crate keys. `S.ach` is keyed by index, so only ever append to ACH.
- **Catalysts** (board codes -10..-13, `CATS`): Wildcard, Charge, Echo, Magnet. Lime line symbols. Spawn from the ore timer, geodes, seals and orders.
- **Sealed cells** (board code -3, `S.seal[i]`): count down on adjacent merges (core seals: any merge), crack open into gold, a catalyst, a key or an ore. Wider Tunnels cells arrive sealed.
- **Merchant orders** (`S.orders`, up to 2, above the board): drag or tap-tap ores onto them for gold, keys or a catalyst; expire with no penalty.
- Save: localStorage key `motherlode-v3` (the previous save is kept under `motherlode-v3-bak`, refreshed at most every 2 min, and used if the main save is unreadable; `wipeAll()` clears both) (`S.v=3`), autosaves every 5s; offline earnings capped at 8h. With no v3 save, `load()` upgrades a `motherlode-v2` save through `migrate()` and leaves the v2 key untouched. Reset progress removes both keys. New save fields go in `fresh()`; `migrate()` fills them for older saves.

## Art direction
**Liquid Line ores + Mono Star menus** (chosen from `drafts/void-variations.html`, variations C and B).
- Ores are glowing coloured line art on canvas, three stroke passes for the glow. Tier 1 is a triangle (no circles). Tiers 1–12 are polygons with counter-rotating inner rings and spokes (animated from tier 7). Tiers 13–20 are cut-gem diagrams and layered stars with the liquid texture (WebGL shader adapted from collidingScopes/liquid-logo, MIT) running along the lines.
- Relics use the same renderer (polygon by slot, rings by rarity, liquid on legendaries); the geode is a turning geodesic sphere; the crate is a turning cube with a star tetrahedron.
- Menus: pure black, JetBrains Mono, hairline grids, lime `#c6ff3d` as the only accent (it means "you can act"). Corner brackets (`.brk`) on the panel, board and modal card; uppercase tracked tabs with the active one filled lime; prices as `[ 32 ]`, lime when affordable; dashed row dividers.
- No image assets, no blur, no glass. Keep it that way unless deliberately changing style.

## Code map (`js/`, loaded in this order; top-level names are shared globals, so never declare the same name twice)
- `data.js`: `$`, NAMES, COL, SPEC, SIZES, KEY/OLD_KEYS, BIOMES, RAR, SETS, RELICS, EVENTS, DAILY, ACH.
- `art.js`: the `Art` closure (geometry, 3D solids, ore/relic/geode/crate generators, glow renderer, liquid shader, canvas registry). The game's templates emit `<canvas class="oc" data-k="o12 | r:lantern | geo | crate">`; a MutationObserver hydrates them, a ResizeObserver sizes them, and `Art.tick(now)` (called from the main loop) redraws the animated ones on screen. Also the template helpers `oreHTML`, `oreCanvasHTML`, `oreCol`, `relicHTML`, `geoHTML`, `crateHTML`.
- `state.js`: `fresh()`, `S`, save/load/migrate, formulas (mult, inc, spawnInt, comboWin, crateCost, shardGain), shop UPS, `fmt`.
- `board.js`: render (diffs cells), merge, spawn, crack, resize; pointer input (drag and tap-tap, dropping on order cards).
- `systems.js`: catalysts (`catAct`, `charge`, `magnet`, `armEcho`), sealed cells (`sealTick`, `openSeal`), merchant orders (`genOrder`, `deliver`, `ordersTick`), and `pieceHTML` which turns any board code into cell HTML. Board codes: ≥0 ore, -1 empty, -2 geode, -3 sealed, -10..-13 catalyst; use `movable(v)` for anything that can be dragged.
- `tools/sim.js` (dev only, not loaded by the game): a bot that plays the real code fast to check pacing. On the localhost page: load it, `simStart({...})`, then `simStep(minutes)`. It blocks saving, but reload a separate tab for it and run it in short chunks (the browser tool times out at ~45s).
- `stars.js`: stars, links, patterns, `SB` bonuses (`skyCalc`), the sky canvas (`skyFrame`, only drawn while Sky is open), sky panel, `setView`.
- `ui.js`: panels (shop, relics, goals, book), modal queue, daily, Supernova (`novaPrompt`, `descend`), menu, away, achievements, toasts, events.
- `fx.js`: particle canvas (line streaks), floating text, WebAudio sound.
- `crate.js`: the crate-opening ritual. Hold the crate to charge it: three gyroscope rings tumble in projected 3D (far half behind the crate, near half in front), light streaks fall in, a hum rises, then the rings implode and the relic is revealed (`openCrate` in ui.js passes the reveal as a callback). Skip button; one tap with reduced motion. Prototypes: `drafts/crate-opening.html`, `drafts/charge-3d.html`.
- `title.js`: the title screen (random star style at final level, Continue / New game, drifting real constellations behind it; your system's constellation is pinned top-left). New game wipes only after a second tap, then reloads with `sessionStorage.skipTitle`.
- `tutorial.js`: `Tut.welcome()` ("Is this your first time playing?") and `Tut.run()` (7-step walkthrough, each step has a live picture from the game's own art; the third previews the late game). Also opened by the menu's How to play. Add `#play` to the address to skip the title screen.
- `settings.js`: the menu (Log / Settings / Data): sound, volume, motion (Auto/Reduced/Full), effects (Full/Low), How to play, save export/import (text code or file), restore backup, reset. Preferences live in their own key `orebit-prefs` (`PREFS` in data.js) so reset/import never change them; motion and effects apply at load, so changing them reloads the page.
- `main.js`: the loop and start-up.

## Known next steps
- Playtest and tune pacing: time to first descend, crate affordability, shard curve.
- Biome rule twists (each depth changes a rule, not just colours).
- Merchant orders (requests for specific ores) as a short-term goal.
- Cosmetics (board themes, ore skins) as achievement/crate rewards.
- See `PLAN.md`: Phases 0–6 are done; next is Phase 7 balance, plus moons and star cosmetics.

## Conventions
- Keep it playable by just opening index.html. No frameworks unless there's a clear need.
- Test after changes: `.claude/launch.json` serves the folder on port 5317; add `?v=N` to bust the cache. Check the console on a fresh save, a v2 save and a late-game save (full 6×7 board). The page saves on pagehide, so to inject a test save set `S` and call `save()` before reloading.

## Release notes
- Fonts are bundled in `fonts/` (JetBrains Mono, OFL). Icons, favicon and the share image are in `icons/`; regenerate with `python icons/_make.py` (needs Pillow). `manifest.webmanifest` makes it installable.
- `og:image` / `og:url` in `index.html` point at `https://aidanm20.github.io/orebit/`, which only resolves once GitHub Pages is switched on for the repo.
- Bump the `?v=` number on the script/CSS links in `index.html` when files change, so browsers don't serve stale copies.
