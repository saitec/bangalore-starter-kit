#!/bin/sh
# Stitches the readable parts in src/ back into index.html.
cd "$(dirname "$0")"
cat src/a_head.html src/b_core.js src/c_city.js src/d_hero.js src/e_game.js src/f_sound.js src/h_modes.js src/i_bonkers.js src/g_frame.js > index.html
echo "index.html rebuilt"
