# How it works

One HTML file, one JSON file and three.js r128 from a CDN, with no build step. This page walks through the moving parts.

## From OpenStreetMap to islands

```
 Overpass API ──► tools/extract_osm.py ──► city.json (874 KB)
   buildings          project to metres          per island:
   roads              clip to a circle           b  buildings  [height, type, name, outline]
   water, parks       estimate heights           r  roads      [class, width, name, line]
   trees, POIs        quantise to 0.5 m          w g t poi m   water, green, trees, POIs, metro
```

Every island sits at its true position relative to the others, one unit to one metre. Buildings are merged into chunks of about 260 m, so the GPU draws about 150 meshes instead of 14,000. Each triangle remembers its building, which lets a click find the building it hit.

Windows come from a canvas texture used as an emissive map. The UVs run in metres, so every building gets windows at real floor heights, and they light up at night.

## The frame

```
 city scene ──► title scene ──► outline ──► bloom ──► god rays ──► streaks
                (depth cleared)                                       │
   fxaa ◄── grade ◄── FX filter ◄── zoom lines ◄── echo ◄── tilt-shift
    │        CA, grain, vignette, siren, glitch
    ▼
  screen   + a 2D canvas on top for confetti, shards and floating cash
```

Render targets are half-float, so emissives can go above 1. Bloom only catches what should glow: windows, lanterns, beams, the sun and fireworks.

## The title screen

Each letter is a box. Inside it, a fragment shader raymarches a signed distance field of the Bungee glyph, carved on a canvas and turned into a distance field at load time. It writes its own depth, so the water reflects it correctly. The city behind is the real map, drawn by a second camera locked to the first at forty times scale.

## Camera choreography

Every click calls `showcase(point, {r, spin, ph})`. The camera swoops in (its distance eases in log space, with a lift in the middle of long flights), circles once, breathes in and out, and gives the FOV a quick kick. Speed drives the zoom-line pass.

## Weather and time

The sun follows live time in India. A vibe (clear, haze, drizzle, monsoon or mist) changes every 38 seconds and blends in over a few seconds. It sets the sky, fog, light, bloom, grade, rain, lightning and cloud cover. Pubs mode jumps to 9:36 pm, and cafés mode to 9:12 am.

## Data honesty

- Startup pins come from OpenStreetMap office tags, plus one public listing for ShopOS. Edit `data/startups.json` to fix them.
- Café and pub names come straight from OpenStreetMap.
- Callouts like "nearest startup, 4 min walk" are worked out live from that data, at 80 m a minute with a 1.3× detour factor.
