# Fabrique des dossiers et des zips d'essai pour l'import : python3 essais/dossiers.py <où>
import sys,os,wave,struct,math,zipfile,shutil
D=sys.argv[1];shutil.rmtree(D,ignore_errors=True);os.makedirs(D)
def son(p,s=.6,f=440,r=22050,v=9000):
    os.makedirs(os.path.dirname(p),exist_ok=True);w=wave.open(p,'wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(r)
    n=int(r*s);w.writeframes(b''.join(struct.pack('<h',int(math.sin(i/r*f*6.283)*v)) for i in range(n)));w.close()
B=D+'/Mes sons du PC/'
son(B+'Donjon/Entrée/Porte_qui_grince.wav',.5,300);son(B+'Donjon/Entrée/Torche.wav',.7,320);son(B+'Donjon/Boss/Rire du démon.wav',1,200)
son(B+'Donjon/Boss/Phase 2/Cri.wav',.5,900);son(B+'Donjon/Pas dans le couloir.wav',.6,250)
son(B+'Kaamelott/Mon Perceval.wav',.5,500);son(B+'Kaamelott/Mon Arthur.wav',.5,520)
son(B+'Taverne_du_port/Chope 1.wav',.4,600);son(B+'Taverne_du_port/Chope 2.wav',.4,610);son(B+'Taverne_du_port/Chope 10.wav',.4,620)
son(B+'Son tout seul.wav',.5,700)
open(B+'Taverne_du_port/notes.txt','w').write('rien');open(B+'Donjon/Boss/abîmé.mp3','wb').write(b'ceci n est pas un son'*50);son(B+'Donjon/muet.wav',.5,1,v=0)
os.makedirs(B+'Vide');open(B+'desktop.ini','w').write('x');son(B+'.cache/x.wav')
son(D+'/Autre/Seul/un.wav');son(D+'/Encore/deux.wav');os.makedirs(D+'/Rien');open(D+'/Rien/a.txt','w').write('x')
def zipper(z,base,racine,m=zipfile.ZIP_DEFLATED):
    with zipfile.ZipFile(z,'w',m) as Z:
        for d,_,l in os.walk(base):
            for f in l:Z.write(d+'/'+f,racine+os.path.relpath(d+'/'+f,base))
zipper(D+'/Pack.zip',B,'Mes sons du PC/Mes sons du PC/');zipper(D+'/Direct.zip',B+'Donjon','',zipfile.ZIP_STORED)
# Noms écrits à l'ancienne par Windows (cp850), et dossiers séparés par des barres inverses
b=open(B+'Donjon/Entrée/Torche.wav','rb').read()
class I(zipfile.ZipInfo):
    def _encodeFilenameFlags(s):return s.filename.encode('cp850'),0
with zipfile.ZipFile(D+'/Ancien.zip','w') as Z:Z.writestr(I('Forêt/Été/Écho à minuit.wav'),b)
t=open(D+'/Pack.zip','rb').read();open(D+'/Coupé.zip','wb').write(t[:len(t)//2])
if len(sys.argv)>2:   # beaucoup de sons : 30 dossiers
    for i in range(int(sys.argv[2])):son(f'{D}/Gros dossier/Dossier {i%30+1}/{"Partie "+str(i%4+1)+"/" if i%3 else ""}Son {i}.wav',.4+i%7*.2,200+i%50*20)
