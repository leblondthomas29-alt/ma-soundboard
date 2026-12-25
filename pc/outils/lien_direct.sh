#!/bin/bash
# Lien direct vers l'application, sans connexion, bon 1 heure. Le zip est rangé (Git LFS) dans la branche « telechargement ».
# (Le download_url de l'API « contents » marche aussi, mais seulement 5 minutes.)
set -e
R=leblondthomas29-alt/ma-soundboard
B=$(gh api "repos/$R/contents/?ref=telechargement" --jq '.[]|select(.name|endswith(".zip")).sha')
P=$(gh api "repos/$R/git/blobs/$B" --jq .content | base64 -d)
O=$(sed -n 's/^oid sha256://p' <<<"$P"); Z=$(sed -n 's/^size //p' <<<"$P")
curl -s -m 20 -X POST -H 'Accept: application/vnd.git-lfs+json' -H 'Content-Type: application/vnd.git-lfs+json' \
 -d "{\"operation\":\"download\",\"transfers\":[\"basic\"],\"objects\":[{\"oid\":\"$O\",\"size\":$Z}]}" "https://github.com/$R.git/info/lfs/objects/batch" |
 python3 -I -c "import json,sys;a=json.load(sys.stdin)['objects'][0]['actions']['download'];print(a['href']);print('bon jusqu\'à',a['expires_at'])"
