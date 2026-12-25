#!/bin/bash
# essais/wine.sh <essai> : lance un essai avec le moteur Windows
S=/tmp/claude-0/s/030500048425/scratchpad;export WINEPREFIX=${WP:-$S/wine3} WINEDLLOVERRIDES="mscoree,mshtml=" DISPLAY=${ECRAN:-:77} WINEDEBUG=-all ESSAI=$1;unset NODE_OPTIONS
export JOURNAL="Z:\\tmp\\claude-0\\s\\030500048425\\scratchpad\\w-$1$I.txt" APP='Z:\home\user\soundboard-pc\dist\Ma soundboard-win32-x64\resources\app.asar\main.js'
[ -n "$PROFIL" ] && export PROFIL="Z:$(echo "$PROFIL" | tr / '\\')"
rm -f "$S/w-$1$I.txt";cd /home/user/soundboard-pc;timeout -k 3 ${T:-90} /usr/lib/wine/wine64 $S/ewin/electron.exe essais/wine.js --no-sandbox --disable-gpu --in-process-gpu >"$S/w-$1$I.log" 2>&1;echo "code $?" >>"$S/w-$1$I.txt";sed "s/^/$1  /" "$S/w-$1$I.txt" | cut -c1-260
