# Orebit

A merge-and-idle mining game for the browser. Mine ore, merge it into glowing gems, found stars and link them into
constellations, open relic crates, and go Supernova to start a new star system.

No build step and no dependencies: open `index.html` in a browser, or serve the folder:

```
python -m http.server 5317
```

then visit http://localhost:5317/.

- `index.html`, `css/`, `js/`: the game (plain scripts, no framework). See `CLAUDE_1.md` for a code map.
- `fonts/`: JetBrains Mono (SIL Open Font License).
- `icons/`: favicon, app icons and share image (`python icons/_make.py` regenerates them).
- `drafts/`: design explorations (art styles, star styles, crate opening, title screen).
- `tools/sim.js`: a dev-only bot that plays the real code fast to check pacing.
- `PLAN.md`: the build plan and as-built notes.

Progress saves in your browser (local storage). Use Menu, Data to export a backup code.
