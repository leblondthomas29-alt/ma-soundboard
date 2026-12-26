# Assemble les deux versions à partir de src/ : PC -> app/, web -> /home/user/soundboard/
import re,shutil,os,sys
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));S=P+'/src/';A=P+'/app/';W='/home/user/soundboard/'
h=open(S+'index.html').read()
import json
V=json.load(open(A+'package.json'))['version'];V=V[:-2] if V.endswith('.0') else V
def garde(t,oui,non):t=re.sub(rf'<!--{non}-->.*?<!--/{non}-->\n?','',t,flags=re.S);return t.replace(f'<!--{oui}-->','').replace(f'<!--/{oui}-->','')
# Espaces insécables du français : jamais de « ? » ou de « » » seul au début d'une ligne
NB='\u00a0'
def insec(t):t=t.replace('« ','«'+NB).replace(' »',NB+'»');return re.sub(r"(?<=[\wÀ-ÿ»)’'.…%]) (?=[?!:;](?:['\"\s<\u00a0]|$))",NB,t)
def copier(a,b):
    if a.endswith(('.js','.html','.json')) and 'qr.js' not in a:open(b,'w').write(insec(open(a).read()).replace('@V@',V))
    else:shutil.copy(a,b)
for d,oui,non,don in((A,'PC','WEB','pc'),(W,'WEB','PC','web')):
    open(d+'index.html','w').write(insec(garde(h,oui,non)).replace('@V@',V));copier(S+f'donnees_{don}.js',d+'donnees.js')
    for f in ['style.css','logos.json','audio.js','app.js','fond.js','logos.js','categories.js','verif.js','depart.js','rubik.woff2']+(['pc.js','qr.js'] if oui=='PC' else []):
        if os.path.exists(S+f):copier(S+f,d+f)
# Logos : tous d'un coup pour le PC ; pour la page web, ceux du premier écran, puis le reste (icones2.js)
t=open(S+'icones.js').read();tete,corps=t.split('const ICO=',1);ico=json.loads(corps.strip().rstrip(';'));ecrire=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('","','",\n"')
dw=open(S+'donnees_web.js').read();sons=[json.loads(l.rstrip(',')) for l in re.search(r'^sons:\[\n(.*?)\n\]',dw,re.S|re.M).group(1).split('\n')]
debut={'musical-notes'}|{e[10] for e in sons[:48]}|{n for n in ico if re.search(r'''["']'''+re.escape(n)+r'''["']''',dw[dw.index('\nscenes:'):] if '\nscenes:' in dw else '')}
open(A+'icones.js','w').write(tete+'const ICO='+ecrire(ico)+",SUITE='';\n")
open(W+'icones.js','w').write(tete+'const ICO='+ecrire({k:v for k,v in ico.items() if k in debut})+",SUITE='icones2.js';\n")
open(W+'icones2.js','w').write(tete+'Object.assign(ICO,'+ecrire({k:v for k,v in ico.items() if k not in debut})+');\n')
print('logos au premier écran',len(debut),'sur',len(ico))
for f in os.listdir(S+'pc'):copier(S+'pc/'+f,A+f)   # processus principal et télécommande
# Musiques et ambiances : Opus pour le PC, MP3 pour la page web
L=os.environ.get('LIB','/tmp/claude-0/s/030500048425/scratchpad/lib')
import json
for d,ext,m,a in((A,'.opus','mus_pc','amb_pc'),(W,'.mp3','mus','amb_tour')):
    don=open(d+'donnees.js').read()
    for genre,src in(('fond',m),('ambiances',a)):
        cle='musiques' if genre=='fond' else 'ambiances'
        bloc=re.search(rf'^{cle}:\[\n(.*?)\n\]',don,re.S|re.M).group(1);noms=[json.loads(l.rstrip(','))[3] for l in bloc.split('\n')]
        os.makedirs(d+genre,exist_ok=True)
        for n in noms:
            de,vers=f'{L}/{src}/{n}{ext}',f'{d}{genre}/{n}{ext}'
            if os.path.exists(de) and(not os.path.exists(vers) or os.path.getmtime(de)>os.path.getmtime(vers)):shutil.copy(de,vers)
            assert os.path.exists(vers),vers   # sans la bibliothèque d'origine, les fichiers déjà rangés suffisent
        for f in os.listdir(d+genre):
            if f[:-len(ext)] not in noms:os.remove(d+genre+'/'+f)
        print(d,genre,len(noms))
# Page web : les sons d'un même groupe sont réunis dans un petit lot (moins de téléchargements sur téléphone)
t=open(W+'donnees.js').read();m=re.search(r'^sons:\[\n(.*?)\n\]',t,re.S|re.M);L=[json.loads(l.rstrip(',')) for l in m.group(1).split('\n')];lots=[];cle=None
for e in L:
    b=open(W+e[4],'rb').read();k=(e[2],e[3])
    if not lots or len(lots[-1])+len(b)>(1.6e5 if len(lots)==1 else 2.4e5) or k!=cle and len(lots[-1])>1.2e5:lots.append(bytearray())
    cle=k;a=len(lots[-1]);lots[-1]+=b;e[4]=[len(lots)-1,a,len(lots[-1])]
shutil.rmtree(W+'lots',ignore_errors=True);os.makedirs(W+'lots')
import hashlib   # le nom d'un lot change avec son contenu : un téléphone ne peut pas mélanger un ancien lot et une nouvelle page
noms=[f'lots/{i:02d}-{hashlib.sha256(b).hexdigest()[:6]}.mp3' for i,b in enumerate(lots)]
for n,b in zip(noms,lots):open(W+n,'wb').write(b)
for e in L:i,a,z=e[4];e[4]=f'{noms[i]}#{a}-{z}'
t=t[:m.start(1)]+',\n'.join(json.dumps(e,ensure_ascii=False,separators=(',',':')) for e in L)+t[m.end(1):]
# Ces ambiances ont été tournées (tourner.py) : elles partent du début
t=re.sub(r'^ambiances:\[\n.*?\n\]',lambda m:re.sub(r'^(\["a-.*"),[\d.]+\]',r'\1]',m.group(0),flags=re.M),t,flags=re.S|re.M)
open(W+'donnees.js','w').write(t);print('lots',len(lots),max(map(len,lots))//1000,'ko au plus')
for d in (A,W):t=open(d+'archives.json').read();open(d+'archives.json','w').write(insec(t))
# Tous les scripts d'une page partagent les mêmes noms : on les lit bout à bout, dans l'ordre, pour attraper un nom déclaré deux fois
import subprocess,tempfile
for d in (A,W):
    l=re.findall(r'<script src="([^"]+)"',open(d+'index.html').read())+(['icones2.js'] if d==W else [])
    with tempfile.NamedTemporaryFile('w',suffix='.js') as f:
        f.write('\n;'.join(open(d+x).read() for x in l));f.flush();r=subprocess.run(['node','--check',f.name],capture_output=True,text=True);assert not r.returncode,d+' : '+r.stderr[-400:]
    print(len(l),'scripts sans nom en double')
print('ok')
