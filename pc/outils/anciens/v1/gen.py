import json,re,unicodedata,urllib.parse,subprocess,os,shutil
from concurrent.futures import ThreadPoolExecutor
S='/tmp/claude-0/s/030500048425/scratchpad/';R='https://raw.githubusercontent.com/2ec0b4/kaamelott-soundboard/master/sounds/';W='/home/user/soundboard/sons/'
old=json.load(open('sons.json'));d=json.load(open(S+'k.json'));who={x['file']:x['character'] for x in d}
if len(old)<100:
    keys={'cest_pas_faux1':1,'on_en_a_gros':2,'le_gras_cest_la_vie':3,'elle_est_ou_la_poulette':5}
    L=[[i,n,c,u,keys.get(i[2:],0) if c=='Kaamelott' else k,who.get(u.split('/')[-1],'Sylvain Durif' if c.startswith('Chr') else '')] for i,n,c,u,k in old]
    L[3:3]=[['b-cuillere','Cuillère','Kaamelott',R+'cuillere.mp3',4,who['cuillere.mp3']],['b-cuillere_2','Cuillère (2)','Kaamelott',R+'cuillere_2.mp3',0,who['cuillere_2.mp3']]]
    have={urllib.parse.unquote(x[3].split('/')[-1]) for x in L}
    for x in d:
        f=x['file']
        if f in have: continue
        have.add(f);L.append(['b-'+f[:-4],re.sub(r'\s+',' ',x['title']).strip(),'Kaamelott',R+urllib.parse.quote(f),0,x['character']])
    json.dump(L,open('sons.json','w'),ensure_ascii=False)
L=json.load(open('sons.json'));web={};used=set()
def get(x):
    f=urllib.parse.unquote(x[3].split('/')[-1]);n=unicodedata.normalize('NFD',f[:-4]).encode('ascii','ignore').decode();n=re.sub(r'[^A-Za-z0-9_-]+','-',n)[:80].strip('-')
    return x,f,n
for x,f,n in map(get,L):
    while n in used:n+='-b'
    used.add(n);web[x[3]]='sons/'+n+'.mp3'
def dl(u):
    o=W+web[u][5:]
    if not os.path.exists(o):subprocess.run(['curl','-sf','-m','30','--retry','2','-o',o,u],check=True)
list(ThreadPoolExecutor(12).map(dl,web));json.dump(web,open('web.json','w'));print(len(L),len(os.listdir(W)))
