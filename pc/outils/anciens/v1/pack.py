# Regroupe les répliques en fichiers MP3 enchaînés ; chaque pad connaît sa plage d'octets
import json,os
W='/home/user/soundboard/';L=json.load(open('sons.json'));web=json.load(open('web.json'));pub=json.load(open('publies.json'));out={};buf=b'';n=0;part=[]
def flush():
    global buf,part,n
    if not part:return
    f=f'sons/lot{n:02d}.mp3';open(W+f,'wb').write(buf)
    for u,a,b in part:out[u]=f'{f}#{a}-{b}'
    n+=1;buf=b'';part=[]
for x in L:
    u=x[3];f=web[u]
    if f in pub:out[u]=f;continue
    d=open(W+f,'rb').read();part.append((u,len(buf),len(buf)+len(d)));buf+=d
    if len(buf)>1.7e6:flush()
flush();json.dump(out,open('lots.json','w'));print(n,'lots')
