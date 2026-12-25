# Fabrique les bruitages du banquet a partir des prises d'origine : sfx.py dossier_sortie [motif]
import subprocess,numpy as np,sys,os,json,re
R='/tmp/claude-0/s/030500048425/scratchpad/bib/';SR=44100;rng=np.random.default_rng(7)
def L(p,a=None,b=None,sr=SR):
    c=['ffmpeg','-v','error']+(['-ss',str(a)] if a is not None else [])+(['-to',str(b)] if b is not None else [])+['-i',R+p,'-ac','2','-ar',str(sr),'-f','f32le','-']
    x=np.frombuffer(subprocess.run(c,capture_output=True).stdout,np.float32).reshape(-1,2).astype(np.float64)
    assert len(x)>200,(p,len(x));return x
def cut(x,db=-46):   # enleve les silences autour
    e=np.abs(x).max(1);t=e.max()*10**(db/20);i=np.nonzero(e>t)[0];return x[max(0,i[0]-200):min(len(x),i[-1]+2500)]
def fade(x,a=.003,b=.06):
    x=x.copy();n=min(len(x)//3,int(a*SR));m=min(len(x)//2,int(b*SR));x[:n]*=np.linspace(0,1,n)[:,None];x[-m:]*=np.linspace(1,0,m)[:,None]**1.5;return x
def pk(x,db=-1):return x*(10**(db/20)/max(1e-9,np.abs(x).max()))
def pitch(x,r):   # vitesse r (>1 plus aigu)
    n=int(len(x)/r);t=np.arange(n)*r;i=np.minimum(t.astype(int),len(x)-2);f=(t-i)[:,None];return x[i]*(1-f)+x[i+1]*f
def pan(x,p):    # -1 gauche, 1 droite
    m=x.mean(1);a=(p+1)*np.pi/4;return np.stack([m*np.cos(a),m*np.sin(a)],1)*1.2
def mix(evs,d):
    o=np.zeros((int(d*SR),2))
    for t,x in evs:
        i=int(t*SR);n=min(len(x),len(o)-i)
        if n>0:o[i:i+n]+=x[:n]
    return o
def salle(x,t=1.6,w=.22,br=3500):   # reverberation de grande salle
    from scipy.signal import fftconvolve,butter,sosfilt
    n=int(t*SR);h=rng.normal(size=(n,2))*np.exp(-6.9*np.arange(n)/n)[:,None];h=sosfilt(butter(2,[180,br],'band',fs=SR,output='sos'),h,axis=0);h/=np.sqrt((h**2).sum(0))
    y=np.concatenate([x,np.zeros((int(n*.75),2))]);r=np.stack([fftconvolve(y[:,k],h[:,k])[:len(y)] for k in(0,1)],1);r=np.roll(r,int(.018*SR),0);r[:int(.018*SR)]=0;return y*(1-w*.5)+r*w*1.6
def glass():return [cut(L(f'cc/{f}.ogg')) for f in V if 'glass' in f and 'breaking' not in f]
V=[f[:-4] for f in sorted(os.listdir(R+'cc'))]
def trinque():
    c=[cut(L('son/wine-glass-hit-higher-pitch.ogg',a,b),-40) for a,b in((1.04,2.6),(.17,1.0),(4.77,5.9))]+[cut(L('son/glasses-handle-03-ntg-2.ogg',0,.95),-40)]
    ev=[];t=0
    for k,(dt,r,p,v) in enumerate([(0,1,-.2,1),(.21,1.09,.4,.8),(.17,.94,-.5,.9),(.11,1.18,.1,.55),(.26,1.03,.55,.85),(.13,.9,-.35,.6),(.24,1.12,.0,.8)]):
        t+=dt;ev.append((t,pan(pk(pitch(c[k%3 if k!=3 else 3],r)),p)*v))
    return salle(mix(ev,t+1.4),1.1,.12,6000)
def marche():   # huit gardes au pas, sans reverberation (sinon on croit entendre de l'eau)
    s=[cut(L(f'cc/{f}.ogg')) for f in V if 'shoeconcretewalk' in f];g=[cut(L(f'cc/{f}.ogg')) for f in V if 'movementwithgear' in f];ev=[]
    for k in range(13):
        T=.1+k*.52;acc=1 if k%2==0 else .85
        for q in range(8):
            d=rng.normal(0,.026);x=pitch(pk(s[rng.integers(len(s))]),rng.uniform(.8,1.0));ev.append((max(0,T+d),pan(x,rng.uniform(-.8,.8))*acc*rng.uniform(.5,.9)))
        if g and k%2==0:ev.append((T+.05,pan(pk(g[rng.integers(len(g))]),rng.uniform(-.5,.5))*.2))
    return fade(mix(ev,7.1),.003,.5)
def pas():
    s=[cut(L(f'cc/{f}.ogg')) for f in V if 'shoeconcretewalk' in f];ev=[(.1+k*.62+rng.normal(0,.012),pan(pitch(pk(s[k%len(s)]),.86+.04*(k%2)),-.6+k*.17)*(.45+.07*k)) for k in range(8)];return salle(mix(ev,5.6),2.2,.4,2600)
def duel():
    par=cut(L('son/weapon-impact-parry-01.ogg'));cl=cut(L('cc/oc-weapswrd_swordclash_os_01.ogg'));sc=cut(L('cc/oc-weapswrd_swordscrape_os_01.ogg'));sl=cut(L('son/sword-slide-swish.ogg'));ev=[];t=.35
    for k,(dt,w,r,v) in enumerate([(0,par,1,1),(.62,cl,1.06,.8),(.44,par,1.12,.85),(.88,par,.93,1),(.38,par,1.2,.7),(.36,cl,.95,.8),(.95,sc,1,.7),(.75,par,1.04,.95),(.42,cl,1.12,.75),(.34,par,.97,1)]):
        t+=dt;ev.append((t,pan(pk(pitch(w,r)),(-.35,.35,.1)[k%3])*v))
        if k%2==0:ev.append((max(0,t-.28),pan(pk(pitch(sl,1.1+.05*(k%3))),(.4,-.4)[k//2%2])*.3))
    return salle(mix(ev,t+1.0),1.2,.16,5000)
def verse():
    x=cut(L('son/pouring-wine-002.ogg'),-40);return x
def aiguise():
    x=L('son/kitchen-knife-sharpening.ogg',4.3,8.5);return salle(x,.8,.1,5000)
def galop():return cut(L('son/g4f-sfx06-horses-walking-on-stone-03.ogg',.55,8.95))
S={ # id : (fabrication, credit)
'trinque':(trinque,'Sonniss'),'marche-gardes':(marche,'Meta, Sonniss'),'pas-couloir':(pas,'Meta'),'duel':(duel,'Meta, Sonniss'),'verser-vin':(verse,'Sonniss'),'aiguiser':(aiguise,'Sonniss'),'sabots':(galop,'Sonniss'),
'bouchon':(lambda:cut(L('son/cork-pop-strong-classic.ogg')),'Sonniss'),
'grande-porte':(lambda:salle(L('son/door-medieval-open-16.ogg',.08,5.4),1.4,.12),'Sonniss'),'porte-ferme':(lambda:salle(L('son/pm-hd-source-39-door-close-long-creak-creaking.ogg',1.95,5.6),1.4,.14),'Sonniss'),
'tambours':(lambda:cut(L('cc/oc-muscstngr_marchingsnare_os_01.ogg')),'Meta'),'cheval2':(lambda:cut(L('cc/oc-anmlhors_horseneigh_os_01.ogg')),'Meta'),
'couverts':(lambda:cut(L('son/rummage-antique-cutlery-09.ogg')),'Sonniss'),'rot2':(lambda:cut(L('cc/oc-hmnburp_burp_os_03.ogg')),'Meta'),'gros-rot':(lambda:cut(L('son/jm-burp-long-reg-end-raise-up.ogg',16.6,20.35)),'Sonniss'),
'chaise':(lambda:cut(L('son/chair-fiberglas-metal-legs-slide-tile-series.ogg',2.2,4.2)),'Sonniss'),'chaise-b':(lambda:cut(L('son/chair-fiberglas-metal-legs-slide-tile-series.ogg',5.25,6.4)),'Sonniss'),'pieces':(lambda:cut(L('cc/cc-80-cc0-rp-item-coins-04.ogg'),-60),'CC0'),'pas':(lambda:fade(L('plus/footsteps-wooden-stairs-down-80-fpm-loop.ogg',0,6.2),.003,.5),'Sonniss'),'pas-b':(lambda:fade(L('plus/foley-footsteps-asphalt-boot-walk-fast-run-jog-close.ogg',0,6),.003,.4),'Sonniss'),'pas-c':(lambda:fade(L('plus/fs-metal-soldier-walk-n01.ogg')),'Sonniss'),'bourse':(lambda:cut(L('son/coins-pouch-leather-drop-into-takes-3.ogg',4.05,5.5)),'Sonniss'),
'des':(lambda:cut(L('son/dice-on-hard-wood-throw-and-roll-standard-2-two-dice-vintage.ogg') if os.path.exists(R+'son/dice-on-hard-wood-throw-and-roll-standard-2-two-dice-vintage.ogg') else L([ 'son/'+f for f in os.listdir(R+'son') if f.startswith('dice-on-hard-wood')][0])),'Sonniss'),
'acclamations':(lambda:cut(L('son/audience-cheers-13.ogg')),'Sonniss'),'hourra':(lambda:L([ 'son/'+f for f in os.listdir(R+'son') if f.startswith('gaf-sfx03-audience')][0],16.0,23.9),'Sonniss'),'rires-salle':(lambda:cut(L('son/sitcom-studio-crowd-laughter-10.ogg')),'Sonniss'),
'rire-homme':(lambda:cut(L('cc/oc-voxlaff_male02laugh_os_02.ogg')),'Meta'),'rire-femme':(lambda:cut(L('cc/oc-voxlaff_female02laugh_os_02.ogg')),'Meta'),
'victoire2':(lambda:cut(L('cc/oc-muscstngr_victoryorchestral_os_02.ogg')),'Meta'),'defaite2':(lambda:cut(L('cc/oc-muscstngr_lossorchestral_os_02.ogg')),'Meta'),
'corps':(lambda:salle(pk(cut(L([ 'son/'+f for f in os.listdir(R+'son') if f.startswith('rl-bodyfall-wood')][0]))),.9,.14),'Sonniss'),
'poignard':(lambda:cut(L('son/gore-impact-stab-dagger-in-bodyparts-flesh.ogg',0,2.2)),'Sonniss'),'cle':(lambda:salle(cut(L('cc/oc-mechlock_doorunlockkey_os_03.ogg')),1.1,.14),'Meta'),'chaines':(lambda:cut(L('cc/oc-chainmvmt_chainscreepy_os_02.ogg')),'Meta'),
'rire-malefique':(lambda:salle(cut(L('cc/oc-voxlaff_evillaugh_os_01.ogg')),1.8,.2),'Meta'),'cri-femme':(lambda:cut(L('son/female-scream-005.ogg')),'Sonniss'),
'epees':(lambda:salle(cut(L('son/weapon-impact-parry-01.ogg')),1,.14,6000),'Sonniss'),'fleche':(lambda:cut(L('son/hawk-s-arrow-flies-bow-and-arrow-shoot-2.ogg')),'Sonniss'),
'charge':(lambda:L([ 'son/'+f for f in os.listdir(R+'son') if f.startswith('gaf-sfx03-war-unit-small-crowd-mixed')][0],0,5.3),'Sonniss'),'cri-guerre':(lambda:cut(L([ 'son/'+f for f in os.listdir(R+'son') if f.startswith('gaf-sfx03-war-unit-solo')][0],13.4,16.5)),'Sonniss'),
'poing':(lambda:cut(L([ 'cc/'+f+'.ogg' for f in V if 'punchharder' in f][0])),'Meta'),'canon':(lambda:cut(L([ 'son/'+f for f in os.listdir(R+'son') if f.startswith('howitzer-m101-c1')][0])),'Sonniss'),
'corbeau':(lambda:cut(L('son/bird-crow-call-caw-squawk-close-01.ogg')),'Sonniss'),'dragon2':(lambda:cut(L('son/creature-dragon-roar-01.ogg')),'Sonniss'),'troll':(lambda:cut(L('son/troll-monster-growl-long-05.ogg')),'Sonniss'),
'sortilege':(lambda:cut(L('son/arcane-spell-doppler-shift-03.ogg')),'Sonniss'),'boule-feu':(lambda:cut(L('son/fire-spell-dragon-trap-03.ogg')),'Sonniss'),'portail':(lambda:cut(L('son/dark-portal-wind-effect-04.ogg')),'Sonniss'),'tonnerre2':(lambda:L('son/thunder-very-close-rain-08.ogg',.85,8.5),'Sonniss'),
'enclume':(lambda:cut(L('cc/oc-metlimpt_hammeranvil_os_01.ogg')),'Meta'),'poule':(lambda:cut(L('cc/oc-birdfowl_chicken_os_01.ogg')),'Meta'),'grimoire':(lambda:cut(L([ 'son/'+f for f in os.listdir(R+'son') if f.startswith('magic-generic-haunted')][0])),'Sonniss'),
}
if __name__=='__main__':
    out=sys.argv[1];m=sys.argv[2] if len(sys.argv)>2 else '.';os.makedirs(out,exist_ok=True);r=[]
    for k,(f,c) in S.items():
        if not re.search(m,k):continue
        try:x=fade(pk(f(),-1.2))
        except Exception as e:print('!!',k,repr(e)[:120]);continue
        mono=np.abs(x[:,0]-x[:,1]).max()<.01;p=f'{out}/{k}.mp3'
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-']+(['-ac','1'] if mono else [])+['-c:a','libmp3lame','-q:a','4','-map_metadata','-1','-write_xing','1',p],input=x.astype(np.float32).tobytes(),check=True)
        r.append((k,round(len(x)/SR,2),os.path.getsize(p)))
    print(len(r),'sons',sum(a[2] for a in r)//1024,'Ko')
