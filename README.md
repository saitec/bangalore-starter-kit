<p align="center"><img src="media/hero.gif" alt="Bangalore Starter Kit title screen: chrome BANGALORE letters rising out of a sunset bay" width="100%"></p>

<h1 align="center">Bangalore Starter Kit</h1>

<p align="center">The real Bangalore, as a video game. Hunt startups, crawl cafés, close out the pubs, and type cheat codes.</p>

<p align="center"><a href="https://saitec.github.io/bangalore-starter-kit/"><b>▶ Play it in your browser</b></a></p>

---

### Press Play and the title smashes like glass

<img src="media/shatter.gif" alt="The title screen shatters into glass shards, revealing the mode picker" width="100%">

You land in the real city. Indiranagar, Koramangala and HSR Layout float in the sky as islands, built one to one from OpenStreetMap. Every building outline, road, lake, café and pub is real.

Then it asks what you came for: startups, cafés or pubs.

### Startup hunt

<img src="media/startups.gif" alt="The camera swoops onto the ShopOS pin, with its orbiting studio cubes, and opens its card" width="100%">

Pins mark 48 Bangalore startups at their offices. Click one and the camera swoops in and circles it. The card tells you what they do, when they started, their nearest pub and café, and who their founder family is. Glowing arcs link the Flipkart family and the Kunal Shah companies across the sky.

Find them all and you earn the cash. Every fifth one sets off fireworks.

### Pub crawl and café crawl

<img src="media/pubs.gif" alt="Night falls over Indiranagar, searchlights sweep from the pubs, and the camera flies to Toit" width="100%">

Pick pubs and night falls. Searchlights sweep up from the bars, and the game plans a crawl route through the neighbourhood you're in. Pick cafés and it turns to morning, and the cafés glow amber where they cluster.

Each stop tells you the nearest startup, in walking minutes.

### Filters

<img src="media/fx.gif" alt="Cycling through Thermal, 8-bit, VHS and Ink filters over Koramangala" width="100%">

Cinema, VHS, Ink, Thermal and 8-bit. Thermal is startup heat vision.

### Cheat codes

<img src="media/cheat.gif" alt="The SILKBOARD cheat stops all traffic, with red brake lights" width="100%">

Type `SILKBOARD` anywhere. Nobody moves for a while. Type `SHOPOS` and see what happens.

There are more. Find them, then post them.

### On your phone and your laptop

<img src="media/mockup.png" alt="The game on a laptop and a phone" width="100%">

---

## What's in the box

- **A title screen.** Chrome letters carved from the Bungee font as signed distance fields and raymarched in a shader. They rise out of a mirrored bay, and a police helicopter sweeps a searchlight over them. Click a letter and your wanted level goes up.
- **The city.** About 14,000 building outlines, 1,600 roads, lakes, parks, trees and the metro viaduct, from OpenStreetMap. Autos and cars drive the real roads, and the purple line runs.
- **Weather that sets the mood.** The clock follows live time in India, and the weather drifts through clear, haze, drizzle, monsoon and mist.
- **A lot of post-processing.** Bloom, god rays, anamorphic streaks, tilt-shift, speed lines, ghost trails, heat shimmer, outlines, film grain, colour fringing and a glitch for the big moments.
- **The Starter Kit.** 17 stickers to unlock, from Filter Kaapi to Silk Board Survivor.
- **Namma FM.** A radio that writes its own synthwave and lo-fi as it plays.
- **Photo mode.** Shift + P gives you a polaroid.

The glass shatter, caustics on the lakes, heat shimmer, branching lightning, ghost trails, pointer focus and the dissolve between modes are ideas taken from Yuri Artiukh's [Codevember 2026](https://akella.github.io/codevember-2026/). They're rewritten for three.js r128. None of his code is copied.

## How it's built

One HTML file and one map file. No build step and no framework, just three.js r128 from a CDN.

```
index.html          the whole game
city.json           the three neighbourhoods, from OpenStreetMap (ODbL)
data/startups.json  the startup pins, which you can edit
src/                the same game split into readable parts
build.sh            stitches src/ back into index.html
```

To run it locally, serve the folder. Opening the file directly won't load the map.

```sh
python3 -m http.server 8000
```

Deep links work. `?pin=shopos` drops you straight onto a startup.

## Add your startup

Edit [`data/startups.json`](data/startups.json) and open a pull request. Each entry needs a name, a sector, a lat/lon at your real office, an address, and one fun, true line. CI checks the file. See [CONTRIBUTING.md](CONTRIBUTING.md).

Wrong pin or wrong fact? Open an issue and it gets fixed fast.

## Honest notes

- Most startup pins come from OpenStreetMap office tags, checked in December 2026. Offices move, so some will be out of date. Pins that fell just past an island's edge sit on its rim.
- ShopOS is the author's own company. Its pin is the loud one on purpose.
- This is a parody of game title screens. It isn't affiliated with Rockstar Games or with any company on the map. No company logos are used.

## Licences

- Code: MIT, see [LICENSE](LICENSE).
- Map data in `city.json`: © OpenStreetMap contributors, available under the Open Database Licence. See [DATA_LICENSE.md](DATA_LICENSE.md).
- Fonts and libraries: see [NOTICE.md](NOTICE.md).

Made by [@5aitec](https://5aitec.com) in Bangalore.
