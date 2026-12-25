# Prépare les musiques de fond : mus.py dossier_sortie i n [motif]
# Coupe les silences, limite la durée (fondu de sortie), égalise le volume, encode en MP3.
import sys,json,re,os,subprocess
B='/tmp/claude-0/s/030500048425/scratchpad/';SEUIL=-18.;MAXD=215
# humeur : (id du fichier, nom affiché)
H={
'banquet':[('master-of-the-feast','Le maître du festin'),('@Kings_Feast_0.mp3','Le festin du roi'),('minstrel-guild','La guilde des ménestrels'),('folk-round','La ronde du village'),('pippin-the-hunchback','Pippin le bossu'),('thatched-villagers','Les toits de chaume'),('angevin-b','Danse angevine'),('miri-s-magic-dance','La danse de Miri')],
'taverne':[('@The_Old_Tower_Inn.mp3',"L'auberge de la vieille tour"),('@The_Bards_Tale.mp3','Le conte du barde'),('dancing-at-the-inn',"On danse à l'auberge"),('fiddles-mcginty','Violons en fête'),('celtic-impulse','Élan celtique'),('achaidh-cheide','Gigue irlandaise'),('cattails','Les roseaux'),('bar-brawl','Bagarre à la taverne')],
'royal':[('procession-of-the-king','La procession du roi'),('lord-of-the-land','Seigneur du domaine'),('the-celebrated-minuet','Menuet de Boccherini'),('canon-in-d-major','Canon de Pachelbel'),('crusade','La croisade'),('majestic-hills','Collines majestueuses'),('thaxted','Hymne solennel'),('the-crown','La couronne')],
'calme':[('suonatore-di-liuto','Le joueur de luth'),('@gem_kings_gallery_2024_harp_only.mp3','La harpe du roi'),('teller-of-the-tales','Le conteur'),('errigal','Harpe et cordes'),('skye-cuillin','Brume celtique'),('moonlight-hall','La salle au clair de lune'),('willow-and-the-light','Le saule et la lumière'),('bonfire','Autour du feu')],
'voyage':[('the-forest-and-the-trees','La forêt et les arbres'),('old-road','La vieille route'),('lost-frontier','La frontière perdue'),('the-path-of-the-goblin-king','Le chemin du roi gobelin'),('lonely-mountain','La montagne solitaire'),('the-vikings','Les Vikings'),('heroic-adventure','Aventure héroïque'),('land-of-pirates','Terre de pirates')],
'mystere':[('dreamy-flashback','Souvenir rêveur'),('frozen-star','Étoile gelée'),('temple-of-the-manes','Le temple oublié'),('ritual','Le rituel'),('brewing-potions','Préparation des potions'),('night-in-the-castle','Nuit au château'),('forest-night','Nuit en forêt'),('night-of-the-owl','La nuit du hibou')],
'complot':[('scheming-weasel-slower-version','La fouine complote'),('sneaky-adventure','À pas de loup'),('hidden-agenda','Un plan caché'),('investigations',"L'enquête"),('dark-times','Temps sombres'),('oppressive-gloom','Atmosphère pesante'),('drums-of-the-deep','Tambours des profondeurs')],
'peur':[('unseen-horrors','Horreurs invisibles'),('horror-suspense',"Suspense d'horreur"),('halls-of-the-undead','Le repaire des morts-vivants'),('ghost-processional','La procession des fantômes'),('penumbra','Pénombre'),('gathering-darkness','Les ténèbres approchent')],
'combat':[('five-armies','Les cinq armées'),('prelude-and-action',"Avant l'assaut"),('unholy-knight','Le chevalier maudit'),('clash-defiant','Le choc des lames'),('final-battle-of-the-dark-wizards','La bataille des sorciers noirs'),('black-knight','Le chevalier noir'),('epic-boss-battle','Le combat final'),('strength-of-the-titans','La force des titans')],
'triste':[('death-of-kings','La mort du roi'),('lamentation','Lamentation'),('for-the-fallen','Pour ceux qui sont tombés'),('lost-time','Le temps perdu'),('agnus-dei-x','Agnus Dei'),('end-of-the-era',"La fin d'une époque"),('decline','Le déclin')],
'comique':[('fluffing-a-duck','Le canard'),('sneaky-snitch','Le petit rapporteur'),('the-builder','Le bâtisseur'),('scheming-weasel-faster-version','La fouine pressée'),('merry-go','Le manège'),('managing-mischief','Bêtises en cours')],
}
NOMS={'banquet':'Banquet','taverne':'Taverne','royal':'Royal','calme':'Calme','voyage':'Voyage','mystere':'Mystère et magie','complot':'Complot','peur':'Peur','combat':'Combat','triste':'Triste','comique':'Comique'}
AUT={'Kings_Feast':("King's Feast",'RandomMind (CC0)'),'The_Old_Tower_Inn':('The Old Tower Inn','RandomMind (CC0)'),'The_Bards_Tale':("The Bard's Tale",'RandomMind (CC0)'),'gem_kings_gallery_2024_harp_only':("King's Gallery (harp)",'CC0')}
def ff(*a,entree=None):return subprocess.run(['ffmpeg','-hide_banner','-nostats',*a],capture_output=True,input=entree).stderr.decode(errors='replace')
def liste():
    M={x['id']:x for x in json.load(open(B+'bib/mus.json'))};o=[]
    for h,l in H.items():
        for f,n in l:
            if f[0]=='@':
                k=re.sub(r'(_0)?\.mp3$','',f[1:]);t,a=AUT[k];o.append({'id':re.sub('[^a-z0-9]+','-',k.lower()).strip('-')[:28].strip('-'),'h':h,'n':n,'t':t,'a':a,'src':B+'mj/mus/'+f[1:]})
            else:o.append({'id':f[:28].strip('-'),'h':h,'n':n,'t':M[f]['t'],'a':M[f]['a'],'src':B+f'bib/mus/{f}.mp3'})
    return o
def mesure(p,*f):
    e=ff('-i',p,'-af',','.join([*f,'ebur128=peak=true']),'-f','null','-');s=e[e.rfind('Summary'):]
    return float(re.search(r'I:\s+(-?[\d.]+)',s)[1]),float(re.search(r'LRA:\s+(-?[\d.]+)',s)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',s)[1])
def bout(w,d,I):   # la fin utile : coupe un long blanc dans les 15 dernières secondes
    import numpy as np
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',w,'-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout,np.float32);e=20*np.log10(np.sqrt((a[:len(a)//800*800].reshape(-1,800)**2).mean(1))+1e-7)<I-33;n=0
    for i in range(max(0,len(e)-150),len(e)+1):
        if i<len(e) and e[i]:n+=1;continue
        if n>=9:return round((i-n)/10+.35,2)
        n=0
    return d
if __name__=='__main__':
    out=sys.argv[1];i,n=int(sys.argv[2]),int(sys.argv[3]);m=sys.argv[4] if len(sys.argv)>4 else '.';os.makedirs(out,exist_ok=True);L=liste();r=[]
    if m=='liste':print(len(L),len({x['id'] for x in L}),[x['src'] for x in L if not os.path.exists(x['src'])]);sys.exit()
    for x in L[i::n]:
        if not re.search(m,x['id']):continue
        p=x['src'];w=f"{out}/_{x['id']}.wav"
        # silences du debut et de la fin
        ff('-y','-i',p,'-vn','-af','silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.3,areverse','-ar','44100','-ac','2',w)
        d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',w],capture_output=True,text=True).stdout);I,lra,pk=mesure(w);f=[]
        b=bout(w,d,I)
        if b<d-.4 and d<=MAXD+12:f+=[f'atrim=0:{b}',f'afade=t=out:st={b-.35:.2f}:d=0.35'];d=b
        if d>MAXD+12:f+=[f'atrim=0:{MAXD}',f'afade=t=out:st={MAXD-7}:d=7'];d=MAXD
        if lra>8:f.append(f'acompressor=threshold={I-6-3:.1f}dB:ratio={1.7 if lra<13 else 2.2}:attack=120:release=1400:knee=6')
        I2,l2,p2=mesure(w,*f) if f else (I,lra,pk);g=SEUIL-I2;f.append(f'volume={g:.2f}dB')
        if p2+g>-1.2:f.append('alimiter=limit=0.86:attack=4:release=120:level=false')
        q=f"{out}/{x['id']}.mp3";ff('-y','-i',w,'-af',','.join(f),'-c:a','libmp3lame','-abr','1','-b:a','112k','-map_metadata','-1','-write_xing','1',q);os.makedirs(out+'_pc',exist_ok=True);ff('-y','-i',w,'-af',','.join(f),'-c:a','libopus','-b:a','72k','-vbr','on','-map_metadata','-1',f"{out}_pc/{x['id']}.opus");os.remove(w);I3,l3,p3=mesure(q)
        r.append({k:x[k] for k in('id','h','n','t','a')}|{'d':round(d,1),'lufs':I3,'lra0':lra,'lra':l3,'pk':p3,'ko':os.path.getsize(q)//1024});print(x['h'],x['id'],round(d),I,'->',I3,'lra',lra,'->',l3,'pk',p3,r[-1]['ko'],flush=True);json.dump(r,open(f'{out}/_{i}.json','w'),ensure_ascii=False)
