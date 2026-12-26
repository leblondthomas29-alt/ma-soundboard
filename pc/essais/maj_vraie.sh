#!/bin/bash
# La vraie mise à jour, prise dans l'espace public : à lancer après publier_maj.sh
cd "$(dirname "$0")/..";S=/tmp/claude-0/s/030500048425/scratchpad;A=$S/app_vieille;D=$S/u_vraie;U=https://raw.githubusercontent.com/leblondthomas29-alt/ma-soundboard-maj/main/maj.json
M=$(curl -s -m 20 $U);V=$(node -p "JSON.parse(process.argv[1]).v" "$M");B=$(node -p "JSON.parse(process.argv[1]).base" "$M");echo "espace public : $M"
[ "$V" = "$B" ]&&{ echo "la version publiée ne peut être prise par aucune plus ancienne : rien à essayer";exit; }
rm -rf $A $D;cp -rl app $A;sed -i "s/\"version\": *\"[^\"]*\"/\"version\":\"$B\"/" $A/package.json;grep -o '"version":"[^"]*"' $A/package.json
for p in 1 2;do env APP=$A/lanceur.js DOS=$D PHASE=$p V=$V VIEILLE=$B timeout -k 3 60 xvfb-run -a npx electron --no-sandbox essais/app_maj_vraie.js 2>&1 | grep -vE 'ERROR:|ALSA|WARNING|agent-proxy|redirector|If a host|Use the Read';done;rm -rf $A
