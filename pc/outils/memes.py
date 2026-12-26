# Les sons cultes (mèmes, films, jeux…) : python3 outils/memes.py [--garder]  puis  python3 outils/construire.py
#   --garder : garde les fichiers déjà faits ; --seulement=nom,nom : refait seulement ces sons, déjà dans la liste (quelques secondes)
# La liste est dans outils/cultes.txt : une ligne « @Catégorie/Titre », puis une ligne par son :
#   nom court | nom affiché | d'où il vient ou année | logo | fichier sur MyInstants | [début-fin, en secondes, pour n'en garder qu'un bout]
# Tout est fourni avec l'application (app/sons/m-….mp3, en stéréo) ; la page reçoit le bout utile, plus léger, dans web/v2. Les plus connus sont en premier dans chaque titre.
import json,os,re,subprocess,sys
import numpy as np
from concurrent.futures import ProcessPoolExecutor
ICI=os.path.dirname(os.path.abspath(__file__));P=os.path.dirname(ICI);sys.path.insert(0,ICI)
from mesure import lire,mesure,SR
MI='https://www.myinstants.com/media/sounds/';WEB=P+'/../web/';SONS=P+'/app/sons/';TMP=os.environ.get('MEMES_TMP','/tmp/memes');FONDU=.35;GARDER='--garder' in sys.argv
def lignes():
    t=''
    for l in open(ICI+'/cultes.txt',encoding='utf-8').read().strip().split('\n'):
        if l[0]=='@':t=l[1:].split('/');continue
        x=l.split('|');c=[float(v) for v in x[5].split('-')] if len(x)>5 else None;yield dict(id='b-m-'+x[0],f='m-'+x[0]+'.mp3',nom=x[1],qui=x[2],ico=x[3],src=x[4],cat=t[0],g=t[1],c=c)
def ff(p,v,*o):subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-vn',*o,'-map_metadata','-1',v],check=True)
def un(m):
    p=f"{TMP}/{m['f']}";w=WEB+'v2/'+m['f'];v=SONS+m['f']
    if not os.path.exists(p) or os.path.getsize(p)<800:subprocess.run(['curl','-sfL','-m','30','-A','Mozilla/5.0','-o',p,MI+m['src']+'.mp3'],check=True)
    g,a,b,D,l=mesure(p,*(m['c'] or ()));b=min(b,D);c=bool(m['c']) and b<D-.05
    pic=float(np.abs(lire(p)[int(a*SR):int(b*SR)]).max());fort=pic>1.6;baisse=f',volume={.9/pic:.4f}' if fort else ''   # enregistré beaucoup trop fort : remis à une force normale, sinon il sature
    bout=lambda a,b:f'atrim={a}:{b},asetpts=PTS-STARTPTS'+baisse+(f',afade=t=out:st={b-a-FONDU:.3f}:d={FONDU}' if c else '')
    if not GARDER or not os.path.exists(w):ff(p,w,'-ac','1','-ar','44100','-af',bout(a,b),'-c:a','libmp3lame','-q:a','5')   # la page : une voie, avec une fin adoucie s'il est coupé
    if not GARDER or not os.path.exists(v):
        # Le PC : le fichier d'origine tel quel s'il convient, sinon le bout utile
        i=json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','a:0','-show_entries','stream=codec_name,bit_rate','-of','json',p],capture_output=True,text=True).stdout)['streams'][0]
        if not m['c'] and not fort and i['codec_name']=='mp3' and int(i.get('bit_rate') or 999999)<=165000 and a<1.5 and D-b<1.5:ff(p,v,'-map','0:a:0','-c:a','copy')
        else:ff(p,v,'-af',bout(*((a,b) if m['c'] else (max(0,round(a-.03,3)),min(D,round(b+.05,3))))),'-c:a','libmp3lame','-q:a','4')
    e=[m['id'],m['nom'],m['cat'],m['g'],None,0,m['qui']];r,k=mesure(v),mesure(w);f=lambda d,x:e[:4]+[d+m['f']]+e[5:]+[x[0],x[1],x[2],m['ico']]
    return f('sons/',r),f('v2/',k),r,k,b-a
def poser(p,l):   # remplace les sons cultes dans la liste des sons, sans toucher au reste
    s=open(p).read();m=re.search(r'^sons:\[\n(.*?)\n\]',s,re.S|re.M);v=[json.loads(x.rstrip(',')) for x in m.group(1).split('\n')];cats={e[2] for e in l}|{'Mèmes'};mien=lambda e:e[0].startswith('b-m-')
    autres=[e for e in v if not mien(e) and e[2] in cats];v=[e for e in v if not mien(e) and e[2] not in cats]
    for e in autres:e[2:4]=['Mèmes français','TikTok et Internet']   # « J'aime le tennis », demandé avant cette liste
    i=next(i for i,e in enumerate(l) if e[2:4]==['Mèmes français','TikTok et Internet'])+3;v+=l[:i]+autres+l[i:];assert len({e[0] for e in v})==len(v)
    open(p,'w').write(s[:m.start(1)]+',\n'.join(json.dumps(e,ensure_ascii=False,separators=(',',':')) for e in v)+s[m.end(1):]);return v
def main():
    os.makedirs(TMP,exist_ok=True);L=list(lignes());noms={m['f'] for m in L};assert len(noms)==len(L)==len({f.lower() for f in noms})
    for d in (WEB+'v2/',SONS):
        for f in os.listdir(d):
            if f.startswith('m-') and f not in noms:os.remove(d+f)
    if '--part' in sys.argv:   # une partie seulement (pour préparer les fichiers à plusieurs)
        i,n=map(int,sys.argv[sys.argv.index('--part')+1].split('/'))
        for m in L[i::n]:un(m)
        return print('partie',i,'prête')
    seul=[x[12:].split(',') for x in sys.argv if x.startswith('--seulement=')]
    if seul:
        global GARDER
        l=[m for m in L if m['id'][4:] in seul[0]];assert len(l)==len(seul[0]),'nom inconnu';GARDER=False
        for m in l:
            r=un(m);print(m['id'],'PC',r[2],'page',r[3])
            for f,e in (('/src/donnees_pc.js',r[0]),('/src/donnees_web.js',r[1])):
                s=open(P+f).read();s,n=re.subn(r'^\["'+re.escape(m['id'])+r'",.*?\](?=,?$)',lambda _:json.dumps(e,ensure_ascii=False,separators=(',',':')),s,flags=re.M);assert n==1,m['id'];open(P+f,'w').write(s)
        return
    with ProcessPoolExecutor(4) as ex:R=list(ex.map(un,L,chunksize=8))
    poser(P+'/src/donnees_pc.js',[r[0] for r in R]);poser(P+'/src/donnees_web.js',[r[1] for r in R])
    # Logos affichés au départ : ceux de tout le catalogue
    from logos import ecrire,LOGOS
    t=open(P+'/src/donnees_pc.js').read()+open(P+'/app/archives.json').read();tous={x[0] for x in LOGOS};dep=set(re.findall(r'"([a-z0-9-]+)":"',open(P+'/src/icones.js').read()));ecrire({i for i in tous if f'"{i}"' in t}|{i for i in dep if f'"{i}"' in t}|{'musical-notes'})
    po=lambda d:round(sum(os.path.getsize(d+m['f']) for m in L)/1e6,1);print(len(L),'sons cultes,',po(WEB+'v2/'),'Mo pour la page,',po(SONS),'Mo sur le PC')
    for m,(_,_,r,k,d) in zip(L,R):
        if d>16 or d<.12 or r[0]>14 or r[4]<-36 or abs((r[2]-r[1])-d)>.6 or abs((k[2]-k[1])-d)>.6:print('  à regarder :',m['id'],m['nom'],'| utile',round(d,2),'| PC',r,'| page',k)
if __name__=='__main__':main()
