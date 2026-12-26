#!/bin/bash
# Fabrique l'application Windows : dossier, installateur, puis le zip à envoyer
set -e
R="$(cd "$(dirname "$0")/.." && pwd)";cd "$R";V=$(node -p "require('./app/package.json').version");D="$R/dist/Ma soundboard-win32-x64"
if [ "$1" != "nsis" ];then
 npx electron-packager app "Ma soundboard" --platform=win32 --arch=x64 --electron-version=45.8.2 --icon=icon.ico --extra-resource=app/audio.ps1 --app-version="$V" --app-copyright="Usage personnel" --win32metadata.CompanyName="Ma soundboard" --win32metadata.FileDescription="Ma soundboard" --out=dist --overwrite 2>&1 | tail -1
 find "$D/locales" -type f ! -name fr.pak ! -name en-US.pak -delete
 python3 - "$D/LISEZ-MOI.txt" <<'P'
import sys;open(sys.argv[1],'w',encoding='utf-8-sig',newline='').write(open('outils/lisezmoi.txt',encoding='utf-8').read().replace('\n','\r\n'))
P
fi
[ "$1" = "dossier" ] && exit
I="$R/dist/Installer Ma soundboard.exe"
makensis -V2 -INPUTCHARSET UTF8 -DV="$V" -DRACINE="$R" -DPAQUET="$D" -DSORTIE="$I" outils/installateur.nsi
python3 outils/guide.py 2>/dev/null||true   # le guide annonce la taille du zip (là où reportlab est installé)
cd dist;Z="Ma-soundboard-Windows-v${V%.0}.zip";rm -f "$Z";cp "$D/LISEZ-MOI.txt" .;zip -q -0 "$Z" "Installer Ma soundboard.exe" LISEZ-MOI.txt;[ -f Guide-Ma-soundboard.pdf ] && zip -q -0 "$Z" Guide-Ma-soundboard.pdf;rm LISEZ-MOI.txt;ls -la "$Z" "$I"
