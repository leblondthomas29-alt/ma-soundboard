# Les mèmes : python3 outils/memes.py [--garder]  puis  python3 outils/construire.py
# Chaque ligne : nom court | nom affiché | d'où il vient ou année | logo | fichier sur MyInstants | [début-fin, en secondes, pour n'en garder qu'un bout]
# Le PC télécharge chaque son lui-même sur MyInstants ; la page reçoit le bout utile dans web/v2. Les plus connus sont en premier dans chaque groupe.
import json,os,re,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
ICI=os.path.dirname(os.path.abspath(__file__));P=os.path.dirname(ICI);sys.path.insert(0,ICI)
from mesure import mesure
MI='https://www.myinstants.com/media/sounds/';WEB=P+'/../web/';TMP=os.environ.get('MEMES_TMP','/tmp/memes');FONDU=.35
MEMES='''
@Français
ah|Ah !|Denis Brogniart, 2010|surprised|denis-brogniart-ah-original
cest-vrai|C'est vrai ?|2026|awareness|cest-vrai_tNRnaW4
ta-gueule|Ta gueule !|Homer Simpson|donut|ta-gueule_6iavH8Q
projet|Parce que c'est notre projet !|Macron, 2016|shouting|macron_projet_final
for-sure|For sure|Macron, 2026|sunglasses|macron-for-sure
quoicoubeh|Quoicoubeh|2023|prank-glasses|quoicoubeh
crampte|Vous avez les cramptés ?|2023|liar|les-cramptes
apanyan|Apanyan|2023|imp-laugh|apanya_uhADVCk
feur|Feur|2021|comb|feur
issou|Issou|El Risitas, 2014|cheerful|issou_final
cheh|Cheh !|Maskey, 2017|pointing|maskey-cheh
fait-beaucoup|Ça fait beaucoup, là, non ?|Mister V, 2020|uncertainty|encore-ca-fait-beaucoup-la-non-mister-v_Hj9WZo6
pas-souffrir|Je suis pas venue ici pour souffrir, ok ?|2017|despair|souffrir-ok
va-pleurer|Va pleurer|2026|tearing|va-pleurerr-ideecreuse
va-dormir|Va dormir, là !|2026|person-in-bed|va-dormir-la
ouvre-la-porte|Ouvre la porte !|2026|door|ouvre-la-porte_zh7LC2P
mbappe|Dictator Mbappé|2026|laurel-crown|dictator-mbappe
courgette|MC Courgette|2026|old-microphone|mc-courgette
french-meme|French meme|2025|accordion|french-meme-song|0-10
wesh-alors|Wesh alors !|Jul, 2015|spock-hand|jul-wesh-alors
hors-de-ma-vue|Tu hors de ma vue|Wejdene, 2020|sight-disabled|el-famoso-tu-hors-de-ma-vue
pavard|Second poteau, Pavard !|Coupe du monde 2018|goal-keeper|second-poteau-pavard-tf1-france-argentine-world-cup-2018
zinedine|Pas ça, Zinédine !|Coupe du monde 2006|soccer-ball|pas-ca-zinedine
sentence|Et leur sentence est irrévocable|Koh-Lanta|torch|sentence-irrevocable
boule-noire|Boule noire|Motus|eight-ball|motus-boule-noire
buzzer|Buzzer|Questions pour un champion|button-finger|buzzer-question-pour-un-champion
fort-boyard|Fort Boyard|Générique|watchtower|fortboyardtheme|0-11
pere-fouras|Rire du Père Fouras|Fort Boyard|wizard-face|rire-pere-fouras
pas-sorcier|C'est pas sorcier|Générique|truck|cest-pas-sorcier_U049J5o|0-10
compowder|Compowder|Totally Spies, 2002|lipstick|totally-spies-compowder-soundyouzik
duel|C'est l'heure du duel !|Yu-Gi-Oh!|card-joker|yu-gi-oh-cest-lheure-du-duel-vf
passerez-pas|Vous ne passerez pas !|Gandalf, 2001|wizard-staff|vous-ne-passerez-pas
situation|Bonne ou mauvaise situation|Otis, 2002|egyptian-pyramids|bonne-ou-mauvaise-situation
philippe|Philippe ! Je sais où tu te caches !|Hitman le Cobra|hidden|hitman-le-cobra-philippe-je-sais-ou-tu-te-caches|0-2.95
cest-francais|Pas mal, non ? C'est français|La Classe américaine|france|pas-mal-non-cest-francais
patron|C'est qui le patron ?|Cauchemar en cuisine|chef-toque|cauchemar-en-cuisine-cest-qui-le-patron-cest-moi-philippe-etchebest
casse-toi|Casse-toi, pauvre con !|Sarkozy, 2008|slap|casse-toi-pauvre-con-sarko|9.4-14.37
indignite|Quelle indignité !|Sarkozy, 2017|injustice|quelle-indignite
fumez|Mais vous fumez, monsieur ?|Sarkozy|cigarette|mais-vous-fumez-monsieur
taisez-vous|Taisez-vous !|Finkielkraut, 2013|mute|taisez-vous
sardoche|Mais c'était sûr, en fait !|Sardoche, 2019|enrage|mais-cetait-sur-en-fait-cetait-sur-sardoche
coup-de-bol|Ça, c'est un sacré coup de bol !|Joueur du Grenier|clover|ca-cest-un-sacre-coup-de-bol
un-non|Et c'est un non !|Joueur du Grenier|cross-mark|et-cest-un-non
blague-valide|La blague est valide|Joueur du Grenier|check-mark|avant-la-blague-est-valide
cest-la-fete|C'est la fête !|Joueur du Grenier|party-popper|cest_la_fete_jdg
nul|Bah alors, on est nul ?||thumb-down|bah-alors-on-est-nul|0-3.5
greg|Ouais, c'est Greg||rotary-phone|ouais-cest-greg
allo|Allô, tu fais quoi ?||vibrating-smartphone|allo-tu-fais-quoi
ptdr|Ptdr, t ki ?||delighted|ptdr-t-ki
honteux|C'est honteux !||embrassed-energy|honteux_ACACNOH
peter|Ça va péter !||dynamite|ca-va-peter_nR3IwZJ
tuile|Une tuile !||brick-pile|une-tuileeeeeeee
chips|Oh, des chips !||chips-bag|oh-des-chips|5-8.89
chocapic|Et paf ! Ça fait des Chocapic||milk-carton|videoplayback_IVc4zVN
petit-beurre|Petit beurre||cookie|petit-beurre_BFsh7j8
couscous|Couscous merguez||sausages-ribbon|couscous-merguez
petit-poney|Petit poney||horse-head|petit-poney-sound-css|0-12.2
chenille|Une chenille||caterpillar|une-chenille
leboeuf|Salut, c'est Frank Leboeuf||bull|frank-leboeuf
sncf|SNCF|Annonce en gare|steam-locomotive|sncf-france-jingle
spas-12|Spas 12||shotgun|spas-12_l3MBYEj
@2021 à 2026
67|67|2025|basketball-ball|67_SQlv2Xv
rizz|Rizz|2023|smitten|rizz-sound-effect
pipe|Tuyau en métal|2023|pipes|metal-pipe-clang
fahhh|Fahhh|2025|screaming|fahhh_KcgAXfs
get-out|Get out !|Tuco, 2024|exit-door|tuco-get-out
spider-man|Spider-Man|2022|spider-mask|spiderman-meme-song|0-8.6
among-us|Among Us|2021|astronaut-helmet|among-us-role-reveal-sound
emotional|Emotional damage !|2022|broken-heart|emotional-damage-meme
dexter|Dexter|2025|dripping-knife|dexter-meme
huss|Huss huss huss|2026|music-spell|huss-huss-huss_LEJDb5h
jupiter|Jupiter Incident 2011|CaseOh, 2026|ringed-planet|2011-jupiter-incident-caseoh-audio
verity|It's me, it's Verity|2026|dress|hey-its-me-its-verity
kwebbelkop|Rire de Kwebbelkop|2026|gluttonous-smile|kwebbelkop-laugh
skeleton|Skeleton banging shield|2026|skeleton|skeleton-with-shield
tung-tung|Tung Tung Tung Sahur|2025|wood-club|tung-tung-sahur
tralalero|Tralalero Tralala|2025|shark-jaws|tralalero-tra-la-la
ballerina|Ballerina Cappuccina|2025|coffee-cup|ballerina-cappuccina|0-4.75
patapim|Brr Brr Patapim|2025|ent-mouth|brr-brr-patapim|0-2.95
bananini|Chimpanzini Bananini|2025|monkey|chimpanzini-bananini_UIisnEp
aura|Aura farming|2025|canoe|aura-farming|0-7.6
jet2|Nothing beats a Jet2 holiday|2025|commercial-airplane|nothing-beats-a-jet2-holiday_IeBO1Mr
garmin|OK Garmin, video speichern|2025|watch|ok-garmin-video-speichern_2fPL6RS
chicken-jockey|Chicken jockey !|Minecraft, 2025|chicken|chicken-jockey
oiia|OIIA|Le chat qui tourne, 2025|whirlwind|oiia-oiia-sound
monday|Monday left me broken|2025|calendar|monday-left-me-broken|0.35-6.8
huh|Huh ?|Le chat surpris, 2024|schrodingers-cat-alive|huh-cat-meme
happy-cat|Happy happy happy|Le chat content, 2023|hollow-cat|happy-happy-happy-cat
sad-cat|Le chat triste|Miaou miaou, 2023|tear-tracks|sad-meow-song|0-9.5
banana-cat|Le chat banane pleure|2023|banana-peeled|banana-cat-crying
maxwell|Maxwell the cat|2022|spinning-top|maxwell-the-cat-theme|0-9
chipi|Chipi chipi chapa chapa|2023|paw-print|chipi-chipi-chapa-chapa|0-11.3
oi-oi|Oi oi oi, a eye eye|2024|eyeball|oi-oi-oe-oi-a-eye-eye
chill-guy|Chill guy|2024|labrador-head|chill-guy-song
demure|Very demure|2024|lotus-flower|very-demure_eEA6TVW
erm-sigma|Erm, what the sigma?|2024|spectacles|erm-what-the-sigma_su7GnzC
gambling|Let's go gambling!|2024|slot-machine|lets-go-gambling-aw-dang-it
low-taper|Low taper fade|Ninja, 2024|scissors|imagine-if-ninja-got-a-low-taper-fade|0.9-4.9
pedro|Pedro, Pedro|Le raton laveur, 2024|compact-disc|raccoon-pedro
apt|APT.|Rosé et Bruno Mars, 2024|modern-city|apt
what-is-that|What is that?|CaseOh, 2024|spyglass|what-is-that-caseoh
skibidi|Skibidi Toilet|2023|plunger|skibidi-toilet
gigachad|Gigachad|2022|strong-man|gigachad-theme-music|0-11
smurf-cat|We live, we love, we lie|2023|mushroom|we-live-we-love-we-lie
side-eye|Bombastic side eye|2023|suspicious|bombastic-side-eye
bad-to-the-bone|Bad to the bone|2023|crossed-bones|bad-to-the-bone-meme
fein|Fein|2023|flame|fein-fein-fein-fein|0-6.5
pluh|Pluh|2023|bubbles|pluh
samsung|Réveil Samsung|2023|alarm-clock|samsung-bass-boosted-alarm|0-9
apple-pay|Apple Pay|2023|pay-money|applepay
discord|Notification Discord||envelope|discord-notification
discord-arrivee|Arrivée sur Discord||entry-door|yt1s_nYWSz5R
credit|-999 social credit|2021|id-card|999-social-credit-siren
dun-dun-dun|Dun dun dun !|2022|drama-masks|dun-dun-dun-sound-effect-brass_8nFBccR
one-piece|The One Piece is real!|2022|open-treasure-chest|the-one-piece-is-real-can-we-get-much-higher|0-10
ankara|Ankara Messi|2022|soccer-kick|ankara-messi-best-sound|5.6-12.9
auugh|Auuugh|2022|night-sleep|auuuuuuugh
ben|Talking Ben : No|2022|cancel|talking-ben-no
subway-surfers|Subway Surfers|2022|skateboard|subway-surfers|0-8
okay-lets-go|Okay, let's go!||thumb-up|meme-okay-lets-go
siuuu|Siuuu !|Ronaldo, 2021|jump-across|ronaldo-siuu
bing-chilling|Bing chilling|2021|ice-cream-cone|bing-chilling_fcdGgUc
among-drip|Among Us drip|2021|necklace|record-online-voice-recorder_kIwejRI|0-10.8
goku-drip|Goku drip|2021|t-shirt|drip-goku-meme-song-original-dragon-ball-super-music-clash-of-gods-in-description
dog-doin|What da dog doin?|2021|sitting-dog|yt1s_wU4BGgD
trolling|We do a little trolling|2021|troll|we-do-a-little-trolling_80cJgd9
oh-no|Oh no, oh no, oh no no no|2021|terror|oh-no-no-no-tik-tok-song-sound-effect|0-9
@2010 à 2020
vine-boom|Vine boom|2014|sonic-boom|vine-boom
bruh|Bruh|2014|nothing-to-say|movie_1
wow|Anime wow|2015|sparkles|anime-wow-sound-effect
oof|Oof|Roblox, 2016|knocked-out-stars|roblox-death-sound_1
to-be-continued|To be continued|2016|fast-arrow|untitled_1071
fbi|FBI, open up!|2018|police-officer-head|fbi-open-up-sfx
illuminati|Illuminati confirmed|X-Files, 2014|all-seeing-eye|x-files-theme-song-copy_dLYAyUk
triste-violon|Violon triste|2014|violin|meme-violin-sad-violin
moments-later|A few moments later|Bob l'éponge, 2015|hourglass|a-few-moments-later-sponge-bob-sfx-fun
directed-by|Directed by Robert B. Weide|2017|clapperboard|directed-by-robert-b_voI2Z4T
coffin-dance|Coffin Dance|2020|coffin|y2mate-mp3cut_sRzY6rh
emergency|Réunion d'urgence|Among Us, 2020|siren|emergency-meeting
bonk|Bonk !|2020|baseball-bat|bonk_7zPAD7C
wasted|Wasted|GTA V, 2013|half-dead|gta-v-death-sound-effect-102
run|Run !|2014|sprint|run-vine-sound-effect
oh-no-no-no|Oh no no no !|Le rire, 2017|morbid-humour|oh-no-no-no-no-laugh
yeah-boi|Yeah boiii|2016|lungs|yeah-boiii-i-i-i
john-cena|John Cena|2015|muscle-up|and-his-name-is-john-cena-1_3
nyan-cat|Nyan Cat|2011|cat|nyan-cat_1|0-8
trololo|Trololo|2010|mustache|trollolol.swf
double-rainbow|Double rainbow|2010|rainbow-star|double_rainbow
fus-ro-dah|Fus Ro Dah !|Skyrim, 2011|sonic-shout|skyrim-fus-ro-dah-short
gangnam|Gangnam Style|2012|horseshoe|psy-gangnam-style-1|0-8
harlem|Harlem Shake|2013|full-motorcycle-helmet|the-harlem-shake|11.6-23
fox|What does the fox say?|2013|fox-head|fox-say
goat|Chèvre qui hurle|2013|goat|screaming-goat
airhorn|Airhorn|MLG, 2014|vuvuzelas|airhorn
triple|Oh baby, a triple!|MLG, 2014|bullseye|oh-baby-a-triple
wombo|Happy feet! Wombo combo!|MLG, 2014|punch-blast|wombo-combo-mlg-sound|0-3.8
damn-son|Damn son, where'd you find this?|MLG, 2014|magnifying-glass|damn-son-whered-you-find-this
turn-down|Turn down for what|2014|speaker|turn-down-for-what
thug-life|Thug life|2014|cigar|thug-life-snoopdoggg|0-9.8
bite-of-87|Was that the bite of '87?|2014|bestial-fangs|was-that-the-bite-of-87-markiplier-original-video-clip-sound-clip
fnaf|Cri FNAF|2014|bear-face|five-nights-at-freddys-full-scream-sound_2
yeet|Yeet !|2014|human-cannonball|yeet-sound-effect
deez-nuts|Deez nuts|2015|peanut|deez-nuts-got-eem-original-vine-mp3cut
always-lying|Why you always lying|2015|two-shadows|why-you-always-lying-original
darude|Sandstorm|Darude, 2015|tornado|sandstorm_A5mb2az|0-8
what-are-those|What are those?!|2015|running-shoe|what-are-those-sound
time-to-stop|It's time to stop!|2015|stopwatch|its-time-to-stop
another-one|Another one|DJ Khaled, 2015|key|another-one_dPvHt2Z
skull-trumpet|Skull trumpet|Doot doot, 2015|trumpet|skull-trumpet_XNDN4Ww
metal-gear|Alerte !|Metal Gear Solid, 2015|cardboard-box|metal-gear-solid-alert-sound-effect
megalovania|Megalovania|Undertale, 2015|skeleton-inside|megalovania|0-8
darkness|Hello darkness, my old friend|2016|night-sky|hello-darkness-my-old-friend-short
wednesday|It is Wednesday, my dudes|2016|toad-teeth|it-is-wednesday-my-dudes-vine
number-one|We are number one|2016|podium|lazytown-we-are-number-one-music-video
ppap|Pen Pineapple Apple Pen|2016|pineapple|ppap
hello-there|Hello there|Obi-Wan, 2016|light-sabers|obi-wan-hello-there
villager|Villageois|Minecraft|emerald|minecraft-villager-sound-effect
creeper|Creeper|Minecraft|time-bomb|creeper
spaghet|Somebody toucha my spaghet!|2017|noodles|somebody-toucha-my-spaghet_okRI0B5
all-star|All Star|Shrek, 2017|ogre|all-star-trimmed
quick-maths|Quick maths|Big Shaq, 2017|abacus|2plus2is4
shooting-stars|Shooting Stars|2017|falling-star|untitled-1_qPskhfn
nani|Nani ?!|2017|japan|nani_-meme-sound-effect-su0k4q3yrfw-mp3cut
running|Why are you running?|2018|dodge|why-are-you-running-sound-effect-hd_2yraBjq
gnomed|You've been gnomed|2018|bad-gnome|media_GsOvBYj|3.8-15.36
crab-rave|Crab Rave|2018|crab|crab-rave_U13Q05e
default-dance|Danse Fortnite|2018|acrobatic|fortnite-dance-moves-emote-music-tv9iv8cxmo0-1
mission-failed|Mission failed|Call of Duty, 2018|broken-shield|mission-failed-well-get-em-next-time-sound-effect-zxhixnbk
yoda|Mort de Yoda|Lego Star Wars, 2018|goblin-head|lego-yoda-death-sound-effect
ok-boomer|OK boomer|2019|rocking-chair|ok-boomer_5ykynxR
giorno|Giorno's Theme|JoJo, 2019|piano-keys|jojos-golden-wind|6.9-17
dame-da-ne|Dame da ne|Yakuza, 2020|booze|dame-da-ne
nope|Nope !|2010|interdiction|nope-tf2
nuke|Tactical nuke incoming|2010|mushroom-cloud|tactical-nuke
surprise|Surprise !|Doakes, 2013|boxing-glove-surprise|surprise-mother-fxker
@2000 à 2009
rickroll|Rickroll|2007|microphone|rick-roll_B9ZrDk1
here-we-go-again|Ah shit, here we go again|GTA San Andreas, 2004|cycling|gta-san-andreas-ah-shit-here-we-go-again
mission-reussie|Mission réussie|GTA San Andreas, 2004|podium-winner|gta-san-andreas-mission-complete-sound-hq
wizz|Wizz|MSN, 2005|chat-bubble|msn-wizz
xp-demarrage|Windows XP : démarrage|2001|laptop|windows-xp-startup
xp-arret|Windows XP : arrêt|2001|power-button|preview_4
xp-erreur|Windows XP : erreur|2001|hazard-sign|erro_5kzwjlL
modem|Modem 56k|Années 2000|wifi-router|modem-dial-up-short
nokia|Sonnerie Nokia|Années 2000|battery-100|1994-nokia-ringtone
crazy-frog|Crazy Frog|2005|frog|crazy-frog-ding-di-di-di-ding-ding
undertaker|Cloche de l'Undertaker||ringing-bell|undertakers-bell_2UwFCIe
crickets|Grillons (gros silence)||cricket|awkward-silence-crickets-chirping-meme
law-order|Dun dun|New York, police judiciaire|police-badge|dun_dun_1
trombone-triste|Trombone triste||trombone|sadtrombone.swf
careless|Careless Whisper||saxophone|careless_whispers|0-10.4
leeroy|Leeroy Jenkins !|World of Warcraft, 2005|rally-the-troops|leroy.swf
isengard|Taking the hobbits to Isengard|2005|hobbit-dwelling|theyre-taking-the-hobbits-to-isengard-original-scenemp3
dramatic|Dramatic Chipmunk|2007|squirrel|dramatic.swf
sparta|This is Sparta!|2007|spartan-helmet|thisissparta.swf
over-9000|It's over 9000!|Dragon Ball Z, 2006|power-lightning|over9000.swf
kamehameha|Kamehameha !|Dragon Ball Z|dragon-balls|kamehameha.swf
lazer|I'm a firin' mah lazer!|2006|ray-gun|ima-firin-mah-lazer
trap|It's a trap!|Star Wars|wolf-trap|its-a-trap-clean
all-your-base|All your base are belong to us|2000|spaceship|allbase|0-7.2
wazzup|Wazzup !|2000|tongue|wazzupp_RlYHPEn
hamster|Hamster Dance|2000|mouse|hamster-dance
ps2|PlayStation 2|2000|gamepad|ps2_start_up
gamecube|GameCube|2001|game-console|gamecube-startup
badger|Badger, badger|2003|mushrooms|badgers_1|0-9.6
peanut-butter|Peanut Butter Jelly Time|2002|banana|peanut-butter-jelly-time-clip
numa-numa|Numa Numa|2004|sing|numa_numa
schnappi|Schnappi|2004|croc-jaws|schni-schna-schnappi
caramelldansen|Caramelldansen|2006|wrapped-sweet|caramelldansen-hd|0-9
ievan-polkka|Ievan Polkka|2006|leek|ievan-polkka|0-8.6
keyboard-cat|Keyboard Cat|2007|musical-keyboard|keyboardcat|0-11
chocolate-rain|Chocolate Rain|2007|chocolate-bar|cr|10.4-16.2
fire-in-the-hole|Fire in the hole!|Counter-Strike, 2000|fire-bomb|counter-strike-jingle-cs-radio-fire-in-the-hole
monster-kill|Monster kill|Unreal Tournament|crowned-skull|unreal-tournament-monster-kill-sound
zelda|Secret trouvé|Zelda|triforce|ocarina-of-time-secret
mario|It's-a me, Mario!||spotted-mushroom|its-me-mario
pokemon|Centre Pokémon||healing|pkmncenter
skype|Skype|2003|headphones|old-skype-ringtone-hq|0-6.6
what-is-love|What is love|Années 2000|hearts|jim-carrey-head-dance-song-what-is-love-audiotrimmer
tunak|Tunak Tunak Tun|Années 2000|tambourine|tunak-tunak-tun|0-9
benny-hill|Benny Hill|Course-poursuite|run|the-benny-hill-show-theme-short-sound-clip-and-quote-hark|0-10
wilhelm|Cri de Wilhelm|Cinéma|falling|wilhelmscream
dingo|Cri de Dingo|Disney|fall-down|goofy-yelling
hallelujah|Hallelujah !||angel-wings|hallelujahshort.swf
'''
def lignes():
    g=''
    for l in MEMES.strip().split('\n'):
        if l[0]=='@':g=l[1:];continue
        x=l.split('|');c=[float(t) for t in x[5].split('-')] if len(x)>5 else None;yield dict(id='b-m-'+x[0],f='m-'+x[0]+'.mp3',nom=x[1],qui=x[2],ico=x[3],src=x[4],g=g,c=c)
def un(m):
    p=f"{TMP}/{m['f']}";w=WEB+'v2/'+m['f']
    if not os.path.exists(p) or os.path.getsize(p)<800:subprocess.run(['curl','-sfL','-m','30','-A','Mozilla/5.0','-o',p,MI+m['src']+'.mp3'],check=True)
    r=mesure(p,*(m['c'] or ()));g,a,b,D,l=r;b=min(b,D);c=bool(m['c']) and b<D-.05
    if '--garder' not in sys.argv or not os.path.exists(w):
        # La page : seulement le bout utile, une voie, avec une fin adoucie s'il est coupé
        subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-vn','-ac','1','-ar','44100','-af',f'atrim={a}:{b},asetpts=PTS-STARTPTS'+(f',afade=t=out:st={b-a-FONDU:.3f}:d={FONDU}' if c else ''),'-c:a','libmp3lame','-q:a','5','-map_metadata','-1',w],check=True)
    k=mesure(w);e=[m['id'],m['nom'],'Mèmes',m['g'],None,0,m['qui']];f=[FONDU] if c else []
    return e[:4]+[MI+m['src']+'.mp3']+e[5:]+[g,a,round(b,2),m['ico']]+f,e[:4]+['v2/'+m['f']]+e[5:]+[k[0],k[1],k[2],m['ico']],r,k
def poser(p,l):   # remplace les mèmes dans la liste des sons, sans toucher au reste
    s=open(p).read();m=re.search(r'^sons:\[\n(.*?)\n\]',s,re.S|re.M);v=[json.loads(x.rstrip(',')) for x in m.group(1).split('\n')];anciens=[e for e in v if e[2]=='Mèmes' and not e[0].startswith('b-m-')]
    for e in anciens:e[3]='Français'
    n=[e for e in l if e[3]=='Français'];n=n[:8]+anciens+n[8:]+[e for e in l if e[3]!='Français'];v=[e for e in v if e[2]!='Mèmes']+n;assert len({e[0] for e in v})==len(v)
    open(p,'w').write(s[:m.start(1)]+',\n'.join(json.dumps(e,ensure_ascii=False,separators=(',',':')) for e in v)+s[m.end(1):]);return v
def main():
    os.makedirs(TMP,exist_ok=True);L=list(lignes());assert len({m['id'] for m in L})==len(L)
    for f in os.listdir(WEB+'v2'):
        if f.startswith('m-') and f not in {m['f'] for m in L}:os.remove(WEB+'v2/'+f)
    with ThreadPoolExecutor(4) as ex:R=list(ex.map(un,L))
    poser(P+'/src/donnees_pc.js',[r[0] for r in R]);poser(P+'/src/donnees_web.js',[r[1] for r in R])
    # Logos affichés au départ : ceux de tout le catalogue
    from logos import ecrire,LOGOS
    t=open(P+'/src/donnees_pc.js').read()+open(P+'/app/archives.json').read();tous={x[0] for x in LOGOS};dep=set(re.findall(r'"([a-z0-9-]+)":"',open(P+'/src/icones.js').read()));ecrire({i for i in tous if f'"{i}"' in t}|{i for i in dep if f'"{i}"' in t}|{'musical-notes'})
    print(len(L),'mèmes,',round(sum(os.path.getsize(WEB+'v2/'+m['f']) for m in L)/1e6,1),'Mo pour la page,',round(sum(os.path.getsize(f"{TMP}/{m['f']}") for m in L)/1e6,1),'Mo sur le PC')
    for m,(_,_,r,k) in zip(L,R):
        if r[2]-r[1]>12.5 or r[2]-r[1]<.25 or r[0]>14 or r[4]<-34 or abs((k[2]-k[1])-(r[2]-r[1]))>.45:print('  à regarder :',m['id'],m['nom'],'| PC',r,'| page',k)
if __name__=='__main__':main()
