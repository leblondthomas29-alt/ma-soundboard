# Construit le catalogue (sons, ambiances, musiques, scènes, icônes) et range les fichiers audio pour le PC et le web.
# python3 outils/catalogue.py        -> src/donnees_pc.js, src/donnees_web.js, archives, dossiers audio
import json,os,re,shutil,subprocess,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor
from scipy.signal import lfilter
ICI=os.path.dirname(os.path.abspath(__file__));P=os.path.dirname(ICI);sys.path.insert(0,ICI)
from kaa_choix import G,NOMS
import mus,amb
from logos import LOGOS,ecrire as ecrire_logos
LS=json.load(open(ICI+'/logos_sons.json'))   # logo de chaque réplique
B='/tmp/claude-0/s/030500048425/scratchpad/';WEB='/home/user/soundboard/';SR=44100
K=json.load(open(B+'kaa2.json'));MIC={x['id']:x for x in json.load(open(B+'bib/mic.json'))};OLD={x[0]:x for x in json.load(open(P+'/sons.json'))};LOTS=json.load(open(P+'/lots.json'))
MI='https://www.myinstants.com/media/sounds/'
# Bruitages : id, nom, icône, source (s: fabriqué, o: ancien son gardé, m: nouveau son MyInstants), [début, fin]
BR={
'Arrivée du roi':[('b-bq-fanfare','Fanfare du château','trumpet-flag','o'),('b-bq-royal-bugle-fanfare','Fanfare royale','bugle-call','o'),('b-bq-trompeta-medieval','Trompette','trumpet','o'),('b-s-roulement','Roulement de tambour','drum','m:roulement-snare-drumroll'),('b-s-tambours','Tambours','drum-kit','s:tambours'),('b-bq-asian-gong','Gong','gong','o'),('b-bq-church-bell-ringing-sound-fx','Cloche','ringing-bell','o'),('b-bq-door-knock-sound_TBbtlYE','On frappe à la porte','door-ring-handle','o'),('b-s-grande-porte','La grande porte','closed-doors','s:grande-porte'),('b-s-porte-grince','Porte qui grince','entry-door','s:porte-ferme'),('b-s-marche','Marche des gardes','boot-prints','s:marche-gardes'),('b-s-cheval','Cheval','horse-head','s:cheval2'),('b-s-sabots','Sabots','horseshoe','s:sabots')],
'À table':[('b-s-trinque','On trinque','glass-celebration','s:trinque'),('b-s-bouchon','Bouchon','champagne-cork','s:bouchon'),('b-s-verser','Verser le vin','wine-bottle','s:verser-vin'),('b-bq-gulp-gulp-drinking','Boire','drinking','o'),('b-bq-manger','Manger','chicken-leg','o'),('b-bq-vaisselle','Vaisselle','knife-fork','o'),('b-s-couverts','Couverts','fork-knife-spoon','s:couverts'),('b-s-rot','Rot','bad-breath','s:rot2'),('b-s-gros-rot','Gros rot','wind-slap','s:gros-rot'),('b-s-ventre','Ventre qui gargouille','stomach','m:faim-hands-rock-stomachgrowl'),('b-s-ronfle','Ronflement','sleepy','m:ronfle-snoring-1'),('b-bq-glass-breaking-soundbible','Assiette cassée','broken-pottery','o'),('b-bq-broken-glass-sound-effect-high-quality','Verre brisé','shattered-glass','o'),('b-s-chaise','Chaise qui racle','wooden-chair','s:chaise'),('b-s-pieces',"Pièces d'or",'coins','s:pieces'),('b-s-bourse',"Bourse d'or",'shiny-purse','s:bourse'),('b-bq-parchemin','Parchemin','scroll-unfurled','o'),('b-s-des','Lancer de dés','rolling-dices','s:des'),('b-s-aiguiser','Aiguiser un couteau','meat-cleaver','s:aiguiser')],
'Réactions':[('b-bq-bravo','Applaudissements','three-friends','o'),('b-s-acclamations','Acclamations','cheerful','s:acclamations'),('b-s-hourra','Hourra !','party-popper','s:hourra'),('b-s-rires','Rires de la salle','drama-masks','s:rires-salle'),('b-s-rire-homme',"Rire d'homme",'beard','s:rire-homme'),('b-s-rire-femme','Rire de femme','woman-elf-face','s:rire-femme'),('b-s-stupeur','Stupeur','surprised','m:stupeur-audience-gasp'),('b-bq-gasp_SJHmiqB','Oooh !','awareness','o'),('b-s-huees','Huées','thumb-down','m:huees-crowd-booing-shin',.52,5.2),('b-bq-awkward-cricket-silence','Silence gênant','cricket','o'),('b-bq-slap-sound-effect-no-copyright','Gifle','slap','o'),('b-s-victoire','Victoire','laurels-trophy','s:victoire2'),('b-s-defaite','Défaite','tear-tracks','s:defaite2')],
'Complot':[('b-bq-sudden-suspense-sound-effect','Suspense','hourglass','o'),('b-bq-cinematic-suspense-riser','Le suspense monte','sands-of-time','o'),('b-s-theatre','Coup de théâtre','theater-curtains','m:dundun-orchestral-suspense-stabs'),('b-s-dundun','Dun dun duuun','music-spell','m:dundun-dun-dun-dun'),('b-bq-heartbeat-sound','Battements de cœur','heart-beats','o'),('b-bq-male-cough','Toux','vomiting','o'),('b-s-etouffe',"Il s'étouffe (poison)",'poison-bottle','m:etouffe-choke-hard',.8,7.4),('b-s-corps','Corps qui tombe','falling','s:corps'),('b-s-poignard','Coup de poignard','sacrificial-dagger','s:poignard'),('b-s-cle','Clé dans la serrure','key','s:cle'),('b-s-chaines','Chaînes','crossed-chains','s:chaines'),('b-s-pas',"Pas dans l'escalier",'stairs','s:pas'),('b-bq-old-church-bells-death','Glas','tombstone','o'),('b-s-rire-malefique','Rire maléfique','imp-laugh','s:rire-malefique'),('b-s-sorciere','Rire de sorcière','witch-face','m:malefique-evil-witch-laugh'),('b-bq-man-screaming-aaaah',"Cri d'homme",'screaming','o'),('b-s-cri-femme','Cri de femme','terror','s:cri-femme')],
'Combat':[('b-bq-sword-uhsheathe','Épée dégainée','scabbard','o'),('b-s-epees',"Choc d'épées",'sword-clash','s:epees'),('b-s-duel',"Duel à l'épée",'duel','s:duel'),('b-s-fleche','Flèche','bow-arrow','s:fleche'),('b-s-attaque',"À l'attaque !",'cavalry','s:charge'),('b-s-cri-guerre','Cri de guerre','shouting','s:cri-guerre'),('b-bq-dark-war-horn-d-d','Cor de guerre','hunting-horn','o'),('b-s-poing','Coup de poing','punch','s:poing'),('b-s-canon','Canon','cannon-shot','s:canon'),('b-bq-chair-breaking','Meuble cassé','broken-wall','o')],
'Bêtes et magie':[('b-bq-dog-barking-cachorro-latindo','Chien','sitting-dog','o'),('b-bq-wolf-howling','Loup','wolf-howl','o'),('b-s-cochon','Cochon','pig','m:cochon-cochon-vtvyshg'),('b-s-coq','Coq','rooster','m:coq-rooster-morning-call-2'),('b-s-poule','Poule','chicken','s:poule'),('b-s-hibou','Hibou','owl','f:bib/amb/moo-owl'),('b-s-corbeau','Corbeau','raven','s:corbeau'),('b-s-dragon','Dragon','dragon-head','s:dragon2'),('b-s-troll','Troll','troll','s:troll'),('b-bq-ghostly-sound','Fantôme','ghost','o'),('b-s-sortilege','Sortilège','magic-swirl','s:sortilege'),('b-s-boule-feu','Boule de feu','fireball','s:boule-feu'),('b-s-portail','Portail magique','magic-portal','s:portail'),('b-s-grimoire','Grimoire hanté','spell-book','s:grimoire'),('b-s-tonnerre','Tonnerre','lightning-storm','s:tonnerre2'),('b-s-enclume','Enclume','anvil-impact','s:enclume')],
}
# Anciens sons remplacés : favoris, touches et réglages suivent
ALIAS={'b-bq-medieval-fanfare':'b-bq-fanfare','b-bq-tambour':'b-s-roulement','b-bq-door-creaks-open-footsteps':'b-s-grande-porte','b-bq-soldiers-marching-soundbible':'b-s-marche','b-bq-heavy-footsteps':'b-s-pas','b-bq-cheval':'b-s-cheval','b-bq-glass-clink-champagne-toast':'b-s-trinque','b-bq-heavy-cork-pop':'b-s-bouchon','b-bq-verser':'b-s-verser','b-bq-hard-burp':'b-s-rot','b-bq-chair-scraping-the-floor':'b-s-chaise','b-bq-coinsondesk':'b-s-pieces','b-bq-shake-and-roll-dice-soundbible':'b-s-des','b-bq-pig-squealing-sound-effect-mp3':'b-s-cochon','b-bq-crowd-cheer-and-applause':'b-s-acclamations','b-bq-audience-laughing':'b-s-rires','b-bq-rire':'b-s-rire-homme','b-bq-crowd-boo':'b-s-huees','b-bq-victoire':'b-s-victoire','b-bq-defaite':'b-s-defaite','b-bq-orchestra-suspense-accent-stab-01':'b-s-theatre','b-bq-man-choking-sound':'b-s-etouffe','b-bq-body-falling':'b-s-corps','b-bq-female-scream-357':'b-s-cri-femme','b-bq-sword-clash_siQ0xIb':'b-s-epees','b-bq-sword-fight':'b-s-duel','b-bq-knife-stab':'b-s-poignard','b-bq-arrow-whizz-by-and-impact':'b-s-fleche','b-bq-chainsdrag':'b-s-chaines','b-bq-evil-laugh-deep':'b-s-rire-malefique','b-bq-thunder-sound-effect':'b-s-tonnerre','b-bq-dragon-1':'b-s-dragon','b-bq-sort':'b-s-sortilege',
'b-bq-banquet-crowd':'a-salle','b-bq-foule':'a-salle','b-bq-people-murmuring-tavern':'a-taverne','b-bq-feu':'a-feu','b-bq-whispering-voices-background':'a-murmures','b-bq-pluie':'a-pluie','b-bq-vent':'a-vent','b-bq-festin':'n-kings-feast','b-bq-auberge':'n-the-old-tower-inn','b-bq-barde':'n-the-bards-tale','b-bq-fete':'n-master-of-the-feast','b-bq-harpe':'n-gem-kings-gallery-2024-harp','b-bq-flute':'n-errigal','b-bq-tension':'n-hidden-agenda','b-bq-combat':'n-five-armies'}
TOUCHE={'b-cest_pas_faux1':1,'b-on_en_a_gros':2,'b-le_gras_c_est_la_vie':3}
for x in OLD.values():
    if x[4]:TOUCHE[x[0]]=x[4]
KG=[('Répliques cultes','Répliques cultes'),('Au banquet','Au banquet'),('Le roi parle','Le roi parle'),('À la cour','À la cour'),('Réactions','Réactions'),('Piques','Piques et disputes'),('Combat et quête','Combat et quête')]
JOLI={26:'Vous allez fermer vos mouilles, oui ?',63:"C'est honteux !",18:'Pourquoi pas ?',20:'Sortez-vous les doigts du cul !',27:"M'adresse pas la parole, hérétique ! Démon !",98:'Mais vous êtes complètement cons !',159:'Truuuu-uuut !',167:'Fort en pommes !?',168:'On est forts ! … En pommes.',11:'Hérétique ! Au bûcher !',12:'Ferme ta gueule !',138:'À Kadoc !',265:'À moi !',280:"Bon bah allez, on démarre. Et ouvrez les échauguettes, j'ai pas envie de répéter.",355:"Nan là sans déconner, c'est zéro",231:"Fils d'unijambiste !",606:'On est indestructibles !',548:'Merciiii !',140:'Bon ben, révolte ?… RÉVOLTE !!!',269:"C'est qui, tous ces cons ?",193:'Arthour, pas changer assiette pour fromage !',120:'Arthour !',121:"Arthour, c'est la guerre !",183:'Ma parole, des engins comme vous, ça devrait être fourni avec une notice',90:"C'est de la merde !",479:"On pisse pas contre les murs de la chapelle, c'est clair ?",497:"C'est plutôt du… c'est de la daube, quoi",373:'Comment ça, « on bute Karadoc » ?',2:"Le gras, c'est la vie",107:"Hé les connards ! Vous pouvez faire griller un porcelet, s'il vous plaît ?",13:"Je vous emmerde, mon p'tit pote",240:'Non, taisez-vous.'}
RETRAIT={96,103}   # trop longues
# Ambiances : icône et volume conseillé viennent des scènes
AI={'salle':'round-table','taverne':'tavern-sign','murmures':'talk','cuisine':'cook','feu':'fireplace','chapelle':'church','forge':'anvil-impact','chaudron':'cauldron','marche':'shop','village':'village','tournoi':'knight-banner','bataille':'swords-power','cheval':'mounted-knight','pluie':'raining','orage':'lightning-storm','neige':'snowing','vent':'windy-stripes','foret':'forest','nuit':'night-sky','loups':'wolf-howl','corbeaux':'raven','riviere':'river','marais':'frog','mer':'big-wave','bateau':'galleon','cachot':'prisoner','grotte':'cave-entrance','crypte':'crypt-entrance'}
HI={'banquet':'roast-chicken','taverne':'beer-stein','royal':'crown','calme':'harp','voyage':'compass','mystere':'crystal-ball','complot':'cloak-dagger','peur':'spooky-house','combat':'crossed-swords','triste':'broken-heart','comique':'jester-hat'}
# Scènes : id, nom, groupe, icône, humeur, ambiances (volume), bruits vivants
SC=[
('banquet','Banquet du roi','Au château','king','banquet',{'salle':80,'feu':70},['b-s-trinque','b-s-rires','b-s-verser','b-s-couverts','b-bq-dog-barking-cachorro-latindo','b-s-rot','b-s-rire-homme']),
('entree','Entrée du roi','Au château','throne-king','royal',{'murmures':60},[]),
('taverne','Taverne','Au château','beer-stein','taverne',{'taverne':80,'feu':60},['b-s-trinque','b-s-rire-homme','b-s-chaise','b-s-des','b-s-hourra','b-s-verser']),
('feu','Au coin du feu','Au château','campfire','calme',{'feu':100,'pluie':45},['b-s-hibou']),
('cuisines','Cuisines du château','Au château','cook','comique',{'cuisine':90,'feu':60},['b-s-poule','b-s-couverts','b-s-aiguiser']),
('chapelle','Chapelle','Au château','church','',{'chapelle':100},['b-bq-church-bell-ringing-sound-fx']),
('tournoi','Grand tournoi','Au château','mounted-knight','royal',{'tournoi':75,'cheval':45},['b-bq-trompeta-medieval','b-s-acclamations','b-s-cheval','b-s-epees']),
('adieu','Funérailles','Au château','coffin','triste',{'pluie':60,'vent':45},['b-bq-old-church-bells-death','b-s-corbeau']),
('marche','Marché du village','En route','shop','taverne',{'marche':80,'village':50},['b-s-coq','b-s-poule','b-s-cochon','b-s-enclume','b-s-pieces']),
('cheval','Voyage à cheval','En route','cloaked-figure-on-horseback','voyage',{'cheval':70,'foret':60},['b-s-cheval','b-s-corbeau']),
('foret','Forêt enchantée','En route','forest-entrance','mystere',{'foret':85,'riviere':55},['b-s-hibou','b-s-sortilege']),
('camp','Nuit au campement','En route','forest-camp','calme',{'nuit':85,'feu':80},['b-bq-wolf-howling','b-s-hibou']),
('mer','En mer','En route','galleon','voyage',{'bateau':75,'mer':50},[]),
('neige','Montagne enneigée','En route','mountains','voyage',{'neige':75,'corbeaux':50},['b-bq-wolf-howling']),
('complot','Complot au château','Danger','cloak-dagger','complot',{'vent':60,'murmures':45},['b-s-pas','b-s-porte-grince','b-s-cle']),
('combat','Combat','Danger','crossed-swords','combat',{},['b-s-epees','b-s-cri-guerre']),
('bataille','Grande bataille','Danger','swords-power','combat',{'bataille':80},['b-s-fleche','b-bq-dark-war-horn-d-d','b-s-attaque','b-s-canon']),
('cachots','Les cachots','Danger','dungeon-gate','peur',{'cachot':95,'vent':45},['b-s-chaines','b-s-porte-grince','b-s-rire-malefique']),
('crypte','Crypte hantée','Danger','crypt-entrance','peur',{'crypte':75,'grotte':45},['b-bq-ghostly-sound','b-s-porte-grince']),
('orage',"Nuit d'orage",'Danger','lightning-storm','peur',{'orage':85,'vent':50},['b-s-tonnerre','b-s-porte-grince']),
('marais','Marais maudit','Danger','swamp','mystere',{'marais':80,'vent':40},['b-s-corbeau','b-s-sorciere']),
('potions','Antre de la sorcière','Danger','cauldron','mystere',{'chaudron':85,'feu':70},['b-s-sorciere','b-s-grimoire','b-s-hibou']),
]
CREDITS=[
['Musiques','Kevin MacLeod (incompetech.com)','Licence Creative Commons Attribution 4.0','https://creativecommons.org/licenses/by/4.0/'],
['Musiques',"RandomMind et autres auteurs d'OpenGameArt et de FreePD","Domaine public (CC0)",'https://creativecommons.org/publicdomain/zero/1.0/'],
['Bruitages et ambiances','Sonniss, GDC Game Audio Bundle','Utilisation libre','https://sonniss.com/gameaudiogdc'],
['Bruitages','Oculus Audio Pack 1, Meta','Licence Creative Commons Attribution 4.0','https://creativecommons.org/licenses/by/4.0/'],
['Ambiances','Moodist, Freesound et OpenGameArt','Licence Pixabay ou domaine public (CC0)','https://moodist.mvze.net'],
['Ambiance « Chaudron »','bubbling02, MattJ99 (Freesound)','Licence Creative Commons Attribution 3.0','https://creativecommons.org/licenses/by/3.0/'],
['Icônes','Game-icons.net (Lorc, Delapouite et autres)','Licence Creative Commons Attribution 3.0','https://game-icons.net'],
['Police de caractères','Rubik, Hubert et Fischer et autres','Licence SIL Open Font 1.1','https://github.com/googlefonts/rubik'],
['Code à scanner (PC)','qrcode-generator, Kazuhiko Arase','Licence MIT','https://github.com/kazuhikoarase/qrcode-generator'],
['Kaamelott','Répliques de la série Kaamelott, © CALT','Extraits réunis par des fans, usage privé seulement','https://github.com/2ec0b4/kaamelott-soundboard'],
['Autres sons','MyInstants','Extraits envoyés par les visiteurs du site','https://www.myinstants.com'],
]
def lire(p):   # le mono est lu à pleine force sur les deux voies, comme dans un navigateur
    mono=subprocess.run(['ffprobe','-v','error','-select_streams','a:0','-show_entries','stream=channels','-of','csv=p=0',p],capture_output=True,text=True).stdout.strip().startswith('1')
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2);assert len(a)>400,p;return a*(2**.5 if mono else 1)
def biq(t,f,g=0.,q=.707):
    A=10**(g/40);w=2*np.pi*f/SR;c,s=np.cos(w),np.sin(w);al=s/2/q
    if t=='hs':
        r=2*np.sqrt(A)*al;b=[A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)];a=[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r]
    else:b=[(1+c)/2,-(1+c),(1+c)/2];a=[1+al,-2*c,1-al]
    return np.array(b)/a[0],np.array(a)/a[0]
KW=[biq('hs',1500,4),biq('hp',38,0,.5)];CIBLE=-14.
def mesure(p,t0=None,t1=None):   # gain (dB) pour une force perçue égale, début et fin utiles
    x=lire(p);D=len(x)/SR
    if t0 is None:
        e=np.abs(x).max(1);pk=e.max();a=np.argmax(e>pk*.02)/SR;b=(len(e)-1-np.argmax(e[::-1]>pk*.006))/SR;t0=max(0,a-.02);t1=min(D,b+.12)
        w=SR//50;r=np.sqrt((x[:len(x)//w*w]**2).sum(1).reshape(-1,w).mean(1)+1e-12);o=r>r.max()*10**(-28/20);o=o[:-1]&o[1:];t0=max(t0,np.argmax(o)*.02-.09) if o.any() else t0   # le son part tout de suite
    y=x[int(t0*SR):int(t1*SR)].astype(np.float64)
    for b,a in KW:y=lfilter(b,a,y,axis=0)
    n=int(.4*SR);h=n//4;m=(y**2).sum(1)
    if len(m)<n:m=np.pad(m,(0,n-len(m)))
    c=np.concatenate([[0],np.cumsum(m)]);i=np.arange(0,len(m)-n+1,h);l=-.691+10*np.log10((c[i+n]-c[i]).max()/n+1e-12)
    g=min(CIBLE-l,20*np.log10(1.6/max(1e-6,np.abs(x).max())),22);return round(float(g),1),round(float(t0),2),round(float(t1),2),round(D,2),round(float(l),1)
def main():
    J=[];src={}
    for gr,l in BR.items():
        for e in l:
            i,n,ic,s=e[:4];t=e[4:] or None
            if s=='o':
                u=OLD[i][3];p=(P+'/outils/anciens/'+u) if u.startswith('banquet/') else B+'mj/mi/'+u.rsplit('/',1)[1];pc=None if u.startswith('banquet/') else u
            elif s[0]=='s':p,pc=B+f'lib/sfx/{s[2:]}.mp3',None
            elif s[0]=='f':
                q=B+s[2:];p=[q+x for x in('.mp3','.ogg','.wav') if os.path.exists(q+x)][0];pc=None
            else:
                m=MIC[s[2:]];p=next(B+'bib/mic/'+f for f in os.listdir(B+'bib/mic') if os.path.splitext(f)[0]==s[2:]);pc=m['url']
            assert os.path.exists(p),(i,p);J.append([i,n,'Banquet du roi',gr,p,pc,'',ic,t])
    def loc(x):
        for q in(WEB+x['f'],B+x['f'],B+'kaa/'+os.path.basename(x['f']),B+'kaa/'+os.path.basename(x['url'])):
            if os.path.exists(q):return q
    pris=set()
    for k,nom in KG:
        for i in G[k]:
            if i in RETRAIT:continue
            x=K[i];pris.add(x['id']);n=JOLI.get(i) or re.sub(r'\s*\(\d\)$','',x['n']).replace("’","'").replace('...','…') if i!=4 else 'Cuillère (2)';J.append([x['id'],n,'Kaamelott',nom,loc(x),x['url'],x['who'].replace("Arthur - Le Roi Burgonde",'Arthur et le Roi Burgonde'),'',None])
    for x in OLD.values():
        if x[2] in('Christ cosmique','Mèmes'):
            f=x[3].rsplit('/',1)[1];q=next(p for p in(WEB+'sons/'+f,B+f,B+'mj/mi/'+f,P+'/dist/J\'aime le tennis.mp3' if 'tennis' in f else '-') if os.path.exists(p));J.append([x[0],x[1],x[2],'',q,x[3],x[5],'',None])
    assert len({j[0] for j in J})==len(J)
    for j in J:j[7]=j[7] or LS[j[0]]
    AR=[x for x in K if x['id'] not in pris]
    with ThreadPoolExecutor(4) as ex:
        R=list(ex.map(lambda j:mesure(j[4],*(j[8] or ())),J));RA=list(ex.map(lambda x:mesure(loc(x)),AR))
    # fichiers
    for d in(P+'/app/sons',WEB+'v2'):shutil.rmtree(d,ignore_errors=True);os.makedirs(d)
    pcS,webS=[],[]
    for j,(g,a,b,D,l) in zip(J,R):
        f=re.sub(r'[^a-z0-9]+','-',j[0][2:].lower()).strip('-')+'.mp3'
        q=subprocess.run(['ffprobe','-v','error','-show_entries','stream=codec_name','-of','csv=p=0',j[4]],capture_output=True,text=True).stdout
        if 'mp3' in q.split():shutil.copy(j[4],WEB+'v2/'+f)
        else:subprocess.run(['ffmpeg','-v','error','-y','-i',j[4],'-vn','-c:a','libmp3lame','-q:a','4','-map_metadata','-1',WEB+'v2/'+f],check=True)
        if not j[5]:shutil.copy(WEB+'v2/'+f,P+'/app/sons/'+f)
        e=[j[0],j[1],j[2],j[3],None,TOUCHE.get(j[0],0),j[6],g,a,b,j[7]];pcS.append(e[:4]+[j[5] or 'sons/'+f]+e[5:]);webS.append(e[:4]+['v2/'+f]+e[5:])
    aPC=[[x['id'],x['n'].replace("’","'").replace('...','…'),x['who'],x['url'],g,a,b,LS[x['id']]] for x,(g,a,b,D,l) in zip(AR,RA)];aW=[[e[0],e[1],e[2],LOTS[x['url']],*e[4:]] for e,x in zip(aPC,AR)]
    L=mus.liste();ME={x['id']:x for i in range(8) if os.path.exists(B+f'lib/mus/_{i}.json') for x in json.load(open(B+f'lib/mus/_{i}.json'))};AM={x['id']:x for i in range(4) for x in json.load(open(B+f'lib/amb/_{i}.json'))}
    M=[['n-'+x['id'],x['n'],x['h'],x['id'],ME[x['id']]['d'],x['t'],re.sub(r' \(.*','',x['a']).replace('freepd','FreePD')] for x in L]
    def depart(k):   # l'ambiance commence là où on l'entend le mieux
        a=lire(B+f'lib/amb/{k}.mp3');d=AM[k]['d'];w=SR//4;e=np.array([(a[i*w:(i+1)*w]**2).mean() for i in range(1,int(d*4))]);m=np.convolve(e,np.ones(8),'valid');return round(max(0,min(d-2,m.argmax()/4-.15)),2)
    with ThreadPoolExecutor(4) as ex:DEP=dict(zip(amb.A,ex.map(depart,amb.A)))
    A=[['a-'+k,v[0],v[1],k,AM[k]['d'],AI[k],DEP[k]] for k,v in amb.A.items()]
    H=[[h,mus.NOMS[h],HI[h]] for h in mus.H];S=[[i,n,g,ic,h,{'a-'+k:v for k,v in a.items()},vi] for i,n,g,ic,h,a,vi in SC];ids={j[0] for j in J};assert not [v for s in SC for v in s[6] if v not in ids],[v for s in SC for v in s[6] if v not in ids]
    assert all(v in ids or v in{m[0] for m in M} or v in{a[0] for a in A} for v in ALIAS.values()),[v for v in ALIAS.values() if v not in ids and v not in{m[0] for m in M} and v not in{a[0] for a in A}]
    # Logos : ceux des sons, scènes et ambiances sont chargés au départ ; le reste de la bibliothèque seulement au besoin
    ico=sorted({'musical-notes'}|{e[7] for e in J}|{e[7] for e in aPC}|set(AI.values())|set(HI.values())|{s[3] for s in SC});ecrire_logos(ico)
    VX={e[0]:OLD[e[0]][1] for e in pcS if e[0] in OLD and OLD[e[0]][1]!=e[1]}
    j=lambda l:'[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in l)+'\n]'
    def ecrire(p,son,arch,ext):
        os.makedirs(os.path.dirname(p),exist_ok=True)
        open(p,'w').write('// Fichier produit par outils/catalogue.py\nconst DATA={\n// id, nom, catégorie, groupe, fichier, touche F, qui, gain (dB), début (s), fin (s), icône\nsons:'+j(son)+',\n// id, nom, humeur, fichier, durée, titre d\'origine, auteur\nmusiques:'+j(M)+',\n// id, nom, icône\nhumeurs:'+j(H)+',\n// id, nom, groupe, fichier, durée de la boucle, icône, meilleur départ (s)\nambiances:'+j(A)+',\n// id, nom, groupe, icône, humeur, ambiances (volume), bruits vivants\nscenes:'+j(S)+',\ncredits:'+j(CREDITS)+',\nalias:'+json.dumps(ALIAS,ensure_ascii=False,separators=(',',':'))+',\n// anciens noms, pour reconnaître un pad renommé\nvieux:'+json.dumps(VX,ensure_ascii=False,separators=(',',':'))+',\nnbArchives:'+str(len(arch))+f',ext:"{ext}"\n}};\n')
    ecrire(P+'/src/donnees_pc.js',pcS,aPC,'.opus');ecrire(P+'/src/donnees_web.js',webS,aW,'.mp3')
    open(P+'/app/archives.json','w').write(j(aPC));open(WEB+'archives.json','w').write(j(aW))
    print(len(J),'sons',len(aPC),'archives',len(M),'musiques',len(A),'ambiances',len(S),'scenes',len(ico),'icones au départ',len(LOGOS),'logos')
    from collections import Counter;print(Counter((e[2],e[3]) for e in pcS))
    for e,r in zip(pcS,R):
        if r[4]<-34 or r[0]>=20 or r[2]-r[1]<.12:print('faible/court',e[0],e[1],r)
if __name__=='__main__':main()
