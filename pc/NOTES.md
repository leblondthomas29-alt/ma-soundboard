# Ma soundboard : notes de travail (version 2.5)

## Demande de l'utilisateur (24/12/2026)
- Deux modes SÉPARÉS : « Soundboard » et « Musique de fond » (musique arrière-fond), utilisables ensemble.
- Trier tout. Kaamelott : retirer les phrases longues / inutiles, garder ce qui est logique pour le « Buffet du roi » (royal, banquet).
- Améliorer tout ce qui est « pourri », copier le meilleur des autres applications. Feu vert, prendre le temps.
- Style jaune et noir apprécié. Français simple. Windows 11 + Discord + casque Logitech. Touches commençant par Ctrl.
- Garder seulement 2 versions (actuelle + précédente).

## À ne jamais casser
- localStorage `sb1` (st) et IndexedDB `soundboard` v2 (magasins s et m) : ids `b-…` (catalogue), `u…` (sons ajoutés), `m…` (musiques).
- Aucun identifiant de modèle dans les fichiers livrés. Artifact : slug 41e366a9-9bf5-48de-bc92-5b9e3f324122.

## 2.5 (26/12/2026) : version complète, tous les sons dedans, rangés par titres
- Demande : « une dernière version », « un fichier zip entier avec plein de sons dedans », « garder sur le PC », « des titres précis », « plus besoin de mise à jour », « la version 2.5, la dernière, pour l'instant ».
- **1640 sons dans `app/sons`** (1158 dans la liste, 482 autres répliques de Kaamelott trouvées par la recherche), 82 musiques, 28 ambiances. Plus rien ne se télécharge : `telecharger()` a disparu de src/pc.js. Au premier lancement, les sons que les versions d'avant gardaient dans IndexedDB (`b-…`) sont effacés ; ceux de l'utilisateur (`u…`) ne bougent pas.
- **Sons cultes** : `outils/cultes.txt` (902 lignes, 62 titres `@Catégorie/Titre`), puis `outils/memes.py [--garder] [--seulement=nom,nom]`. Le PC reçoit le fichier d'origine quand il convient (stéréo), sinon le bout utile réencodé ; la page reçoit une voie, coupée. Une source enregistrée beaucoup trop fort (pointe au-dessus de 1,6) est remise à une force normale, sinon elle sature. `MEMES_TMP` = fichiers d'origine déjà pris (scratchpad/mem/tmp).
- `outils/locaux.py` : a copié les 684 autres sons pris sur Internet (Kaamelott, banquet) dans `app/sons`, une fois.
- **Titres** : 14 catégories (`COUL` dans src/app.js), chacune avec ses titres (`titres()`, `titre()`). « Mes sons » a trois titres selon l'origine, gardée dans `de` : Téléchargés, Mes fichiers, Enregistrés (`ORIGINES`). À partir de 1000 px de large, les catégories sont dans une colonne à gauche, avec le nombre de sons.
- **« Copier tous les sons »** (Réglages) : `copierTout` (src/pc.js) et `copier` (src/pc/main.js) écrivent un fichier par son dans `Téléchargements/Ma soundboard/<catégorie>/<titre>/`, avec des noms que Windows accepte (`joli`, `chemin`).
- `decale` (donnees_pc.js) : 26 mèmes de la 2.2.3 ont maintenant un fichier coupé au début ; les découpes choisies avant suivent, une fois (`st.refaits=250`).
- Doublons cherchés par empreinte sonore sur toute la liste, puis en comparant les ondes. Écartés exprès : insultes, sons sexuels, voix d'enfants ou de particuliers, extraits politiques haineux.
- **Taille de la page : 256 Mio au plus en tout** (refus HTTP 422 au-delà). La page 2.5 fait 254,5 Mo (401 fichiers, version 1798305134-b78e ; la 2.2.3 est la 1798298624-06a4). Pour tenir, les 482 autres répliques de Kaamelott sont passées en mono par `outils/archives_web.py` (`web/sons/a00-…mp3` à `a22-…mp3`, 12,8 Mo au lieu de 33 ; même durée, même force, ressemblance au moins 0,978). Il reste environ 14 Mo : la prochaine grosse place à gagner est `web/fond` (173 Mo).
- Mise à jour depuis la 2.2.3 : impossible toute seule (il faudrait mettre les sons dans l'espace public). L'application 2.2.3 dit de reprendre le zip complet (`base` = 2.5.0).
- **Livrée le 26/12 à 18 h 17 (Paris)** : zip de 362 108 878 octets envoyé dans la conversation (accepté malgré la taille), même fichier dans la branche `telechargement` (`outils/lien_direct.sh`), 2.5.0 dans l'espace public, page 1798305134-b78e. Vrai Windows : « TOUT EST BON » deux fois (485 s et 492 s). La vraie 2.2.3 voit bien la 2.5.0 et dit de reprendre le zip complet.
- Essais ajoutés : `web_archives.js` (les 482 autres répliques de la page), `app_complet.js` (I, N : chaque son lu dans l'application, sans Internet, force et début contrôlés), `app_copie.js`, et dans `ancien20.js`/`app_de20.js` le passage depuis la 2.2.3 (`VIEUX=v223/app`, copie du commit 18dcfdb). `app_reprise.js` (reprises de téléchargement) n'a plus de raison d'être.

## 2.2.3 (26/12/2026) : mises à jour automatiques et mèmes
- Demandes : « à chaque fois c'est compliqué de télécharger une version », « un bouton pour qu'il vérifie à chaque fois si on met une mise à jour », « tous les meilleurs mèmes des 5 dernières années et jusqu'à 2000 ».
- **Mises à jour** : `src/pc/lanceur.js` (démarre l'application, toujours celui de l'installation, à garder simple) ouvre la version la plus récente entre l'installation et `%APPDATA%/Ma soundboard/maj/<version>/`. Une nouvelle version a 40 s pour envoyer « pret », sinon elle est écartée et celle d'avant revient. `src/pc/maj.js` cherche `maj.json` dans l'espace GitHub PUBLIC `leblondthomas29-alt/ma-soundboard-maj` (à l'ouverture, toutes les 4 h, et avec le bouton « Mises à jour »). Tant que cet espace n'existe pas : « Vous avez la dernière version ».
- Colis (`src/pc/colis.js`, environ 0,6 Mo) : tout le programme, sans les sons déjà installés (`outils/base.json`). Il est fermé avec un mot de passe qui est dans l'application : ce n'est pas un secret, juste de quoi ne pas montrer le contenu dans un espace public. La sécurité vient de l'adresse, où seul le propriétaire peut écrire. Pas de clé de signature : il n'y a pas d'endroit sûr pour la garder d'une session à l'autre, et une clé secrète ne se range pas dans un dépôt.
- **Livrer une mise à jour** : 1) nouvelle version dans `app/package.json` et 3 lignes simples dans `src/pc/nouveautes.json` ; 2) `construire.py`, essais, envoi sur `main` et résultats du vrai Windows ; 3) `bash outils/publier_maj.sh`, puis `bash essais/maj_vraie.sh` ; 4) publier aussi la page. Refaire l'installateur complet seulement si `lanceur.js`, Electron, `audio.ps1` à côté de l'archive ou les sons livrés changent : dans ce cas `node outils/colis.js app liste outils/base.json`, et augmenter `BASE` dans `publier_maj.sh`.
- Sans espace public : donner le fichier `.maj` dans la conversation ; l'utilisateur le dépose sur l'application ou passe par « Mises à jour », « J'ai un fichier de mise à jour ».
- Essais : `essais/maj_colis.sh app <sortie>` (fausses versions 2.5.94 à 2.5.97), `essais/maj.sh` (40 points, 30 s), étape « Se mettre à jour » de `essais/windows/essai.js`.
- **Mèmes** : `outils/memes.py` contient la liste (nom, origine, logo, fichier MyInstants, bout à garder). Sur le PC, seules les adresses MyInstants sont livrées et l'application télécharge les sons elle-même ; la page reçoit des extraits coupés. 12e champ d'un son = durée de la fin adoucie (`fondu`, `adoucir()` dans src/audio.js). Écartés exprès : insultes racistes, sons sexuels, chansons de mineurs ou de particuliers. Chaque fichier a été passé à la reconnaissance vocale avant d'être gardé.
- Une simple nouvelle (`signaler`) ne remplace plus un message qui a un bouton (« Annuler », « Voir »).
- « Tout vérifier » contrôle maintenant 499 pads : environ 55 s sur PC.
- **Livré le 26/12/2026 (15 h 30 UTC)** : zip 2.2.3 donné dans la conversation (sha256 ba4881b6…), branche `telechargement`, page mise à jour. Essai du vrai Windows entièrement bon avec le même programme (app.asar a2423d71…), mises à jour comprises.
- **Espace public créé par l'utilisateur le 26/12/2026** (`ma-soundboard-maj`, 15 h 35 UTC) et première publication : 2.2.3, avec `base` 2.2.2 pour pouvoir essayer la chaîne entière. Essais avec le vrai espace : `essais/maj_vraie.sh` (15 s, une copie qui se dit plus vieille prend la version publiée), et l'étape « La vraie mise à jour, par Internet » du vrai Windows. Avant chaque publication, vérifier que le colis ne contient rien de personnel : seul le nom du compte GitHub est visible, dans l'adresse.

## Livré le 26/12/2026 (0 h UTC) : 2.2.2, « Connecter à Discord »
- Demande : « peux-tu connecter l'application à Discord ? ». Le PC de l'utilisateur n'est pas joignable d'ici, donc l'application se connecte elle-même : fenêtre `d-disc`, trois étapes qui se cochent (`etapes()` dans src/pc.js, état dans `BR` et `D`).
- `src/pc/cable.js` : prend la dernière version sur vb-audio.com (adresse de secours : Pack46), la décompresse avec `tar.exe`, lance `audio.ps1`. `src/pc/audio.ps1` (sans accents : PowerShell 5) : contrôle la signature (Burel / VB-Audio), installe avec `-i -h`, remet le casque et le micro par défaut d'avant, dit quel programme écoute quel micro, change la sortie par défaut. Il est livré à côté de `app.asar` (`--extra-resource`), car PowerShell ne lit pas dans l'archive.
- L'accord de Windows (UAC) est rattaché à la fenêtre (`-Fenetre`), sinon il peut rester caché dans la barre des tâches. Jamais vu en vrai : UAC est coupé sur les machines GitHub.
- Discord : `discord://-/settings/voice` ouvre « Voix et vidéo » (vérifié dans le programme public de Discord : `VOICE="voice"` donne `VOICE_AND_VIDEO_PANEL`). Profils d'entrée : VOICE_ISOLATION, STUDIO, CUSTOM. Ne jamais lire les fichiers de Discord (compte, jeton).
- **Le gardien du son** (`prendrePouls`, `rebrancher`, `REMEDES` dans src/pc.js) : vu sur un vrai Windows, l'installation du câble peut arrêter le moteur du son (`ac` passe à « suspended », événement `error`), et `resume()` ne répond alors jamais. Seul `setSinkId({type:'none'})` puis `setSinkId(casque)` le relance. Le gardien regarde toutes les 0,7 s si l'horloge avance ; en dernier recours il recharge la fenêtre. `essais/app_pouls.js` (PART=0 et 1), étape « Le son de Windows tombe en panne » de `essais/windows/essai.js`.
- **Le son de Discord partait dans le casque** (le défaut le plus grave, présent dans toutes les versions avant la 2.2.2) : quand la sortie par défaut de Windows change (installation du câble, « Corriger », réglages du son), le moteur du son de Chromium se trompe souvent d'appareil, sans aucune erreur. Mesuré avec les niveaux de chaque programme (`Ou` dans `essais/windows/aide.ps1`) : le flux ouvert sur le câble joue dans le casque. Se rebrancher (même après 13 s), ouvrir un autre `AudioContext` ou recharger la page n'y change rien ; un moteur neuf, si (8 fois sur 8). Donc `moteurNeuf()` (src/pc.js) demande à `main.js` (`moteur`) d'arrêter le programme « Audio Service » ; Chromium en relance un aussitôt, on rebranche `ac` et `D.dc`, on rouvre le micro (il s'arrête avec l'ancien moteur). C'est fait à chaque changement d'appareil par défaut (`LIGNE.defauts`), après l'installation du câble et après « Corriger ».
- Contrôle du câble (`ressort`, `controlerLigne`) : un son inaudible (18 000 Hz, -54 dB) entre par `D.bout` et doit ressortir de « CABLE Output ». Sinon : « branchement en cours », jusqu'à 3 moteurs neufs, puis « rouvrez l'application ». Pas pendant une installation, un enregistrement ou « Tout vérifier » (`verrou`). Essai : `essais/app_detour.js`. Dans `commun.js`, le câble simulé rend ce qui y entre (`window.__muet=true` : il ne rend rien).
- Un micro qui s'arrête tout seul (moteur du son relancé par Windows) est rouvert (`onended`).
- **Le pont entre les deux moteurs** (`D.pont`, la source qui amène les sons et la musique dans `D.dc`) doit rester noté dans `D`. Sans ça, Chromium l'efface en nettoyant sa mémoire si un des moteurs est à l'arrêt à ce moment-là : la voix passe toujours, mais plus les sons. Vu sur un vrai Windows après plusieurs moteurs neufs, reproduit ici par `essais/app_memoire.js`. Même règle pour toute source faite d'un micro, d'un flux ou d'une balise audio.
- `cable.js` enlève `PSModulePath` : lancé depuis PowerShell 7, celui de Windows ne trouvait plus `Get-AuthenticodeSignature`.
- La surveillance (`ecoute`) ne tourne que fenêtre ouverte. Un navigateur qui écoute le câble compte aussi (Discord web).
- « Contrôle intelligent des applications » (certains Windows 11) : il refuse toute application non signée, sans « Exécuter quand même », et on ne peut pas en autoriser une seule. Le guide et LISEZ-MOI demandent une photo de l'écran avant tout changement. Seules sorties : signer l'application (payant) ou que l'utilisateur coupe cette protection lui-même ; d'après Microsoft, un Windows à jour permet de la remettre sans réinstaller.
- Si PowerShell est bloqué, tout reste faisable à la main (« Le faire à la main »).
- Essais : `essais/app_connexion.js` (Windows simulé, 33 points), `essais/windows/cable.ps1` + `cable.yml` (câble seul, 5 min, Windows Server 2025 et vrai Windows 11 ARM ; résultats dans `resultats-cable-*`), étapes « Brancher un casque, puis VB-CABLE » et « Ouvrir Discord depuis l'application » de `essais/windows/essai.js` (faux Discord.exe).
- `essais/app_repos.js` : 40 s de silence, le gardien ne touche à rien. Dans `essai.js`, l'oreille qui remplace Discord (Chrome) meurt quand on redémarre le service du son : la rouvrir avec `ecouter()`.
- **Résultats sur de vrais Windows** (Windows Server 2025, 26/12/2026 0 h UTC) : essai complet sans aucun échec ; en plus, sur deux autres machines, 23 changements de sortie chacune, et chaque son au bon endroit à chaque fois (casque seul, câble seul, les deux). Pour refaire ce test répété : variable `CYCLES=8` devant `node pc/essais/windows/essai.js` (seule la partie « câble » tourne alors).
- Jamais essayé : un vrai appel Discord, le casque Logitech et son micro, la fenêtre « Oui » de Windows, exactement Windows 11 avec l'application entière.
- `pc/app/audio.ps1` et `app.asar` livrés = ceux de l'essai Windows (même empreinte, écrite dans `resultat.txt`).
- **Page d'accueil GitHub** (`README.md`, à la racine) : elle porte le lien de téléchargement du zip de la branche `telechargement`. Si le zip change de nom, changer les deux liens et le poids. (Ces liens demandent d'être connecté à GitHub ; ils ne s'essaient pas d'ici.)
- Lien sans connexion : `outils/lien_direct.sh` (1 heure ; zip rangé avec Git LFS dans la branche `telechargement`). Si l'utilisateur écrit « nouveau lien » : lancer ce script et donner le lien avec l'heure de fin (heure de Paris).
- Branches d'essai qui ne servent plus : `diag-son`, `resultats-diag*`, `resultats-windows11`. Les effacer a été refusé depuis cette session (403) ; elles ne gênent pas.

## 2.2.1 (25/12/2026, après-midi UTC) : ce que le vrai Windows a montré
- **VB-CABLE peut s'appeler « Speakers / Haut-parleurs (VB-Audio Virtual Cable) »** au lieu de « CABLE Input » : la 2.2 disait « il manque VB-CABLE ». Voir `VB`, `entreeFil`, `sortieFil` dans src/pc.js ; `node essais/noms_cable.js` vérifie 9 cas. Le câble n'est plus proposé comme micro ni comme casque (boucle).
- Téléchargement des répliques : reprises à 4 s, 15 s et 45 s, puis au retour d'Internet (supprimé en 2.5, il n'y a plus rien à télécharger). C'est une sécurité : sur le vrai Windows, aucun refus constaté (les « 27 manquants » du premier essai étaient des bruitages déjà dans l'application).
- Page : `icones.js` = logos du premier écran, `icones2.js` = la suite, lue après la première image (`SUITE`, `tardifs`, `logosArrives` dans src/app.js). Pads à 0,95 s au lieu de 1,95 s à 1,6 Mbit/s. `essais/web_ouverture.js`.
- Pièces d'or et Sabots refaits à -14 LUFS ; l'ancien fichier gardé sur l'appareil est oublié une fois (`st.refaits`).
- `construire.py` lit tous les scripts d'une page bout à bout : un nom déclaré deux fois arrête la fabrication (c'est arrivé avec `FIL`).
- Essais ajoutés : endurance (page et application, aucune fuite), `web_singe.js` (gestes au hasard).

## Essai sur un vrai Windows (`essais/windows/`, `.github/workflows/windows.yml`)
- À chaque envoi qui touche `pc/app` ou l'essai : fabrication (cache par empreinte), installation, VB-CABLE, écoute de « CABLE Output » par Chrome à la place de Discord, touches avec un autre programme devant, enregistrement, recherche, « Tout vérifier », télécommande, réinstallation, désinstallation. Environ 6 min. Résultats : `git fetch origin resultats-windows`, puis `git show FETCH_HEAD:resultat.txt` et les images.
- Une release GitHub ne peut pas être créée depuis une session Claude (refusé) : le zip se donne dans la conversation.
- Toujours pas essayé : Discord lui-même, casque Logitech, Windows 11 exactement, vrai téléphone.

## Livré le 25/12/2026 (13 h UTC) : 2.2, boutons rapides et « Tout vérifier »
- Demande : chaque bouton au moins 2 fois plus rapide et plus fluide, un moyen de vérifier tous les boutons un par un, version finale. Les corrections suivantes restent en version 2 (2.2.1, etc.), jamais de version 3.
- **Vraie cause de la musique muette** : les vrais appareils jouent à 48 000 Hz ; la réverbération était fabriquée à 44 100 Hz, ce qui arrêtait le programme au premier appui. La 2.1.1 pour PC a aussi ce défaut : ne pas l'utiliser. Essayer toujours avec `HZ=48000` (`scratchpad/hz.js`, `app.sh`).
- **Vos catégories (2.5.1)** : `src/categories.js`. Une catégorie du joueur = un élément de `st.listes` : `{n, c couleur, sg:[sous-catégories], ids:[sons], sub:{id: sous-catégorie}}` (les « listes » d'avant sont reprises telles quelles). `relier()` complète et indexe tout. Un son peut être dans plusieurs catégories. Choisir des sons = `tri` (les pads se cochent au lieu de jouer).
- **Import d'un dossier ou d'un .zip (2.5.1)** : `racine()` enlève le grand dossier qui contient tout, `planifier()` décide qui va où, `importer()` ajoute 3 sons à la fois (2 sur la page), puis remet l'ordre du dossier. Même nom + même poids + même endroit = déjà là. Le zip est lu dans la page, sans bibliothèque (zip64, noms cp850, pas de mot de passe). Un son du joueur garde son fichier (Blob) dans IndexedDB, avec son début `a`, sa fin `z`, son niveau `g` et son poids `to`. Essais : `python3 essais/dossiers.py $S/dossiers 1200`, puis `web_categories 0|1|2` et `app_categories` (PART=0|1).
- Essais (2.5.1) : lancer l'application avec `LC_ALL=C.UTF-8`, sinon les dossiers aux noms accentués ne se lisent pas sous Linux. Sous charge (4 à la fois), `web_verif ordinateur`, `web_logos` et `web_pannes` peuvent dépasser leur limite : les relancer seuls. Les pads se testent en 10 parts (`pads:i:10`).
- L'événement `close` d'une fenêtre arrive APRÈS le code qui suit `close()` : vérifier `open` avant de tout remettre à zéro (sinon une fenêtre rouverte aussitôt perd son contenu).
- Vitesse : le bouton s'enfonce à l'image suivante (`.ap`, `pointerdown` dans app.js), les boutons hors des listes agissent dès que le doigt se pose (`VIFS`, même liste dans style.css avec `touch-action:none`), à la souris TOUS les boutons agissent à l'appui sauf ceux qui effacent et ceux qui exigent un clic entier (`AU_CLIC`), le son se prépare avant que le doigt se relève (`chauffer`, `preparerFond`), listes remplies par morceaux (`ranger`/`poser`), musique lue au fil du téléchargement (`couler`), ambiances tournées pour commencer au bon endroit (`outils/tourner.py`), 64 petits lots au lieu de 25.
- Appuis (app.js) : `agir()` lance le bouton à l'appui ; le clic qui suit est avalé, où qu'il tombe (`dejaFait` = objet neuf à chaque appui, `avale` = jusqu'à quelle heure). Double appui au même endroit en moins de 420 ms alors qu'une fenêtre vient de s'ouvrir ou de se fermer : ignoré (`dernier`, `couche`). « Arrêter » du robot : pris à l'appui, d'après l'endroit touché.
- Mesures à la souris (ordinateur ralenti 2 fois, `SOURIS=1 mesure_doigt.js`) : effet d'un bouton 97-220 ms -> 14-33 ms.
- Mesures (téléphone ralenti 4 fois) : réaction visible 131-420 ms -> 30-48 ms ; musique à 8 Mbit/s : 2,7 s -> 0,1 s. `essais/mesure_doigt.js`, `essais/mesure_reseau.js`.
- « Tout vérifier » : `src/verif.js` (Réglages > Vérification). Étapes dans `ETAPES`, partie Discord dans `PC.verifier` (`src/pc.js`), télécommande dans `tele.essai()`. Tout est muet (`B.fin`, `D.fin`), l'état est remis à la fin, les sons d'essai sont notés dans `sb1v` et nettoyés au lancement suivant. Un nouveau bouton doit être ajouté au robot : `aucun bouton oublié` le signale.
- `essais/serveur.js` remplace les `click()`/`tap()` de Playwright par de vrais appuis (les siens refusent un bouton qui ouvre une fenêtre dès l'appui). Tout d'un coup : `scratchpad/tout_web.sh` et `tout_app.sh`.
- Essais : `web_verif.js telephone|ordinateur`, `web_boutons.js` (vrais appuis, `LARGE=1` pour la souris), `web_pannes.js` (12 pannes exprès), `web_verif_dur.js [cas,cas]` (à lancer seul : la machine chargée le fait échouer), `web_appui.js` (appuis tenus, répétés, doubles, glissés, au doigt et à la souris), `app_verif.js` (`MODE=ok|sanscable|cablemuet|horsligne`), `tele_boutons.js` (`PART=0|1|2|fond`).
- Page : artifact version 1798204281-ebd4 (précédentes 1798201510-4b57 = 2.2 de 12 h, 1798195248-6262 = 2.1.2). Les lots portent maintenant un nom tiré de leur contenu (`lots/00-6dc86d.mp3`). 206 fichiers en ligne. `sons/lot00` à `lot18` servent aux 482 répliques archivées : à garder.
- PC : `dist/Ma-soundboard-Windows-v2.2.zip`. Version précédente gardée : 2.1.1 (défaut à 48 000 Hz, source dans scratchpad/src211).
- Openverse et Wikimedia répondent 429 depuis ce poste (adresse partagée) : recherche jamais essayée en vrai sur ces deux sites. MyInstants et VB-CABLE : essayés.

## Livré le 25/12/2026 (10 h UTC) : 2.1.1, musique de fond réparée
- Panne signalée sur le téléphone (Android) : aucun son au clic, pause et Stop sans effet. Cause : le navigateur refuse `play()` quand il arrive plus de 5 s après l'appui (fin du téléchargement) ; les ambiances continuaient, donc pause semblait inversée ; Stop ne coupait que les sons.
- Réparation (`src/fond.js`) : lecteurs débloqués au premier geste (`debloquer`), relais par le moteur des sons (`Tampon`, `F.secours`) si le lecteur refuse, se fige, reste muet ou refuse le fichier (`surveiller`), progression visible, deuxième appui sans effet pendant le chargement (`patience`), ancien téléchargement coupé, échec réseau : la musique d'avant continue. Stop = `toutArreter()` (sons + musique).
- PC : `dist/Ma-soundboard-Windows-v2.1.1.zip`. Version précédente gardée : 2.1 (source dans scratchpad/src21). Page : artifact 1798193893-2b90 (précédente 1798156792-0010).
- Guide : `python3 outils/guide.py` -> `dist/Guide-Ma-soundboard.pdf` (réduit ensuite avec pikepdf). Envoyé par mail à l'adresse Gmail connectée de l'utilisateur (celle dictée avait une faute).
- Essais ajoutés : `web_lent.js [rapide lent refuse muet fige erreur]` et `web_coupe.js` (appel, perte d'Internet, enchaînement).
- Piège : ne jamais lancer `asar extract-file` dans ce dossier (écrase `package.json`).

## Livré le 25/12/2026 (0 h UTC) : 2.1, un logo partout
- Demande : le même style de logo que la Musique de fond sur chaque son de la Soundboard, et choisir un logo (grande bibliothèque par catégorie) quand on ajoute un son.
- PC : `dist/Ma-soundboard-Windows-v2.1.zip` (installateur NSIS + LISEZ-MOI). Version précédente gardée : 2.0 (source dans scratchpad/v20).
- Page : artifact version 1798156792-0010 (privée). 166 fichiers. Précédente : 1798152914-d3fe (2.0).
- Bibliothèque : `outils/logos.py` (1287 logos, 17 catégories, noms et mots français) -> `src/icones.js` (503 au départ) et `src/logos.json` (tout, lu à la demande). Logos des répliques : `outils/logos_sons.json`. Fenêtre : `src/logos.js`.
- Choix gardés dans `sb1` (`icos`, `cols`) ; dessins absents du départ dans `sb1l`.

## Construire
1. `python3 outils/catalogue.py` (choix des sons, musiques, ambiances, scènes, crédits) → `src/donnees_pc.js`, `src/donnees_web.js`, `archives.json`. `python3 outils/archives_web.py` refait seul les lots d'archives de la page.
2. `python3 outils/construire.py` → `app/` (PC, Opus) et `/home/user/soundboard/` (page, MP3 ; sons réunis dans `lots/`). Ajoute les espaces insécables.
3. `outils/paquet.sh` (5 min, à lancer en arrière-plan) → dossier Windows, installateur, zip. `outils/paquet.sh dossier` pour le dossier seul.
4. Page : `list_files`, puis publier d'abord l'audio (64 Mio et 256 chemins au plus par envoi, ajouts et retraits compris ; 256 Mio au plus pour la page entière), `index.html` en dernier. `v2/` et `sons/` hors `sons/a*` ne se publient pas.

## Essais (dossier `essais/`)
- Page : `node essais/web_fonctions.js`, `web_fond.js`, `web_recherche.js`, `web_logos.js`, `web_vues.js 0` et `1`, `web_csp.js`, `web_lent.js`, `web_coupe.js`, `web_sons.js <sons|mus|amb|scenes> i n`.
- Application (Linux) : `xvfb-run -a npx electron --no-sandbox essais/app_*.js` (APP = chemin de main.js dans le paquet) ; `app_sons.js` avec QUOI, I, N ; `app_internet.js` = vrais sites ; `ancien.js` puis `app_migration.js` (1.9), `ancien20.js` puis `app_de20.js` (2.0) avec PROFIL ; `app_doux.js` avec NOMS pour les sons qui commencent doucement. Sous Wine, créer d'abord l'ancien profil sous Linux.
- Moteur Windows : `essais/wine.sh <essai>` (Wine 9, fenêtre cachée : Wine ne sait pas l'afficher). Un seul à la fois si l'essai touche aux raccourcis. « fenêtre au-dessus » y échoue toujours (fenêtre cachée).

## Outils
- scratchpad/mod : reconnaissance vocale (parakeet v3), détecteur de sons (CED), voix de synthèse (piper, kokoro), DNSMOS.

## Décisions v2 (24/12)
- Bruitages : Sonniss GDC (utilisation libre, pas de revente telle quelle) via FoundryVTT-Game-Audio-Bundle-1..4 (commits dans scratchpad/bib/bund.txt), mesures bib/me_son?.json, étiquettes oreilles/o_son?.json ; voir avec `python3 bib/vue.py son 0 130`.
- Ambiances : bib/amb.json (Moodist = licence Pixabay/CC0, Blanket, RPGSoundscape), mesures bib/me_amb?.json, étiquettes oreilles/o_amb?.json (`vue.py amb 0 90`).
- MyInstants : bib/mic.json, étiquettes o_mic?.json (`vmic.py`).
- Boucles : MP3 avec bourrage circulaire (P/2 de chaque côté), loopStart=P/2, loopEnd=P/2+longueur.
- Musique : fondu entre morceaux, humeur = liste ; Kevin MacLeod CC BY 4.0 => crédits obligatoires dans la page et l'appli.

## Outils (25/12, après la livraison de la 2.2 ; rien n'a changé dans src/ depuis)
- Passés sur la 2.2 : ESLint, TypeScript, npm audit, Electronegativity (aucun vrai défaut), Lighthouse (accessibilité 100), ffmpeg ebur128 (254 sons sur 256 à -14 LUFS ; plus faibles : Pièces d'or -19,9, Sabots -17,4), `essais/app_conso.js` (0,5 % du processeur au repos, 2 % avec une scène).
- À faire en 2.2.x : `icones.js` = 174 Ko sur 252 Ko compressés avant le premier affichage ; le couper en deux (premier écran, puis le reste). `essais/mesure_ouverture.js` : pads à 1,9 s à 1,6 Mbit/s, 0,7 s à 8 Mbit/s.
- Écrits, arrêtés par l'utilisateur avant la fin, donc sans résultat : `essais/web_endurance.js`, `essais/app_endurance.js`.
- L'utilisateur veut me brancher des outils : GitHub (Windows loué, dépôt privé ; gratuit 12 $/mois soit 1200 min Windows, bloqué sans carte bancaire), extensions Design et frontend-design (carte montrée), Claude sur son PC au retour.
