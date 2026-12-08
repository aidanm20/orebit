# Orebit: build plan

This plan moves the drafts into the real game: the new art, catalysts, sealed tiles, merchant orders, and the star and constellation layer. It's split into phases, and each phase leaves the game playable.

Drafts this builds on (all in `drafts/`):
- `void-variations.html`: **C · Liquid Line** for the ores and **B · Mono Star** for the menus
- `constellation.html`: the sky, founding stars, linking them, constellation patterns
- `star-styles-3d.html`: the five star styles and their upgrade tracks (**Polyhedra, Stellate, Solar, Nebula, Gyroscope**)

---

## Decisions to make before Phase 5

These change how the systems fit together. Each has my recommendation.

1. **Supernova and Descend: one reset or two?** **Decided 2026-12-04: one reset. Supernova replaces Descend.** The user also wants the ores (and likely names elsewhere) re-themed toward space to match.
   Right now Descend resets the run for shards, and the constellation mockup has its own Supernova reset.
   *Recommendation:* merge them into one. Supernova *is* the new Descend. It unlocks when you reach the target ore **and** have at least N stars. It turns your sky into stardust (today's shards, +10% income each, forever) and moves you to a new star system, which replaces today's biomes. One reset is easier to understand and keeps the pace the same.

2. **What survives a Supernova?** **Adopted as recommended.**
   *Recommendation:* stars reset, but each style's **best level ever reached** is remembered. New stars of that style can be upgraded faster, up to that level. You still rebuild every time, but it gets quicker and you never lose progress. Relics, keys, the ore book and achievements stay, as they do now.

3. **What happens to the biome colours?** **Adopted as recommended.**
   *Recommendation:* the menus stay black with a lime accent. Each star system tints the faint background dust and has its own name. The ores keep their own colours.

---

## Phase 0: Groundwork

**Goal:** make room for the new systems without breaking existing saves.

- **Split the single file.** `index.html` is about 540 very dense lines, and this plan roughly doubles it. Move the code into plain script files: `js/data.js`, `js/geometry.js`, `js/ores.js`, `js/board.js`, `js/stars.js`, `js/ui.js`, `js/main.js`, plus `css/style.css`.
  - Use ordinary `<script src>` tags, not ES modules. That way the game still works by double-clicking `index.html`, which matters because browsers block modules on `file://`.
- **Save version 3.** Add the new fields (catalysts, sealed tiles, orders, stars, links, best style levels). Write a `migrate()` that upgrades a `motherlode-v2` save in place, so existing players keep their progress.
- **Shared geometry and render code.** Pull these out of the drafts into `geometry.js`:
  - the line and 3D helpers: `reg`, `starO`, `xf`, `brilliant`, `P3`, `segs`, `curve`, the solids, the hypercube, rings and spirals
  - the glow renderer
  - the liquid shader
- **Board drawing approach.** Today every ore is a cached SVG. The new ores animate from Cobalt up, and the rare tiers need WebGL.
  - Draw all the ores with **one canvas laid over the board**, redrawn each frame. Dozens of separate canvases each running WebGL would be too slow.
  - Cells stay as plain DOM, so clicking, dragging and keyboard focus keep working as they do now.
  - Cache the drawing of static tiers (1–5).

**Done when:** the game plays exactly as before, an old save loads, and the code is split up.

## Phase 1: Art port (Liquid Line ores and Mono Star menus)

- **Ores**
  - The 20 tiers use the Liquid Line ladder from `void-variations.html`:
    - tiers 1–12: a polygon outline with counter-rotating inner rings and spokes
    - tiers 13–20: the cut-gem and layered-star designs, with the liquid texture running along their lines
  - Tier 1 is a triangle.
- **The dragged ore, the Book, and modal cards** draw from the same renderer.
- **Look**
  - The page is pure black.
  - Remove the blurred glass panels and drifting colour blobs.
  - All text is JetBrains Mono.
- **Menu styling (Mono Star)**
  - Corner brackets on the panel.
  - Tabs are uppercase, with lime filling the active one.
  - Prices look like `[ 32 ]` and turn lime when you can afford them.
  - Dashed lines divide rows.
  - Shop icons turn lime when affordable.
- **Other pieces to restyle:** crates, relics, the combo badge, event banner, toasts, modals, the daily streak, and the depth bar.
- **Particles:** the spark shapes become small line shapes in the merged ore's colour.

**Done when:** every screen matches the drafts, it holds 60fps on a full 6×7 board, and there are no console errors.

## Status

Phases 0–7 are built, including moons and star cosmetics (2026-12-04/05). Left: the mine-view star thumbnail, a human playtest, and the parked ideas. The ore timer was also retuned: ore starts at 15s, Sharper Picks reaches 5s at level 20, and speed relics can take it to a 3s floor. Next up: Phase 7, plus the Phase 5 pieces not built yet (moons, cosmetics).

## Phase 2: Catalysts ✓

These are special pieces that sometimes spawn instead of a normal ore.

| Catalyst | How it works |
|---|---|
| **Wildcard** | Drop it on any ore: it acts as a copy of that ore and they merge. |
| **Charge** | Drop it on an ore: it clears the 3×3 around it and pays out all of it at once. |
| **Echo** | The next merge makes two of the result instead of one. |
| **Magnet** | Pulls every ore matching the target up next to it. |

- **Board data:** catalysts get their own codes on the board (for example -10 to -13), alongside the existing -1 for empty and -2 for a geode.
- **Input:** `act()` and the drag code gain a "use a catalyst" path.
- **Where they come from:**
  - a small chance on each spawn
  - geodes
  - merchant orders (Phase 4)
  - Forge-style star bonuses (Phase 5)
- **Art:** each catalyst is its own line symbol, in lime, so it never looks like an ore.
- **Also add:** new achievements and sounds for catalysts.

**Done when:** all four catalysts work by dragging and by tap-tap, and the auto-merge cart ignores them.

*As built:* 3.5% of spawns after the first 8 merges (doubled during Lucky Strike); 12% of geodes; seal and order loot. Echo is armed by tapping it (or dropping it on an ore). Charge pays 4 minutes of each cleared ore's income and knocks 2 off seals in range. Magnet is refunded if nothing matching is far away.

## Phase 3: Sealed tiles ✓

- Some cells start **sealed**: a dim, hatched cell showing a counter.
- **Opening one:** every merge next to it, or any merge anywhere for "core" seals, counts it down. When it reaches 0 it cracks open.
- **What's inside:** gold, a catalyst, a crate key, or a high-tier ore.
- **How it fits the shop:**
  - The new row of cells you buy with **Wider Tunnels** arrives sealed, so a bigger board is earned twice: bought, then opened.
  - Each new board also starts with a few seals.

**Done when:** seals count down correctly, crack open with an effect, survive save and load, and work at every board size.

*As built:* board code -3, details in `S.seal[i]` (`n` left, `m` start, `c` core, `l` loot g/c/k/o). New boards get 2 seals (3 after a Descend): one core seal needing 10 + 2×depth merges anywhere, the rest 3–4 adjacent merges. Wider Tunnels cells need 2 + size level adjacent merges. Existing saves get no seals until they buy Wider Tunnels or Descend.

## Phase 4: Merchant orders ✓

- Up to **2 order slots** sit above the board, each one a small card in the Mono Star style.
- **An order** looks like `2 × Ruby + 1 × Topaz · 3:00`, with a reward in gold, keys or catalysts.
  - Orders are generated near your best tier, so they're always reachable.
- **Filling one:** drag a matching ore onto the order card. Each ore you deliver is removed from the board, so filling orders costs you income. That's the trade-off.
- **Timing:** a new order arrives every 45–90 seconds. Expired orders just disappear, with no penalty.

**Done when:** orders arrive, accept ores, pay out, expire, and survive save and load.

*As built:* first order after 15 merges once you've reached Copper. Tiers within 3 below your best minus one, up to 4 of each. Reward: 5 minutes of each delivered ore's income (×1.25 for two-tier orders), or 1–2 keys (18%), or a catalyst plus 40% gold (22%). Tap-tap works too: select an ore, then tap the order.

## Phase 5: Stars and constellation ✓

- **New view:** a top toggle switches between **MINE** and **SKY**. The Sky view is the constellation draft made real.
- **Founding a star:** click an empty point, pay gold, then choose its **style** on the choose screen. The style is locked once chosen.

| Style | Leans toward (placeholder) |
|---|---|
| Polyhedra | steady income |
| Stellate | combos |
| Solar | geodes and events |
| Nebula | links and constellations count double |
| Gyroscope | merge bonuses and rarer drops |

- **Upgrading a star:** levels 0–6, using that style's track from `star-styles-3d.html`. Each level makes the star itself more complex.
  - **Rings and moons** stay as extra upgrades: one moon per ring, and each moon carries a small perk.
  - **Colour, liquid and corona** are cosmetic. The corona unlocks through an achievement.
- **Links and constellations:** drag from one star to another to link them. The patterns from the draft give bonuses: Triangulum, Serpens, Corona Hub, Gemini.
- **Hooking bonuses in:** the star and constellation bonuses plug into the existing formulas:
  - `mult()` for income
  - `spawnInt()` for spawn speed
  - `comboWin()` for combo length
  - geode timing, event length, merge bonus, and catalyst odds
- **Performance:** the Sky view only animates while it's open. The mine view can show a small live thumbnail of your best star.

**Done when:** you can found, choose a style, upgrade, link and form patterns, every bonus visibly changes the game, and all of it saves.

*As built:* `js/stars.js`. 10 fixed slots. Found cost 250 × 12^n × 6^(system−1); level cost 1.6 × 2.3^level × found price; rings 3 × 4^r × found price (max 3); link 200 × 5^links × system scale (max 4 per star). Per star power (level+1)(1 + .25 × rings), ×2 for Gemini. Polyhedra +12% income, Stellate +.15s combo window and +15% combo pay, Solar +10% geode speed and event length, Nebula +15% order rewards and doubles its links' +3% income, Gyroscope +20% merge gold and +1% rich spawns (each per power). **Moons and cosmetics (2026-12-05):** each ring holds one moon (cost 2 × 3^moons × found price) with a perk you pick: Gilded +4% income, Tide combos +0.1s, Spark +0.4% catalyst chance (flat, not scaled by star power). Cosmetics are free: 9 colours plus white (remembered per style for new stars), Liquid from LV4 (drawn through a sprite canvas so the shader only lands on the star), Corona after the Perfected achievement. New achievements Moonrise and Full Orbit. A full sky of max stars with every effect costs ~7ms a frame. **Not built yet:** the mine-view thumbnail.

## Phase 6: Supernova (prestige) ✓

- Build whatever was chosen under **Decision 1**.
- With the recommendation, Descend is replaced by Supernova:
  - **Unlocks when:** you reach the target ore and have at least N stars.
  - **You get:** stardust, a new star system with a new name and background tint, and you keep your best style levels.
- **Rewrite the reset screen** so it lists what you gain, what you keep, and what resets.
- **Migration:** a save that is part-way through a Descend run carries its shards over as stardust.

*As built:* needs the target ore and min(7, 2 + system) stars. Stardust = the old shard formula × (1 + 10% per star level and ring). Keeps relics, keys, Book, achievements and each style's best level (re-levelling to it costs 25%). Seven systems: Kepler Belt, Vela Drift, Cygnus Reach, Lyra Shoal, Orion Deep, Draco Verge, Andromeda Core.

## Phase 7: Balance and polish ✓

- **Pacing goals:**
  - first star about 3 minutes in
  - first constellation about 15 minutes in
  - first Supernova about 45–60 minutes in
  - each later Supernova faster
- **Tuning:** adjust star costs against shop costs, since both spend gold. Stars should feel like the long-term sink and the shop like the short-term one.
- **Achievements** for stars, constellations, catalysts, orders and seals.
- **Sound** for founding a star, linking, a constellation forming, Supernova, and catalyst use.
- **Docs:** update `CLAUDE_1.md` (the art direction section and code map are out of date).

*As built (economy, 2026-12-05):* tuned with `tools/sim.js`, a bot that plays the real code at high speed (digs every 2s, merges once a second, cracks every geode, buys the cheapest thing). Bot times, so a person is probably ~1.5× slower: first star ~2.5 min, first constellation ~10–14, Starglass ~12, Sharper Picks maxed ~12–16, first Supernova 45–55, later runs 20–40 min each.
- Shop: steeper curves (Sharper Picks 40×3.6^l, Richer Veins 40×4^l, Mine Cart 1000×3.6^l, Geologist 2500×4^l); Wider Tunnels and Bedrock Drill use fixed price lists.
- Stars: founding costs 100K × 2500^n for the first five, then ×1.5 per extra star; no per-system price rise (later systems need more stars and a better ore). Links 1M × 30^n.
- Supernova needs `NAMES[min(19, 10 + 2×system)]` (Starglass first) and min(8, 4 + system) stars.
- Stardust is +1% income each (was +10%; old saves get ×10). Total = 8 × (all-time gold / 1e16)^0.25 × bonuses × (1 + 2% per star level and ring); a Supernova pays the difference from what you have, so it can't snowball.
- Crates cost 300 × 2.2^(crates bought); keys don't raise the price. A maxed relic refunds half the price (it used to refund 1.5×, a money loop).
- Nerfs to things that made tiers explode: geode ores now drop 4–6 tiers below your best (was 1–3), Wildcards can't copy your top two tiers and are rarer, geodes pay 8s × (1 + 25% per Geologist) of income (was 45s × (1 + 50%)), Charge pays 60s per ore (was 240s), Solar's geode bonus halved.

*As built (sounds and achievements, 2026-12-05):* new sounds in `fx.js` (`tone` plus a filtered-noise `noise` helper): star founded (ignition), level up (pitch rises with level), ring, link and unlink, constellation formed, Supernova (collapse then flash), and separate voices for Wildcard, Echo and Magnet (Charge keeps its boom). Ten new achievements, appended at the end of `ACH` because saves key them by index: Gemini, The Serpent, Hub World, Ringmaster, Pentastar, Full House, Second Sun, Stardust Baron, Echo Chamber, Core Breach. New save fields `pats` (patterns ever formed) and `coresOpened`.

*As built (mobile and reduced motion, 2026-12-05):* checked at 375×812. Under 520px the gold header and view toggle are tighter, the two orders sit side by side in compact cards, so the whole board and Dig fit on one screen; the event banner sits left of the header buttons instead of over them. Effects whose source is hidden (Mine Cart merges while the Sky view is open) no longer spray from the corner. Empty sky points have a bigger touch target. With reduced motion: ores, the sky and CSS animations were already still; particle bursts and the sky's upgrade rings are now off too (checked in code, not in an emulated browser).
- **Testing:** a fresh save, an old v2 save, and a late-game save. Check mobile layout and reduced-motion.

---

## Parked for later

- **Star traits and compatibility:** traits that combo when combined, and stars that can't link with some other stars. Easier once Phase 5 exists.
- **Flawless ores:** a rare liquid-shimmer version of any tier, tracked in the Book.
- **Daily Vein:** one fixed board per day with limited moves, scored against your own best.
- **Crew expeditions** and a surface town.

## Order of work

0 → 1 → 2 → 3 → 4 → 5 → 6 → 7. Phases 2, 3 and 4 don't depend on each other, so they can go in any order. Phase 5 needs the decisions above, and Phase 6 needs Phase 5.
