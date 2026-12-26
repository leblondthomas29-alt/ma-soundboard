// Moteur audio : sons (pads), musique de fond et ambiances
const GROS=50e6,LONG=300;
const courbe=v=>(Math.max(0,v)/100)**1.6,dB=x=>10**(x/20);
let ac,B,voix=[];
const auRepos=(f,t=1500)=>window.requestIdleCallback?requestIdleCallback(f,{timeout:t}):setTimeout(f,60);

function limiteur(seuil,rel=.2){const c=ac.createDynamicsCompressor();c.threshold.value=seuil;c.knee.value=4;c.ratio.value=20;c.attack.value=.002;c.release.value=rel;return c}
const gain=()=>ac.createGain(),filtre=(t,f,q=1)=>{const b=ac.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;return b};
// Le moteur est monté d'avance, pendant que l'appareil ne fait rien : le premier appui n'a plus qu'à le réveiller
function monter(){
 if(ac)return;ac=new AudioContext();B={};
 const lim=limiteur(-5);B.mix=gain();B.sons=gain();B.mix.connect(lim).connect(B.sons);     // sons, avec leur propre limiteur
 B.mus=gain();B.amb=gain();B.duck=gain();B.mus.connect(B.duck);B.amb.connect(B.duck);      // musique et ambiances
 B.casque=gain();B.fin=gain();B.sons.connect(B.casque);B.duck.connect(B.casque);B.casque.connect(limiteur(-3)).connect(B.fin).connect(ac.destination);
 B.fondD=gain();B.duck.connect(B.fondD);                                                   // départ du fond vers Discord (PC)
 volumes(true);effet(st.fx);fondBrancher()
}
// À appeler depuis un geste : le navigateur refuse le son avant
function demarrer(){monter();if(ac.state!=='running')ac.resume();muet();debloquer()}

// Effets : chacun n'est fabriqué que s'il sert
const FABRIQUE={
 'Normal':E=>E.connect(B.mix),
 'Grande salle':E=>salle(E,1.7,.75,.5),'Caverne':E=>salle(E,2.6,.5,1),
 'Écho'(E){const e=ac.createDelay(),g=gain();e.delayTime.value=.27;g.gain.value=.48;E.connect(B.mix);E.connect(e);e.connect(g).connect(e);g.connect(B.mix)},
 'Robot'(E){const r=gain(),m=ac.createOscillator(),s=gain(),d=ac.createDelay(),f=gain();r.gain.value=0;m.type='square';m.frequency.value=55;m.connect(r.gain);m.start();d.delayTime.value=.012;f.gain.value=.6;s.gain.value=.6;E.connect(r).connect(s);s.connect(d);d.connect(f).connect(d);d.connect(B.mix);s.connect(B.mix)},
 'Radio'(E){const w=ac.createWaveShaper();w.curve=Float32Array.from({length:257},(_,i)=>Math.tanh((i/128-1)*6)*.7);E.connect(filtre('highpass',600)).connect(filtre('lowpass',2600)).connect(w).connect(B.mix)}};
const EFFETS=Object.keys(FABRIQUE);
// L'écho d'une salle est calculé par petits bouts, pendant les temps morts ; tout de suite s'il faut s'en servir
const salles=new Map();
function salle(E,duree,sec,mou){const v=ac.createConvolver(),d=gain(),w=gain();v.buffer=reverb(duree);d.gain.value=sec;w.gain.value=mou;E.connect(d).connect(B.mix);E.connect(v).connect(w).connect(B.mix)}
function reverb(duree,fin=Infinity){
 let r=salles.get(duree);if(!r)salles.set(duree,r={b:ac.createBuffer(2,ac.sampleRate*duree,ac.sampleRate),c:0,i:0});
 while(r.c<2){const x=r.b.getChannelData(r.c),N=x.length,z=Math.min(N,r.i+4000);for(let i=r.i;i<z;i++)x[i]=(Math.random()*2-1)*(1-i/N)**3;r.i=z;if(z===N){r.c++;r.i=0}if(performance.now()>fin)break}
 return r.c<2?null:r.b
}
function preparerEffets(){let i=0;const D=[1.7,2.6],s=()=>{if(i<D.length){if(reverb(D[i],performance.now()+4))i++;auRepos(s,2000)}};auRepos(s,2000)}
function effet(n){if(!FABRIQUE[n])n='Normal';if(!B[n])FABRIQUE[n](B[n]=gain());return B[n]}

function volumes(net){
 if(!ac)return;const t=ac.currentTime,f=(p,v,k=.02)=>net?p.setValueAtTime(v,t):p.setTargetAtTime(v,t,k);
 f(B.sons.gain,courbe(st.svol));f(B.mus.gain,courbe(st.mvol));f(B.amb.gain,courbe(st.avol));f(B.casque.gain,PC?courbe(st.vol):1);f(B.fondD.gain,st.mdis?1:0);baisser()
}
// La musique baisse pendant un son (ou quand on parle, sur PC)
let parle=false;
function baisser(){if(ac)B.duck.gain.setTargetAtTime(st.duck&&voix.length||st.dukv&&parle?.32:1,ac.currentTime,voix.length||parle?.06:.35)}
// Petit son silencieux : il débloque les lecteurs au premier geste, et sur iPhone il évite que le mode silencieux coupe la page
const silence=new Audio();let vide='';
function sonVide(){if(vide)return vide;const v=new DataView(new ArrayBuffer(8044)),T=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));T(0,'RIFF');v.setUint32(4,8036,true);T(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);T(36,'data');v.setUint32(40,8000,true);for(let i=44;i<8044;i++)v.setUint8(i,128);return vide=URL.createObjectURL(new Blob([v],{type:'audio/wav'}))}
function muet(){if(PC||!/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)||!navigator.maxTouchPoints||silence.src)return;silence.src=sonVide();silence.loop=true;silence.play().catch(()=>{})}
// Décodage à la fréquence de l'appareil, en dehors du fil principal
const horsLigne={};
const decoder=async(a,sr=ac?.sampleRate||48000)=>(horsLigne[sr]||=new OfflineAudioContext(2,1,sr)).decodeAudioData(a instanceof Blob?await a.arrayBuffer():a.slice(0));
// Gain pour que tous les sons ajoutés aient la même force à l'oreille (mesure pondérée, fenêtres de 0,4 s)
async function forcer(b){
 const sr=b.sampleRate,n=Math.min(b.length,sr*90),o=new OfflineAudioContext(2,n,sr),s=o.createBufferSource(),h=o.createBiquadFilter(),p=o.createBiquadFilter();
 s.buffer=b;h.type='highshelf';h.frequency.value=1500;h.gain.value=4;p.type='highpass';p.frequency.value=38;p.Q.value=-6;s.connect(h).connect(p).connect(o.destination);s.start();
 const r=await o.startRendering(),x=r.getChannelData(0),y=r.getChannelData(1),q=Math.floor(sr*.1),e=[];let pic=0,max=0;
 for(let i=0;i<n;i+=q){let m=0;for(let j=i;j<Math.min(n,i+q);j++){m+=x[j]*x[j]+y[j]*y[j];const v=Math.abs(x[j]);if(v>pic)pic=v}e.push(m)}
 for(let i=0;i<e.length;i++)max=Math.max(max,e[i]+(e[i+1]||0)+(e[i+2]||0)+(e[i+3]||0));
 if(max<1e-9)return 0;return Math.round(10*Math.min(-14-(-.691+10*Math.log10(max/(q*4))),20*Math.log10(1.6/Math.max(1e-6,pic)),34))/10
}
// Même mesure pour un fichier trop gros pour être décodé : quatre passages sont lus sans être entendus
async function forcerFlux(blob,cible,dur){
 demarrer();const a=new Audio(URL.createObjectURL(blob)),n=ac.createMediaElementSource(a),h=ac.createBiquadFilter(),p=ac.createBiquadFilter(),an=ac.createAnalyser(),b=new Float32Array(16384),e=[];let pic=0;
 an.fftSize=16384;h.type='highshelf';h.frequency.value=1500;h.gain.value=4;p.type='highpass';p.frequency.value=38;p.Q.value=-6;n.connect(h).connect(p).connect(an);
 try{
  await new Promise((ok,no)=>{a.onloadedmetadata=ok;a.onerror=no;setTimeout(no,8000)});if(!dur)await dureeVraie(a);
  for(const x of [.15,.4,.65,.85]){a.currentTime=(dur||a.duration||0)*x;await a.play();await new Promise(r=>setTimeout(r,520));an.getFloatTimeDomainData(b);let m=0;for(const v of b){m+=v*v;pic=Math.max(pic,Math.abs(v))}e.push(2*m/b.length)}
 }catch(x){}finally{a.pause();n.disconnect();URL.revokeObjectURL(a.src);a.removeAttribute('src')}
 const max=Math.max(0,...e);if(max<1e-9)return 0;const g=e.filter(v=>v>max/10),m=cible<-16?g.reduce((s,v)=>s+v,0)/g.length:max;   // musique : moyenne ; son : passage le plus fort
 return Math.round(10*Math.max(-20,Math.min(cible-(-.691+10*Math.log10(m)),20*Math.log10((cible<-16?1:1.6)/Math.max(1e-6,pic)),22)))/10
}
// Certains fichiers (enregistrements du navigateur) n'annoncent leur durée qu'une fois lus jusqu'au bout
const dureeVraie=a=>a.duration!==Infinity?Promise.resolve():new Promise(ok=>{const t=setTimeout(ok,15000);a.ondurationchange=()=>{if(a.duration!==Infinity){a.ondurationchange=null;clearTimeout(t);a.onseeked=()=>{a.onseeked=null;ok()};a.currentTime=0}};a.currentTime=1e101});
// Début et fin utiles d'un son ajouté ; null s'il est vide
function utile(b){const d=b.getChannelData(0),e=b.numberOfChannels>1?b.getChannelData(1):d;let pk=0;for(let i=0;i<d.length;i++)pk=Math.max(pk,Math.abs(d[i]),Math.abs(e[i]));if(pk<.0005)return null;const on=(i,k)=>Math.abs(d[i])>pk*k||Math.abs(e[i])>pk*k;let i=0,j=d.length-1;while(i<j&&!on(i,.02))i++;while(j>i&&!on(j,.006))j--;return[Math.max(0,i/b.sampleRate-.02),Math.min(b.duration,j/b.sampleRate+.12)]}

// Les derniers sons utilisés restent prêts en mémoire, dans la limite d'un temps total (en secondes)
let chauds=[];
function garder(p){
 const max=PC?360:150;chauds=chauds.filter(x=>x!==p);chauds.push(p);let s=chauds.reduce((t,x)=>t+(x.buf?.duration||0),0);
 for(let i=0;s>max&&i<chauds.length-1;){const o=chauds[i];if(voix.some(v=>v.p===o)){i++;continue}s-=o.buf?.duration||0;o.buf=o.att=null;chauds.splice(i,1)}
}
// Fichier d'un son : en mémoire, déjà gardé sur l'appareil, ou à télécharger
const lireGarde=p=>tx('readonly',s=>s.get(p.id)).then(x=>x?.raw||null,()=>null);
const brut=p=>p.raw?Promise.resolve(p.raw):p.rw||=(async()=>{
 let r=p.la?await lireGarde(p):null;if(r)return p.raw=r;p.la=false;
 try{r=await octets(p.src)}catch(e){p.rw=null;throw Error(PC?'« '+p.nom.slice(0,40)+' » ne se lit pas. '+e.message:'« '+p.nom.slice(0,40)+' » n\'est pas encore téléchargé. '+(e.message||'Vérifiez votre connexion Internet.'))}
 p.raw=r;if(!PC)tx('readwrite',s=>s.put(fiche(p))).then(()=>p.la=true).catch(()=>{});return r})();
const charger=p=>p.gros?p.raw?Promise.resolve(Object.assign(p,{buf:{duration:p.dur,flux:true}})):brut(p).then(()=>charger(p)):p.att||=brut(p).then(r=>decoder(r)).then(async b=>{if(p.g==null){p.g=st.gn[p.id]??=await forcer(b);sauver()}p.buf=b;if(!p.a&&!p.z)p.z=b.duration;garder(p);return p}).catch(e=>{p.att=null;throw e});
// Prépare un son avant qu'on ait fini d'appuyer dessus
const chauffer=p=>{if(!p.buf&&!p.att&&!p.gros)charger(p).catch(()=>{})};
const partie=p=>{const D=p.buf.duration,t=st.trim[p.id]||[p.a||0,p.z||D],a=Math.max(0,Math.min(t[0],D-.05));return[a,Math.max(a+.05,Math.min(t[1],D))]};
// Même usage qu'un AudioBufferSourceNode, mais lit les gros fichiers au fur et à mesure
function flux(p){const a=new Audio(p.url||=URL.createObjectURL(p.raw)),n=ac.createMediaElementSource(a);a.preservesPitch=false;let t=0,over=false;
 const fin=()=>{if(over)return;over=true;clearInterval(t);a.pause();n.disconnect();a.removeAttribute('src');a.load();s.onended?.()};
 const s={a,loop:false,loopStart:0,loopEnd:0,onended:null,playbackRate:{get value(){return a.playbackRate},set value(v){a.defaultPlaybackRate=a.playbackRate=v}},connect:g=>n.connect(g),stop(w){setTimeout(fin,Math.max(0,w-ac.currentTime)*1000)},
  start(){const go=()=>{if(over)return;a.play().catch(()=>{if(!over)dire('Impossible de lire ce son.');fin()})};a.onerror=()=>{if(!over){dire('Impossible de lire ce son.');fin()}};
   if(s.loopStart>.05){a.onseeked=()=>{a.onseeked=null;go()};a.onloadedmetadata=()=>a.currentTime=s.loopStart}else go();
   const back=()=>{if(s.loop){a.currentTime=s.loopStart;a.play().catch(fin)}else fin()};a.onended=back;t=setInterval(()=>{if(!a.paused&&!a.seeking&&a.currentTime>=s.loopEnd-.01)back()},25)}};
 return s}

let arret=0;
// Un son s'arrête : on retire sa barre d'avancement, et le pad se relève s'il ne joue plus
function sortir(v){if(!voix.includes(v))return;voix=voix.filter(x=>x!==v);v.anim?.cancel();v.anim=null;allumer1(v.p);baisser();PC?.etat?.()}
function finir(v){try{v.g.gain.setTargetAtTime(0,ac.currentTime,.012);v.s.stop(ac.currentTime+.07)}catch(e){}sortir(v)}
function arreterSons(){arret++;voix.slice().forEach(finir)}
async function jouer(p){
 demarrer();const deja=voix.filter(v=>v.p===p),bcl=a_un('loop',p.id);
 if(p.pend)return;
 if(deja.length&&(st.rep==='stop'||bcl))return deja.forEach(finir);
 const h0=arret;
 if(!p.buf){p.pend=true;p.cel?.pad.classList.add('ld');try{await charger(p)}catch(e){return dire(e.message||'Impossible de lire ce son.')}finally{p.pend=false;p.cel?.pad.classList.remove('ld')}if(h0!==arret)return}
 if(st.solo)voix.slice().forEach(finir);else if(st.rep==='debut')deja.forEach(finir);
 const s=p.gros?flux(p):ac.createBufferSource(),g=gain(),v={p,s,g,pos:0,der:ac.currentTime,f:0};if(!p.gros)s.buffer=p.buf;
 const [ta,tb]=partie(p);s.loop=bcl;s.loopStart=ta;s.loopEnd=tb;s.playbackRate.value=st.rate/100;g.gain.value=dB(p.g||0)*(st.pv[p.id]??100)/100;
 s.connect(g).connect(effet(st.fx));s.onended=()=>sortir(v);bcl?s.start(0,ta):s.start(0,ta,tb-ta);if(p.fondu&&!bcl&&!st.trim[p.id])v.f=p.fondu;adoucir(v);
 voix.push(v);allumer1(p);baisser();recent(p);PC?.etat?.();suivreOnde()
}
// Un son dont on ne garde qu'un bout s'éteint en douceur, quelle que soit la vitesse
function adoucir(v){if(!v.f)return;const [a,b]=partie(v.p),r=v.s.playbackRate.value,t=ac.currentTime,fin=t+(b-a)*(1-ou(v))/r,g=v.g.gain,x=g.value;g.cancelScheduledValues(t);g.setValueAtTime(x,Math.max(t,fin-v.f/r));g.linearRampToValueAtTime(0,Math.max(t+.01,fin))}
// Où en est un son, entre 0 et 1
function ou(v){const [a,b]=partie(v.p);v.pos=v.s.a?Math.max(0,v.s.a.currentTime-a):v.pos+(ac.currentTime-v.der)*v.s.playbackRate.value;v.der=ac.currentTime;return v.pos%(b-a)/(b-a)}
// Pad enfoncé et barre d'avancement. La barre est animée par le navigateur : plus rien à calculer pendant que le son joue
function allumer1(p){
 const c=p.cel,v=voix.findLast(v=>v.p===p);if(!c)return;c.pad.classList.toggle('on',!!v);for(const x of voix)if(x.p===p&&x!==v){x.anim?.cancel();x.anim=null}
 if(!v||v.anim)return;const [a,b]=partie(p),D=(b-a)*1000,x=ou(v);v.anim=c.u.animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:D,iterations:v.s.loop?Infinity:1,fill:'forwards'});v.anim.playbackRate=v.s.playbackRate.value;v.anim.currentTime=x*D
}
function vitesse(){for(const v of voix){ou(v);v.s.playbackRate.value=st.rate/100;adoucir(v);if(v.anim)v.anim.playbackRate=st.rate/100}}
// Recale les barres si le son a été suspendu (appel, veille) ou si un gros fichier a attendu
setInterval(()=>{for(const v of voix)if(v.anim){const [a,b]=partie(v.p),D=(b-a)*1000,x=ou(v)*D;if(Math.abs((v.anim.currentTime||0)%D-x)>120)v.anim.currentTime=x}},700);
