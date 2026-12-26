#!/bin/bash
# Publie la version de pc/app comme mise à jour : publier_maj.sh [copie locale de l'espace public]
# Avant : changer la version (app/package.json) et src/pc/nouveautes.json, construire.py, tous les essais, puis l'essai sur le vrai Windows.
# Les applications installées la trouvent à leur prochaine recherche (GitHub peut servir l'ancienne réponse pendant 5 minutes).
# BASE : la plus vieille installation qui sait lire cette mise à jour. À augmenter seulement si le lanceur, Electron ou les sons livrés changent : l'application demande alors de reprendre le zip complet
set -e
BASE=${BASE:-2.5.0};A=leblondthomas29-alt/ma-soundboard-maj
cd "$(dirname "$0")/..";R=$PWD;P="${1:-/home/user/ma-soundboard-maj}";V=$(node -p "require('./app/package.json').version")
[ -d "$P/.git" ]||git clone -q "https://github.com/$A" "$P"
cd "$P";git fetch -q origin main 2>/dev/null&&git checkout -q -B main origin/main||git checkout -q -B main
D=$(node -p "try{JSON.parse(require('fs').readFileSync('maj.json')).v}catch{''}")
node -e "const [a,b]=process.argv.slice(1).map(x=>x.split('.').map(Number)),i=[0,1,2].find(i=>a[i]!==(b[i]||0));if(b[1]!==undefined&&(i===undefined||a[i]<b[i])){console.error('La version '+a.join('.')+' n\'est pas plus récente que celle déjà publiée ('+b.join('.')+').');process.exit(1)}" "$V" "$D"
node "$R/outils/colis.js" "$R/app" "$P/$V.maj" "$R/outils/base.json"
node -e "const fs=require('fs'),[v,base]=process.argv.slice(1),f=v+'.maj';fs.writeFileSync('maj.json',JSON.stringify({v,f,n:fs.statSync(f).size,base})+'\n')" "$V" "$BASE"
# On garde seulement cette mise à jour et la précédente
for f in *.maj;do [ "$f" = "$V.maj" ]||[ "$f" = "$D.maj" ]||git rm -q --ignore-unmatch "$f";done
cat > README.md <<'M'
# Mises à jour de Ma soundboard

Rien à télécharger ici : l'application vient chercher ses mises à jour toute seule.
M
git add -A;git commit -q -F - <<M
Mise à jour $V

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_017tDYhaEBAoGNs7nE8udStv
M
git push -q -u origin main;cat maj.json
