# Regroupe les petits sons du banquet (version lien) par moment de la soirée ; les musiques restent seules
import json,os
W='/home/user/soundboard/';out={};buf=b'';part=[];n=0
def flush():
    global buf,part,n
    f=f'sons/bq{n}.mp3';open(W+f,'wb').write(buf);out.update({k:f'{f}#{a}-{b}' for k,a,b in part});n+=1;buf=b'';part=[]
for x in json.load(open('sons.json')):
    if x[2]!='Banquet du roi':continue
    f='sons/banquet/'+x[3].split('/')[-1];d=open(W+f,'rb').read()
    if len(d)>390e3 and x[3].startswith('banquet/'):out[x[3]]=f;continue
    part.append((x[3],len(buf),len(buf)+len(d)));buf+=d
    if len(buf)>1.3e6:flush()
flush();json.dump(out,open('banquet.json','w'));print(n,sorted({v.split('#')[0] for v in out.values()}))
