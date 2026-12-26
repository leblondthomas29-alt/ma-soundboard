# Depuis la 2.5, l'application n'a plus rien à télécharger : les sons du catalogue qui venaient d'Internet sont copiés tels quels dans app/sons.
# python3 outils/locaux.py <dossier des fichiers d'origine>  puis  python3 outils/construire.py
# Le fichier d'origine d'un son s'appelle comme lui (tout ce qui n'est pas lettre, chiffre, _ ou - devient _). Une fois fait, relancer ne change rien.
import json,os,re,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
P=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));O=sys.argv[1].rstrip('/')+'/';SONS=P+'/app/sons/'
propre=lambda s:re.sub(r'-+','-',re.sub(r'[^\w-]','-',s,flags=re.A)).strip('-')
def nom(i,cat):return ('k-' if cat=='Kaamelott' else '')+propre(i.removeprefix('b-'))+'.mp3'
def main():
    p=P+'/src/donnees_pc.js';s=open(p).read();m=re.search(r'^sons:\[\n(.*?)\n\]',s,re.S|re.M);v=[json.loads(x.rstrip(',')) for x in m.group(1).split('\n')];q=P+'/app/archives.json';A=json.load(open(q));faire=[]
    pris={f.lower() for f in os.listdir(SONS)}
    for e in v:
        if e[4].startswith('http'):
            f=nom(e[0],e[2]);assert f.lower() not in pris,f;pris.add(f.lower());faire.append((e[0],f));e[4]='sons/'+f
    for a in A:
        if a[3].startswith('http'):
            f=nom(a[0],'Kaamelott');assert f.lower() not in pris,f;pris.add(f.lower());faire.append((a[0],f));a[3]='sons/'+f
    def copier(x):   # sans les étiquettes (images, commentaires) : le son lui-même n'est pas touché
        subprocess.run(['ffmpeg','-v','error','-y','-i',O+re.sub(r'[^\w-]','_',x[0])+'.mp3','-map','0:a:0','-c:a','copy','-map_metadata','-1',SONS+x[1]],check=True)
    with ThreadPoolExecutor(4) as ex:list(ex.map(copier,faire))
    open(p,'w').write(s[:m.start(1)]+',\n'.join(json.dumps(e,ensure_ascii=False,separators=(',',':')) for e in v)+s[m.end(1):])
    open(q,'w').write('[\n'+',\n'.join(json.dumps(e,ensure_ascii=False,separators=(',',':')) for e in A)+'\n]\n')
    print(len(faire),'sons copiés,',round(sum(os.path.getsize(SONS+f) for f in os.listdir(SONS))/1e6,1),'Mo dans app/sons, encore sur Internet :',sum(e[4].startswith('http') for e in v))
if __name__=='__main__':main()
