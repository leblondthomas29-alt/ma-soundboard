# Fabrique les ambiances en boucle parfaite : amb.py dossier_sortie i n [motif]
# Le MP3 contient [fin de boucle] + boucle + [début de boucle] ; l'appli lit de P/2 à P/2+N, donc sans coupure quel que soit le décodeur.
import sys,json,re,os,subprocess,numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sfx import L,cut,pk,pitch,pan,mix,salle,SR
from scipy.signal import butter,sosfiltfilt
B='/tmp/claude-0/s/030500048425/scratchpad/';P=SR//2
MOD=r'Vehicle|^Car|Truck|Siren|Telephone|Ringtone|Aircraft|Engine|Radio|Television|Beep|Train|Bus$|Motorcycle|Vehicle horn|Alarm|Helicopter|Microwave|Vacuum|Traffic|Camera|Computer|Printer|Cash|Music$'
F={x['id']:x for i in range(4) for x in json.load(open(f'{B}oreilles/o_fen{i}.json'))};PA={x['id']:x['path'] for x in json.load(open(B+'oreilles/fen.json'))}
rg=np.random.default_rng(11)
def choix(k,d,want,mus=True):   # meilleur passage de d secondes
    w=F[k]['w'];D=F[k]['d'];best=(-9,0)
    for a in np.arange(0,max(.1,D-d),2.5):
        c=[v for v in w if v['t']+10>a and v['t']<a+d-2];g=np.mean([sum(p for n,p in v['g'] if re.search(want,n)) for v in c]);m=np.mean([sum(p for n,p in v['g'] if re.search(MOD,n) and (mus or n!='Music')) for v in c]);db=[v['db'] for v in c];s=g-2*m-.02*np.std(db)
        if s>best[0]:best=(s,a)
    return float(best[1])
def seg(k,d,want,f=3.,a=None,mus=True):
    a=choix(k,d+f,want,mus) if a is None else a;return L('../'+PA[k],a,a+d+f),f,round(a,1)
def tout(k):return L('../'+PA[k]),0,0
def boucle(x,f):
    n=int(f*SR)
    if not n:return x
    N=len(x)-n;t=np.linspace(0,np.pi/2,n)[:,None];y=x[:N].copy();y[:n]=x[:n]*np.sin(t)+x[N:N+n]*np.cos(t);return y
def semer(y,sons,nb,vol,rev=.0,mini=.6):   # ajoute des bruits au hasard, en tournant sur la boucle
    T=len(y)/SR;t=0
    for i in range(nb):
        t+=max(mini,rg.exponential(T/nb));x=sons[rg.integers(len(sons))];x=pan(pitch(pk(x),rg.uniform(.9,1.12)),rg.uniform(-.8,.8))*vol*rg.uniform(.45,1)
        if rev:x=salle(x,1.3,rev,3500)
        i0=int(t*SR)%len(y);ix=(i0+np.arange(min(len(x),len(y))))%len(y);y[ix]+=x[:len(ix)]
    return y
S=lambda p,a=None,b=None:cut(L(p,a,b),-40)
def j(f):return [f]
def g_salle():
    x,f,a=seg('salle',46,'Chatter|Inside');y=boucle(x,f);y/=np.sqrt((y**2).mean());y*=.08;y=salle(y,1.2,.16,3200)[:len(y)]*1.0
    y=boucle(np.concatenate([y,y[:SR]]),1.);e=[S('son/glasses-handle-03-ntg-2.ogg',0,.95),S('son/wine-glass-hit-higher-pitch.ogg',1.04,2.4),S('son/rummage-antique-cutlery-09.ogg',0,1.0),S('son/cupboard-dishes-05.ogg',.2,1.95),S('son/moving-china-plates-002.ogg',0,2.5),S('son/cuttlery-fumble-light-5.ogg'),S('son/cuttlery-fumble-medium-6.ogg')]
    return semer(y,e,17,.16,.12),a
def g_bataille():
    x,f,a=seg('bataille',36,'Battle|Crowd|Yell');y=boucle(x,f);y/=np.sqrt((y**2).mean());y*=.1
    e=[S('son/weapon-impact-parry-01.ogg'),S('cc/oc-weapswrd_swordclash_os_01.ogg'),S('cc/oc-weapswrd_swordscrape_os_01.ogg'),S('son/plate-impact-hard-02.ogg'),S('son/chainmail-impact-hard-03.ogg')];return semer(y,e,46,.34,.2,.2),a
def g_forge():
    b=L('son/medieval-smithy-24-bellows-fire-oven-accent.ogg',10,49);y=boucle(b,3.);y/=np.sqrt((y**2).mean());y*=.03;h=[S('cc/oc-metlimpt_hammeranvil_os_01.ogg'),S('son/medieval-smithy-08-anvil-hits-tree-hits.ogg',.3,1.2)];T=len(y)/SR;t=1.
    while t<T-2:
        for k in range(rg.integers(4,8)):
            x=salle(pan(pitch(pk(h[0] if rg.random()<.75 else h[1]),rg.uniform(.94,1.07)),rg.uniform(-.25,.15))*rg.uniform(.35,.6),1.2,.16,4000);i=int(t*SR);ix=(i+np.arange(len(x)))%len(y);y[ix]+=x
            if rg.random()<.35:
                x2=x*.3;i=int((t+.19)*SR);ix=(i+np.arange(len(x2)))%len(y);y[ix]+=x2
            t+=rg.uniform(.95,1.15)
            if t>T-1:break
        t+=rg.uniform(1.8,3.2)
    return y,0
def g_cheval():
    x,f,a=seg('cheval',11.6,'Clip',f=.8,a=.62);return boucle(x,f),a
G=lambda k,d,w,**o:(lambda:(lambda r:(boucle(r[0],r[1]),r[2]))(seg(k,d,w,**o)))
T0=lambda k:(lambda:(lambda r:(boucle(np.concatenate([r[0]]),1.5),0))(tout(k)))
def dense(g,k=3,n=True):   # superpose la boucle à elle-même, décalée, pour remplir les silences, puis égalise
    def f():
        y,a=g();N=len(y);z=y.copy()
        for i in range(1,k):z+=np.roll(y,int(N*(i*.382%1)),0)[:,::(-1 if i%2 else 1)]*(.8 if i%2 else .65)
        return (nivelle(z) if n else z),a
    return f
def nivelle(y,pas=.25,f=1.5,h=10):   # remonte les passages trop faibles (gain lent et circulaire)
    w=int(pas*SR);n=len(y)//w;e=np.sqrt(np.array([(y[i*w:(i+1)*w]**2).mean() for i in range(n)])+1e-12);k=int(f/pas)|1;h_=np.hanning(k+2)[1:-1];h_/=h_.sum();c=lambda v:np.convolve(np.concatenate([v[-k:],v,v[:k]]),h_,'same')[k:-k];e=np.sqrt(c(e**2));m=np.sqrt((e**2).mean());g=c(np.clip((m/e)**.6,10**(-6/20),10**(h/20)));return y*np.interp((np.arange(len(y))/w),np.concatenate([[-.5],np.arange(n)+.5,[n+.5]]),np.concatenate([[g[-1]],g,[g[0]]]))[:,None]
# id : (nom, groupe, fabrication, force LUFS, crédit)
A={
'salle':('Salle du banquet','Au château',g_salle,-25,'Sonniss'),'taverne':('Taverne','Au château',G('taverne',44,'Chatter|Inside'),-25,'Moodist'),'murmures':('Murmures de la cour','Au château',G('murmures',44,'Chatter|Inside'),-27,'CC0'),
'cuisine':('Cuisines','Au château',dense(G('cuisine2',44,'Dishes|Cutlery|Chop|Fry|Cupboard'),3),-28,'Sonniss'),'feu':('Feu de cheminée','Au château',dense(G('feu2',42,'Fire|Crackle',f=2.),3),-31,'Moodist'),'chapelle':('Chants de la chapelle','Au château',dense(G('chapelle',54,'Choir|Chant|Singing',f=4.,mus=False),1),-23,'Sonniss'),
'forge':('Forge','Au château',g_forge,-27,'Meta, Sonniss'),'chaudron':('Chaudron','Au château',T0('chaudron2'),-27,'mattj99'),
'marche':('Marché','Dehors',G('marche',46,'Horse|Clip|Animal|Speech'),-25,'Sonniss'),'village':('Village','Dehors',T0('village2'),-26,'Sonniss'),'tournoi':('Foule du tournoi','Dehors',G('tournoi',44,'Cheer|Crowd|Applause'),-24,'Sonniss'),'bataille':('Bataille','Dehors',g_bataille,-22,'Sonniss, Meta'),'cheval':('À cheval','Dehors',g_cheval,-26,'Sonniss'),
'pluie':('Pluie','Dehors',G('pluie',44,'Rain'),-28,'Sonniss'),'orage':('Orage','Dehors',T0('orage'),-24,'Sonniss'),'neige':('Tempête de neige','Dehors',G('blizzard2',44,'Wind|Ocean'),-26,'Sonniss'),'vent':('Vent dans les couloirs','Dehors',G('vent',28,'Whale|Wind|Howl',f=3.),-28,'Sonniss'),
'foret':('Forêt','Nature',dense(G('foret',46,'Bird|Chirp'),2),-29,'Sonniss'),'nuit':("Nuit d'été",'Nature',dense(G('nuit',46,'Cricket|Owl'),2),-29,'Sonniss'),'loups':('Loups au loin','Nature',dense(G('loups',50,'Howl|Canid'),1),-27,'Sonniss'),'corbeaux':('Corbeaux','Nature',dense(G('corbeaux',44,'Crow|Caw'),3),-28,'Sonniss'),'riviere':('Rivière','Nature',T0('riviere'),-29,'Sonniss'),'marais':('Marais','Nature',G('marais',44,'Frog|Croak'),-28,'Sonniss'),'mer':('Bord de mer','Nature',T0('mer'),-26,'Sonniss'),'bateau':('Bateau à voile','Nature',G('bateau',44,'Sail|Boat|Wind$'),-26,'Moodist'),
'cachot':('Cachot humide','Mystère',T0('cachot'),-29,'Sonniss'),'grotte':('Grotte','Mystère',G('grotte',46,'Drip|Whale|Gurg|Sonar',mus=False),-27,'Sonniss'),'crypte':('Crypte hantée','Mystère',G('crypte2',44,'Rumble|Boat|Ocean',mus=False),-27,'Sonniss'),
}
def lufs(x):
    e=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-af','ebur128','-f','null','-'],input=x.astype(np.float32).tobytes(),capture_output=True).stderr.decode(errors='replace');return float(re.findall(r'I:\s+(-?[\d.]+) LUFS',e)[-1])
def lim(x,c=.8):   # limiteur doux et circulaire
    e=np.abs(x).max(1);w=int(.004*SR);from_=np.maximum.reduceat(e,np.arange(0,len(e),w));g=np.minimum(1,c/np.maximum(from_,1e-9));g=np.minimum(np.minimum(g,np.roll(g,1)),np.roll(g,-1));k=np.hanning(7);k/=k.sum();g=np.convolve(np.concatenate([g[-6:],g,g[:6]]),k,'same')[6:-6];t=np.arange(len(e))/w;return np.clip(x*np.interp(t,np.arange(len(g))+.5,g)[:,None],-.97,.97)
if __name__=='__main__':
    out=sys.argv[1];i,n=int(sys.argv[2]),int(sys.argv[3]);m=sys.argv[4] if len(sys.argv)>4 else '.';os.makedirs(out,exist_ok=True);r=[]
    for k,(nom,gr,fab,cible,cr) in list(A.items())[i::n]:
        if not re.search(m,k):continue
        y,a=fab();so=butter(2,35,'high',fs=SR,output='sos');y=sosfiltfilt(so,np.concatenate([y[-SR:],y,y[:SR]]),axis=0)[SR:-SR]
        y=lim(y*10**((cible-lufs(y))/20));l=lufs(y);y=lim(y*10**((cible-l)/20)) if abs(cible-l)>.7 else y;l=lufs(y);N=len(y);z=np.concatenate([y[-P:],y,y[:P]]);p=f'{out}/{k}.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k','-abr','1','-map_metadata','-1',p],input=z.astype(np.float32).tobytes(),check=True)
        os.makedirs(out+'_pc',exist_ok=True);subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libopus','-b:a','80k','-vbr','on','-map_metadata','-1',f'{out}_pc/{k}.opus'],input=z.astype(np.float32).tobytes(),check=True)
        r.append({'id':k,'n':nom,'g':gr,'d':round(N/SR,5),'cr':cr,'lufs':l,'debut':a,'ko':os.path.getsize(p)//1024});print(r[-1],flush=True)
    json.dump(r,open(f'{out}/_{i}.json','w'),ensure_ascii=False)
