#!/bin/bash
# Toutes les situations d'une mise à jour, chacune avec ses propres données : maj.sh  (résultats dans $R/maj_*)
cd "$(dirname "$0")/..";S=/tmp/claude-0/s/030500048425/scratchpad;R=$S/res;C=$S/maj;d=$(date +%s);rm -rf $C/u_*;mkdir -p $C
p(){ n=$1;shift;env "$@" timeout -k 3 60 xvfb-run -a npx electron --no-sandbox essais/app_maj.js 2>&1 | grep -vE 'ERROR:|ALSA|WARNING|agent-proxy|redirector|If a host|Use the Read' >> $R/maj_$n; }
rm -f $R/maj_*
(D=$C/u_1;p normal PHASE=trouver DOS=$D V=2.5.94;p normal PHASE=apres DOS=$D V=2.5.94;p normal PHASE=revenir DOS=$D V=2.5.94;p normal PHASE=revenue DOS=$D V=2.5.94) &
(D=$C/u_2;p page PHASE=poser DOS=$D V=2.5.94;p page PHASE=poser DOS=$D V=2.5.95;p page PHASE=nue DOS=$D V=2.5.95;p page PHASE=sauvee DOS=$D V=2.5.95 ATTENDUE=2.5.94) &
(D=$C/u_3;p demarre PHASE=poser DOS=$D V=2.5.96;p demarre PHASE=nue DOS=$D V=2.5.96;p demarre PHASE=sauvee DOS=$D V=2.5.96 ATTENDUE=$(node -p "require('./app/package.json').version")) &
(D=$C/u_4;p pannes PHASE=pannes DOS=$D V=2.5.97;echo x >> $D/maj/2.5.94/app.js;p pannes PHASE=entame DOS=$D V=2.5.94;echo '{"essais":{"v":"2.5.94","n":3}}' > $D/maj/etat.json;p pannes PHASE=essais3 DOS=$D V=;p pannes PHASE=auto DOS=$D V=) &
wait;for f in $R/maj_*;do echo "$(basename $f) : $(grep -c '^OK' $f) OK, $(grep -cE '^ÉCHEC|TROP LONG|REJET|CONSOLE|ERREUR' $f) échec";done;echo "$(($(date +%s)-d)) s"
