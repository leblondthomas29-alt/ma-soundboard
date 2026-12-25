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

import sys
q=int(sys.argv[1]);E=[np.concatenate([[0],np.cumsum((p[:T//2]**2).sum(1))]) for p in P];ln=np.array([min(len(p),T//2) for p in P]);EM=np.stack([np.pad(e,(0,T+1-len(e)),mode='edge') for e in E])
for i in range(q,n,4):
    m=ln[i];js=np.flatnonzero((ln>=m)&(np.arange(n)!=i))
    if not len(js):continue
    c=np.fft.irfft((FF[js]*np.conj(FF[i][None])).sum(2),T,axis=1)
    k=np.arange(T//2-m+1);loc=np.sqrt(np.maximum(EM[js][:,k+m]-EM[js][:,k],1e-4));v=c[:,k]/loc
    for a in np.argsort(-v.max(1))[:12]:
        w,ov,lag=wave(A[js[a]],A[i])
        if w>.5 and ov>.25:print(f'{w:.2f} {ov:.1f}s | {dur[i]:.1f}s {L[i][1][:60]} DANS {dur[js[a]]:.1f}s {L[js[a]][1][:60]} | {L[i][0][:60]} | {L[js[a]][0][:60]}')
