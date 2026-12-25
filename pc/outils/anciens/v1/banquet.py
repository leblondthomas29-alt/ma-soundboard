# Prépare l'onglet « Banquet du roi » : fichiers CC0 embarqués, le reste vient de MyInstants
import json,subprocess,shutil,os
from concurrent.futures import ThreadPoolExecutor
S='/tmp/claude-0/s/030500048425/scratchpad/mj/';O=S+'gse/package/public/sounds/opengameart/';K=S+'gse/package/public/sounds/rpg-audio/';M=S+'mus/'
MI='https://www.myinstants.com/media/sounds/';C='Banquet du roi'
# (nom, id CC0, source, options ffmpeg) ou (nom, None, fichier MyInstants)
L=[('Ambiance',[('Salle du banquet',None,'banquet-crowd.mp3'),('Grande foule','foule',O+'crowd-1.mp3'),('Taverne',None,'people-murmuring-tavern.mp3'),('Feu de cheminée','feu',O+'campfire-1.mp3'),('Chuchotements',None,'whispering-voices-background.mp3'),('Pluie dehors','pluie',O+'rain-1.mp3'),('Vent dehors','vent',O+'wind-4.mp3')]),
('Musique',[('Le festin du roi','festin',M+'Loop_Kings_Feast_0.wav'),("L'auberge",'auberge',M+'Loop_The_Old_Tower_Inn.wav'),('Le conte du barde','barde',M+'Loop_The_Bards_Tale.wav'),('Fête médiévale','fete',M+'Medieval_fair_loop.ogg'),('Harpe','harpe',M+'gem_kings_gallery_2024_harp_only.mp3'),('Flûte et guitare','flute',M+'flute_and_guitar_0.mp3'),('Tension','tension',M+'evil_0.ogg'),('Combat','combat',M+'battle_8.mp3')]),
('Arrivée du roi',[('Fanfare du château','fanfare',M+'castlefanfare.mp3'),('Fanfare royale',None,'royal-bugle-fanfare.mp3'),('Fanfare courte',None,'medieval-fanfare.mp3'),('Trompette',None,'trompeta-medieval.mp3'),('Roulement de tambour','tambour',O+'drumroll-1.mp3'),('Gong',None,'asian-gong.mp3'),('Cloche',None,'church-bell-ringing-sound-fx.mp3'),('On frappe à la porte',None,'door-knock-sound_TBbtlYE.mp3'),('Porte et pas',None,'door-creaks-open-footsteps.mp3'),('Marche des gardes',None,'soldiers-marching-soundbible.mp3'),('Pas lourds',None,'heavy-footsteps.mp3'),('Cheval','cheval',O+'horse-1.mp3')]),
('À table',[('On trinque',None,'glass-clink-champagne-toast.mp3'),('Bouchon',None,'heavy-cork-pop.mp3'),('Verser le vin','verser',O+'pour-2.mp3'),('Boire',None,'gulp-gulp-drinking.mp3'),('Manger','manger',[O+f'eat-{i}.mp3' for i in(1,2,3,4,5)]),('Vaisselle','vaisselle',[O+f'dishes-{i}.mp3' for i in(1,2,3,4)]),('Rot',None,'hard-burp.mp3'),('Assiette cassée',None,'glass-breaking-soundbible.mp3'),('Verre brisé',None,'broken-glass-sound-effect-high-quality.mp3'),('Chaise qui racle',None,'chair-scraping-the-floor.mp3'),("Pièces d'or",None,'coinsondesk.mp3'),('Parchemin','parchemin',[O+'paper-3.mp3',O+'paper-5.mp3']),('Lancer de dés',None,'shake-and-roll-dice-soundbible.mp3'),('Chien',None,'dog-barking-cachorro-latindo.mp3'),('Cochon',None,'pig-squealing-sound-effect-mp3.mp3')]),
('Réactions',[('Applaudissements','bravo',O+'applause-1.mp3'),('Acclamations',None,'crowd-cheer-and-applause.mp3'),('Rires de la salle',None,'audience-laughing.mp3'),('Petit rire','rire',O+'laugh-2.mp3'),('Stupeur',None,'gasp_SJHmiqB.mp3'),('Huées',None,'crowd-boo.mp3'),('Silence gênant',None,'awkward-cricket-silence.mp3'),('Gifle',None,'slap-sound-effect-no-copyright.mp3'),('Victoire','victoire',M+'victory_0.mp3'),('Défaite','defaite',M+'defeat_0.mp3')]),
('Complot et danger',[('Suspense',None,'sudden-suspense-sound-effect.mp3'),('Le suspense monte',None,'cinematic-suspense-riser.mp3'),('Coup de théâtre',None,'orchestra-suspense-accent-stab-01.mp3'),('Battements de cœur',None,'heartbeat-sound.mp3'),('Toux',None,'male-cough.mp3'),("Il s'étouffe (poison)",None,'man-choking-sound.mp3'),('Corps qui tombe',None,'body-falling.mp3'),("Cri d'homme",None,'man-screaming-aaaah.mp3'),('Cri de femme',None,'female-scream-357.mp3'),('Épée dégainée',None,'sword-uhsheathe.mp3'),("Choc d'épées",None,'sword-clash_siQ0xIb.mp3'),("Combat à l'épée",None,'sword-fight.mp3'),('Coups de couteau',None,'knife-stab.mp3'),('Flèche',None,'arrow-whizz-by-and-impact.mp3'),('Meuble cassé',None,'chair-breaking.mp3'),('Chaînes',None,'chainsdrag.mp3'),('Cor de guerre',None,'dark-war-horn-d-d.mp3'),('Glas',None,'old-church-bells-death.mp3'),('Rire maléfique',None,'evil-laugh-deep.mp3'),('Tonnerre',None,'thunder-sound-effect.mp3'),('Loup',None,'wolf-howling.mp3'),('Dragon',None,'dragon-1.mp3'),('Sortilège','sort',O+'magic-3.mp3'),('Fantôme',None,'ghostly-sound.mp3')])]
old=json.load(open(S+'../sons18.json'));web=json.load(open(S+'../web18.json'));lots=json.load(open(S+'../lots18.json'));jobs=[];new=[]
for g,l in L:
    for n,cc,src in l:
        if cc:
            u='banquet/'+cc+'.mp3';jobs.append((src if isinstance(src,list) else [src],'app/'+u,g=='Musique' or cc in('victoire','defaite')))
        else:
            u=MI+src;f='sons/banquet/'+src;shutil.copy(S+'mi/'+src,'/home/user/soundboard/'+f);web[u]=lots[u]=f
        new.append(['bq-'+(cc or src[:-4]),n,C,u,0,g])
def run(j):
    s,o,m=j;a=['ffmpeg','-y','-v','error']
    for f in s:a+=['-i',f]
    if len(s)>1:a+=['-filter_complex',''.join(f'[{i}]aresample=44100,apad=pad_dur=0.15[a{i}];' for i in range(len(s)))+''.join(f'[a{i}]' for i in range(len(s)))+f'concat=n={len(s)}:v=0:a=1']
    subprocess.run(a+['-map_metadata','-1','-vn','-ar','44100','-ac','2' if m else '1','-b:a','112k' if m else '96k',o],check=True);shutil.copy(o,'/home/user/soundboard/sons/'+o[4:])
with ThreadPoolExecutor(6) as p:list(p.map(run,jobs))
assert len({x[0] for x in new})==len(new)
json.dump([['b-'+x[0][3:] if 0 else x[0],*x[1:]] for x in old]+[['b-'+x[0],*x[1:]] for x in new],open('sons.json','w'),ensure_ascii=False);json.dump(web,open('web.json','w'));json.dump(lots,open('lots.json','w'));print(len(new),'sons du banquet')
