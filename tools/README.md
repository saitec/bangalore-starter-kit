# tools

Scripts that make the data and the GIFs. The game itself needs none of them.

| Script | What it does |
| --- | --- |
| `extract_osm.py` | Pulls the three neighbourhoods from OpenStreetMap through Overpass and writes `city.json` |
| `capture.py` | Records the README GIFs frame by frame in headless Chromium |
| `make_gifs.sh` | Turns the recorded frames into `media/*.gif` with ffmpeg |

## Rebuild the map

```sh
python3 tools/extract_osm.py              # fetch fresh data and rebuild city.json
python3 tools/extract_osm.py --no-fetch   # rebuild from tools/raw/*.json
```

Raw Overpass responses are cached in `tools/raw/`, which git ignores. Public Overpass mirrors go down a lot, so the script rotates between three and retries.

To add a neighbourhood, add a `(name, lat, lon, radius_m)` line to `AREAS` and a matching entry in `PLACE` in `src/b_core.js`.

## Record the GIFs

```sh
python3 -m http.server 8766        # from the repo root, keep it running
python3 tools/capture.py           # writes tools/frames/<name>/0000.png ...
sh tools/make_gifs.sh              # writes media/<name>.gif
```

The page has a manual clock for this:

```js
window.__manual = true   // stop the requestAnimationFrame loop
window.__fdt = 1/12      // every frame is exactly 1/12 s
__step(1)                // render one frame
```

So a slow software GPU still records smooth GIFs. Other hooks: `__play(k)`, `__go(k)`, `__cheat('SILKBOARD')`, `__fx(i)`, `__heroReset()`, `__bq.shopos()`.
