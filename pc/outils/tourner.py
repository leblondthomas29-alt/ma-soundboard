# Page web : chaque boucle d'ambiance commence à son meilleur moment, donc au début du fichier. Elle démarre ainsi dès les premières secondes reçues.
# tourner.py <dossier des opus> <dossier de sortie>. Le fichier garde la même forme : [fin de boucle] + boucle + [début de boucle]
import sys,json,re,os,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
SR=44100;P=SR//2;PB=int(.25*SR);src,out=sys.argv[1:3];os.makedirs(out,exist_ok=True)
t=open(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/src/donnees_web.js').read()
L=[json.loads(l.rstrip(',')) for l in re.search(r'^ambiances:\[\n(.*?)\n\]',t,re.S|re.M).group(1).split('\n')]
def lire(p):return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ar',str(SR),'-ac','2','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2)
def un(e):
    f,d,dep=e[3],e[4],e[6] if len(e)>6 else 0;x=lire(f'{src}/{f}.opus');N=round(d*SR);y=np.roll(x[PB:PB+N],-round(dep*SR),0);assert len(y)==N,(f,len(x),N)
    z=np.concatenate([y[-P:],y,y[:P]]);p=f'{out}/{f}.mp3'
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-c:a','libmp3lame','-b:a','112k','-abr','1','-map_metadata','-1',p],input=z.tobytes(),check=True)
    # contrôle : pas de saut au raccord, et la même force que l'original
    r=lire(p);a,b=PB,PB+N;saut=np.abs(r[b-200:b+200]-r[a-200:a+200]).max();return f,dep,round(float(saut),4),round(20*np.log10(np.sqrt((r[a:b]**2).mean())/np.sqrt((x[PB:PB+N]**2).mean())),2)
R=list(ThreadPoolExecutor(4).map(un,L));print(len(R),'ambiances ; raccord le moins bon',max(x[2] for x in R),'; écart de force',min(x[3] for x in R),'à',max(x[3] for x in R),'dB')
