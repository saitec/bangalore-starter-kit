# For agents

A browser game with no framework. `index.html` is the whole game, **built from `src/`**. Never edit `index.html` by hand.

```sh
sh build.sh                      # stitches src/ into index.html
python3 -m http.server 8000      # opening the file from disk won't load the map
```

## Where things are

- `src/`: the game in parts. `build.sh` sets the order, and the order matters: `a_head`, `b_core`, `c_city`, `d_hero`, `e_game`, `f_sound`, `h_modes`, `i_bonkers`, `g_frame`.
- `data/startups.json`: the startup pins. `city.json`: the map, made by `tools/`.
- `docs/HOW-IT-WORKS.md`: read this before touching the city or the effects.
- `versions/`: v1 and v2 as they shipped. Leave them alone.

## Rules

1. Commit `src/` and the rebuilt `index.html` together.
2. three.js stays on r128. The effects were written for it.
3. A pin needs a real office, a true fact and a source. Never make one up.
4. No company logos, and nothing taken from a real game.
5. `city.json` stays under the ODbL, and the OpenStreetMap credit stays visible.

## Done means

`sh build.sh` leaves no surprise changes, the game opens with a clean console, a pin opens with `?pin=shopos`, and the `validate-data` check is green. That check only reads `startups.json`, so play the game too. GitHub Pages serves `main`: a push is live in a minute or two.
