#!/bin/sh
# Rebuilds index.html from the parts in src/ (in this order).
cd "$(dirname "$0")/src" && cat head.html a_core.js a2_models.js a3_real.js a4_sfx.js a5_pbr.js b_guns.js b2_new.js c_anim.js d_bots.js e_modes.js f_knife.js z_game.js tail.html > ../index.html && echo "built index.html"
