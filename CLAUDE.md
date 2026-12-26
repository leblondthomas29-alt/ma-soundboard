# Ma soundboard : à lire avant de continuer

La personne n'est pas technicienne et dicte souvent ses messages. Répondre en français simple, au « vous », en phrases courtes.

- Lire `pc/NOTES.md` : fonctionnement, règles des boutons, essais, livraisons.
- Les scripts utilisent deux chemins fixes. Au début d'une nouvelle session :
  `ln -s "$PWD/pc" /home/user/soundboard-pc; ln -s "$PWD/web" /home/user/soundboard; (cd pc && npm ci)`
- Les sources sont dans `pc/src/`. `python3 pc/outils/construire.py` fabrique `pc/app/` (application) et `web/` (version lien) : ne pas modifier ces deux dossiers à la main.
- La version reste une version 2 (2.2.x) : jamais de version 3. On garde seulement deux versions de l'application : l'actuelle et la précédente.
- Cet espace doit rester privé (extraits de Kaamelott et de MyInstants).
- `.github/workflows/windows.yml` installe et essaie l'application sur un vrai Windows à chaque envoi qui touche `pc/`. Les résultats arrivent dans la branche `resultats-windows`.
- **Pour envoyer une nouveauté, ne pas redonner le zip de 255 Mo** : depuis la 2.2.3, l'application se met à jour toute seule. Suivre « Livrer une mise à jour » dans `pc/NOTES.md` (changer la version, écrire les nouveautés en 3 lignes simples, essayer, puis `bash pc/outils/publier_maj.sh`).
- L'espace `ma-soundboard-maj` est public : n'y mettre que ce que `publier_maj.sh` y met. Jamais de sons, de sources ni de nom.
- Mèmes : la liste est dans `pc/outils/memes.py`. Pas d'insultes racistes, de sons sexuels ni de sons d'enfants ou de particuliers.
