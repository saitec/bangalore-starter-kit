#!/bin/sh
# Turns tools/frames/<name>/*.png into media/<name>.gif (600 px, 96 colours, ~3-5 MB each).
cd "$(dirname "$0")/.."
for n in hero shatter startups pubs fx cheat; do
  fps=12; [ "$n" = shatter ] && fps=10
  ffmpeg -loglevel error -y -framerate $fps -i tools/frames/$n/%04d.png \
    -vf "scale=600:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle" \
    media/$n.gif && echo "media/$n.gif"
done
