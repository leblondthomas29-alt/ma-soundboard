# Les autres répliques de Kaamelott (archives) pour la page web : en mono, réunies dans des lots de 600 ko au plus.
# La page ne peut pas dépasser 256 Mo en tout : c'est ici qu'on gagne de la place. Source : pc/app/archives.json et ses fichiers.
import json,os,subprocess,hashlib,glob,tempfile
from concurrent.futures import ThreadPoolExecutor
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A=P+'/app/';W=os.path.dirname(P)+'/web/'
L=[json.loads(l.rstrip().rstrip(',')) for l in open(A+'archives.json') if l.startswith('["')]
def coder(e):   # dans un vrai fichier, pas un tuyau : ffmpeg revient noter la longueur exacte au début
    with tempfile.NamedTemporaryFile(suffix='.mp3') as t:
        subprocess.run(['ffmpeg','-v','error','-y','-i',A+e[3],'-map','0:a','-map_metadata','-1','-ac','1','-ar','44100','-c:a','libmp3lame','-q:a','6','-id3v2_version','0',t.name],check=True);return open(t.name,'rb').read()
with ThreadPoolExecutor(3) as x:B=list(x.map(coder,L))
lots=[]
for e,b in zip(L,B):
    if not lots or len(lots[-1])+len(b)>6e5:lots.append(bytearray())
    a=len(lots[-1]);lots[-1]+=b;e[3]=(len(lots)-1,a,a+len(b))
noms=[f'sons/a{i:02d}-{hashlib.sha256(b).hexdigest()[:6]}.mp3' for i,b in enumerate(lots)]
for f in glob.glob(W+'sons/lot*.mp3')+glob.glob(W+'sons/a[0-9][0-9]-*.mp3'):os.remove(f)
for n,b in zip(noms,lots):open(W+n,'wb').write(b)
for e in L:i,a,z=e[3];e[3]=f'{noms[i]}#{a}-{z}'
open(W+'archives.json','w').write('[\n'+',\n'.join(json.dumps(e,ensure_ascii=False,separators=(',',':')) for e in L)+'\n]')
print(len(L),'répliques,',len(lots),'lots,',round(sum(map(len,lots))/1e6,1),'Mo')
