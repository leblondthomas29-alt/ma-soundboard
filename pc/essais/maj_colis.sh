#!/bin/bash
# Fabrique les fausses mises à jour des essais : 2.2.94 bonne (avec un son en plus), 2.2.95 dont la page ne s'affiche pas, 2.2.96 qui ne démarre pas, 2.2.97 abîmée en route
# usage : maj_colis.sh <dossier de l'application> <sortie>
set -e;A="$1";S="$2";cd "$(dirname "$0")/..";mkdir -p "$S"
faire(){ T=$(mktemp -d);cp -r "$A/." "$T/";sed -i "s/\"version\":\"[0-9.]*\"/\"version\":\"$1\"/" "$T/package.json";sed -i "s/$V/$1/g" "$T/index.html" "$T/pc.js" "$T/verif.js";echo "{\"$1\":[\"Essai de la version $1.\"]}" > "$T/nouveautes.json"; }
fin(){ node outils/colis.js "$T" "$S/$1.maj" outils/base.json;rm -rf "$T"; }
V=$(node -p "require('$A/package.json').version" | sed 's/\./\\./g')
(faire 2.2.94;cp "$T/sons/s-tambours.mp3" "$T/sons/essai-neuf.mp3";sed -i 's#^sons:\[#sons:[\n["b-essai-neuf","Son apporté par la mise à jour","Mèmes","","sons/essai-neuf.mp3",0,"",0,0,3.9,"drum"],#' "$T/donnees.js";fin 2.2.94) &
(faire 2.2.95;echo 'ceci( n est pas du code' >> "$T/app.js";fin 2.2.95) &
(faire 2.2.96;echo 'throw Error("panne voulue")' > "$T/main.js";fin 2.2.96) &
(faire 2.2.97;fin 2.2.97;python3 -c "import sys;b=bytearray(open(sys.argv[1],'rb').read());b[len(b)//2]^=1;open(sys.argv[1],'wb').write(b)" "$S/2.2.97.maj") &
wait
