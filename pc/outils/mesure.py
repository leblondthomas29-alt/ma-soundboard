# Force perçue, début et fin utiles d'un fichier son (utilisé par catalogue.py et memes.py)
import subprocess,numpy as np
from scipy.signal import lfilter
SR=44100
def lire(p):   # le mono est lu à pleine force sur les deux voies, comme dans un navigateur
    mono=subprocess.run(['ffprobe','-v','error','-select_streams','a:0','-show_entries','stream=channels','-of','csv=p=0',p],capture_output=True,text=True).stdout.strip().startswith('1')
    a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).reshape(-1,2);assert len(a)>400,p;return a*(2**.5 if mono else 1)
def biq(t,f,g=0.,q=.707):
    A=10**(g/40);w=2*np.pi*f/SR;c,s=np.cos(w),np.sin(w);al=s/2/q
    if t=='hs':
        r=2*np.sqrt(A)*al;b=[A*((A+1)+(A-1)*c+r),-2*A*((A-1)+(A+1)*c),A*((A+1)+(A-1)*c-r)];a=[(A+1)-(A-1)*c+r,2*((A-1)-(A+1)*c),(A+1)-(A-1)*c-r]
    else:b=[(1+c)/2,-(1+c),(1+c)/2];a=[1+al,-2*c,1-al]
    return np.array(b)/a[0],np.array(a)/a[0]
KW=[biq('hs',1500,4),biq('hp',38,0,.5)];CIBLE=-14.
def mesure(p,t0=None,t1=None):   # gain (dB) pour une force perçue égale, début et fin utiles
    x=lire(p);D=len(x)/SR
    if t0 is None:
        e=np.abs(x).max(1);pk=e.max();a=np.argmax(e>pk*.02)/SR;b=(len(e)-1-np.argmax(e[::-1]>pk*.006))/SR;t0=max(0,a-.02);t1=min(D,b+.12)
        w=SR//50;r=np.sqrt((x[:len(x)//w*w]**2).sum(1).reshape(-1,w).mean(1)+1e-12);o=r>r.max()*10**(-28/20);o=o[:-1]&o[1:];t0=max(t0,np.argmax(o)*.02-.09) if o.any() else t0   # le son part tout de suite
    y=x[int(t0*SR):int(t1*SR)].astype(np.float64)
    for b,a in KW:y=lfilter(b,a,y,axis=0)
    n=int(.4*SR);h=n//4;m=(y**2).sum(1)
    if len(m)<n:m=np.pad(m,(0,n-len(m)))
    c=np.concatenate([[0],np.cumsum(m)]);i=np.arange(0,len(m)-n+1,h);l=-.691+10*np.log10((c[i+n]-c[i]).max()/n+1e-12)
    g=min(CIBLE-l,20*np.log10(1.6/max(1e-6,np.abs(x).max())),22);return round(float(g),1),round(float(t0),2),round(float(t1),2),round(D,2),round(float(l),1)
