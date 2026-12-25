import json,subprocess,numpy as np,re,unicodedata,difflib
from concurrent.futures import ThreadPoolExecutor
W='/home/user/soundboard/';L=json.load(open('sons.json'));web=json.load(open('web.json'));SR=8000
def rd(x):
    b=subprocess.run(['ffmpeg','-v','error','-i',W+web[x[3]],'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    a=np.frombuffer(b,np.float32).copy();t=np.abs(a)>np.abs(a).max()*.02;i=np.flatnonzero(t);return a[i[0]:i[-1]+1]
A=list(ThreadPoolExecutor(8).map(rd,L));n=len(L);dur=np.array([len(a)/SR for a in A])
# empreinte : spectre en 24 bandes toutes les 32 ms, centré et normé
H=256;N=512;fr=np.fft.rfftfreq(N,1/SR);ed=np.geomspace(150,3800,25);win=np.hanning(N)
def fp(a):
    a=np.pad(a,(0,N));k=(len(a)-N)//H+1;F=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(a,N)[::H][:k]*win))**2
    M=np.stack([F[:,(fr>=ed[i])&(fr<ed[i+1])].sum(1) for i in range(24)],1);M=np.log(M+1e-6*M.max()+1e-12);M-=M.mean(0);return M/np.linalg.norm(M)
P=[fp(a) for a in A];T=2048;FF=np.stack([np.fft.rfft(p[:T//2],T,axis=0) for p in P]).astype(np.complex64)
def wave(a,b):
    m=len(a)+len(b);c=np.fft.irfft(np.fft.rfft(a,m)*np.conj(np.fft.rfft(b,m)),m);k=int(np.argmax(np.abs(c)));lag=k if k<len(a) else k-m
    s,e=max(0,lag),min(len(a),lag+len(b));x,y=a[s:e],b[s-lag:e-lag];return abs(c[k])/(np.linalg.norm(x)*np.linalg.norm(y)+1e-9),(e-s)/SR,lag/SR
norm=lambda s:re.sub(r'[^a-z0-9]+',' ',unicodedata.normalize('NFD',s).encode('ascii','ignore').decode().lower()).strip()
names=[norm(x[1]) for x in L];C={}
for i in range(n):
    s=np.fft.irfft((FF[i][None]*np.conj(FF[i+1:])).sum(2),T,axis=1).max(1) if i<n-1 else []
    for k,v in enumerate(s):
        j=i+1+k
        if v>.5:C[i,j]=float(v)
    for j in range(i+1,n):
        if (i,j) not in C and difflib.SequenceMatcher(None,names[i][:80],names[j][:80]).quick_ratio()>.8 and difflib.SequenceMatcher(None,names[i][:80],names[j][:80]).ratio()>.8:C[i,j]=0
R=[]
for (i,j),v in C.items():
    w,ov,lag=wave(A[i],A[j]);R.append((w,ov,v,i,j))
R.sort(reverse=True);print('candidats',len(R))
for w,ov,v,i,j in R:
    if w>.25 or v>.6 or v==0 or norm(L[i][1])==norm(L[j][1]):print(f'onde {w:.2f} commun {ov:.1f}s spectre {v:.2f} | {dur[i]:.1f}s {L[i][1][:55]} [{L[i][5]}] || {dur[j]:.1f}s {L[j][1][:55]} [{L[j][5]}]')
