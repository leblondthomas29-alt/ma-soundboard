// Musique de fond : scènes, musiques par humeur, ambiances, musiques de l'utilisateur
const FONDU=4,PB=.25;   // fondu entre deux morceaux (s) ; marge au début des boucles (s)
const CH={banquet:'#b0431d',taverne:'#85551c',royal:'#8a6508',calme:'#2c7464',voyage:'#4a7330',mystere:'#6a3fa8',complot:'#7b2f62',peur:'#3f4c66',combat:'#b02a30',triste:'#43608a',comique:'#b0336b'};
const CS={banquet:'#b0431d',entree:'#8a6508',taverne:'#85551c',feu:'#a8401a',cuisines:'#3f7a4c',chapelle:'#3f62a8',tournoi:'#a8304f',adieu:'#4b5566',marche:'#4f7a2c',cheval:'#8a5a2c',foret:'#2b7048',camp:'#2c4a86',mer:'#1b6d85',neige:'#47719a',complot:'#6b3a8f',combat:'#b02a30',bataille:'#8e2a2a',cachots:'#57505c',crypte:'#3a625b',orage:'#3b4a7a',marais:'#4d6a2f',potions:'#6a2f8f'};
const humeurs=new Map(DATA.humeurs.map(h=>[h[0],{id:h[0],nom:h[1],ico:h[2]}]));
const pistes=new Map(DATA.musiques.map(m=>['n-'+m[3],{id:m[0],nom:m[1],hum:m[2],src:'fond/'+m[3]+DATA.ext,d:m[4],titre:m[5],aut:m[6]}]));
const ambs=new Map(DATA.ambiances.map(a=>[a[0],{id:a[0],nom:a[1],grp:a[2],src:'ambiances/'+a[3]+DATA.ext,d:a[4],ico:a[5],dep:a[6]}]));
const SCENES=new Map(DATA.scenes.map(s=>['z-'+s[0],{id:'z-'+s[0],n:s[1],grp:s[2],ico:s[3],hum:s[4],amb:s[5],viv:s[6],c:CS[s[0]]}]));
const scene=i=>SCENES.get(i)||st.scenes.find(s=>s.id===i);
const min1=s=>s[0].toLowerCase()+s.slice(1);
let mus=[];   // musiques de l'utilisateur : {id,name,blob}
const piste=i=>pistes.get(i)||(t=>t&&{id:t.id,nom:t.name,blob:t.blob,hum:'@'})(mus.find(t=>t.id===i));
const nomFond=i=>scene(i)?.n||ambs.get(i)?.nom||piste(i)?.nom||humeurs.get(i?.slice(2))?.nom||'';

// Même usage qu'un lecteur Audio, mais avec le moteur des sons : pour les téléphones qui refusent le lecteur
class Tampon{
 constructor(b,g){this.b=b;this.g=g;this.pos=0;this.s=null}
 get duration(){return this.b.duration}get paused(){return !this.s}
 get currentTime(){return Math.min(this.duration,this.pos+(this.s?ac.currentTime-this.t0:0))}
 set currentTime(v){const j=!!this.s;this.couper();this.pos=v;if(j)this.play()}
 couper(){if(!this.s)return;this.pos=this.currentTime;const s=this.s;this.s=null;s.onended=null;s.stop();s.disconnect()}
 play(){if(!this.s){const s=this.s=ac.createBufferSource();s.buffer=this.b;s.connect(this.g);this.t0=ac.currentTime;s.start(0,this.pos);s.onended=()=>{if(this.s===s){this.pos=this.duration;this.s=null;this.onended?.()}};this.onplay?.()}return Promise.resolve()}
 pause(){if(this.s){this.couper();this.onpause?.()}}
 removeAttribute(){this.b={duration:0}}load(){}
}
// La page web peut-elle jouer une musique pendant qu'elle se télécharge ?
const FIL=!PC&&(()=>{try{return MediaSource.isTypeSupported('audio/mpeg')}catch(e){return false}})();
class Platine{
 constructor(){this.niv=1;this.fil=null;this.lec=this.a=new Audio();this.a.preload='auto';this.u='';this.t=null;this.lier()}
 lier(){
  const a=this.a,ici=()=>a===this.a&&this===F.pl[F.act]&&this.t;
  a.onended=()=>{if(ici()&&F.joue)enchainer()};a.onplay=()=>{if(ici())majPos()};
  a.onpause=()=>{if(!ici())return;majPos();if(F.joue&&!F.charge&&!F.fin&&a.paused&&!a.ended)mettreEnPause()}   // coupée par le téléphone (appel, autre application) : l'affichage suit
 }
 brancher(){this.n=ac.createMediaElementSource(this.lec);this.g=ac.createGain();this.g.gain.value=0;this.n.connect(this.g).connect(B.mus);if(!PC){this.an=ac.createAnalyser();this.n.connect(this.an)}}
 secours(b){this.lec.pause();this.a=new Tampon(b,this.g);this.lier()}
 // Joue la musique au fil du téléchargement c : elle démarre dès les premières secondes reçues.
 // Répond true quand elle joue, false si ce téléphone n'y arrive pas
 filer(t,c){
  const ms=new MediaSource(),a=this.a,f=this.fil={fini:false,ko:false,casse:null},file=[];let sb=null,pris=0,non;
  const echec=new Promise(r=>non=r),rate=()=>{if(f.ko||this.fil!==f)return;f.ko=true;non(false);f.casse?.()};
  const suite=()=>{if(f.ko||this.fil!==f||!sb||sb.updating)return;try{if(file.length)sb.appendBuffer(file.shift());else if(f.fini&&ms.readyState==='open')ms.endOfStream()}catch(e){rate()}};
  const prendre=(m,o)=>{const k=pris-o;if(k>=m.length)return;if(k>0)m=m.subarray(k);pris+=m.length;file.push(m);suite()};   // o : place du morceau dans le fichier (reprise après une coupure)
  let o=0;for(const m of c.l){prendre(m,o);o+=m.length}c.recu=prendre;
  c.p.then(()=>{f.fini=true;suite();setTimeout(()=>{if(!f.joue)rate()},2500)},rate);
  ms.onsourceopen=()=>{ms.onsourceopen=null;try{sb=ms.addSourceBuffer('audio/mpeg');ms.duration=t.d;sb.onupdateend=suite;sb.onerror=rate;suite()}catch(e){rate()}};
  a.onerror=rate;this.u=URL.createObjectURL(ms);a.src=this.u;
  return Promise.race([echec,a.play().then(()=>f.joue=this.libre=true,()=>this.fil===f?false:null)])
 }
 // Secondes déjà reçues devant la lecture
 devant(){const b=this.a.buffered;return b?.length?b.end(b.length-1)-this.a.currentTime:0}
 vers(v,d){const g=this.g.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(v,t+d)}
 // n change à chaque vidage : un arrêt programmé ne touche jamais la musique lancée entre-temps
 vider(){this.n=(this.n||0)+1;this.a.pause();if(this.a!==this.lec){this.a.removeAttribute();this.a=this.lec;this.lec.pause()}if(this.u){this.lec.removeAttribute('src');this.lec.load();URL.revokeObjectURL(this.u)}this.u='';this.t=this.fil=null}
}
const F={joue:false,charge:false,pc:'',att:false,secours:false,piste:null,act:0,tok:0,sansFil:false,sacs:{},bruts:new Map(),amb:new Map(),tampon:new Map(),blobs:new Map(),cours:new Map(),petits:new Set(),vt:0,fin:false};
F.pl=[new Platine,new Platine];
// Appelé une seule fois, quand le moteur du son est monté
function fondBrancher(){for(const p of F.pl)p.brancher()}
// À chaque geste : le téléphone n'accepte un lecteur que s'il a démarré une fois pendant un appui
function debloquer(){if(PC)return;for(const p of F.pl)if(!p.libre&&!p.t){p.a.src=sonVide();p.a.play().then(()=>{p.libre=true;if(!p.t)p.a.pause()}).catch(()=>{})}}
const fond=()=>st.fond,actif=()=>!!(fond().hum||Object.keys(fond().amb||{}).length);

// Fichier d'une musique. Un même fichier n'est jamais demandé deux fois à la fois ; deuxième essai si la connexion coupe
function telecharge(t){
 let c=F.cours.get(t.id);if(c)return c;c={l:[],n:0};
 const avance=(n,tot)=>c.suivi?.(tot?' '+Math.min(99,Math.round(n/tot*100))+' %':'');
 const lire=()=>PC?lireFichier(t.src,avance):(c.l=[],c.n=0,couler(t.src,(m,tot)=>{c.l.push(m);c.n+=m.length;c.recu?.(m,c.n-m.length);avance(c.n,tot);if(essai&&c.n>96e3)c.couper(true)},c).then(type=>new Blob(c.l,{type})));
 c.p=lire().catch(e=>{if(c.non)throw e;return lire()}).then(b=>{F.blobs.set(t.id,b);while(!essai&&F.blobs.size>4)F.blobs.delete(F.blobs.keys().next().value);return b},()=>{throw Error('« '+t.nom+' » ne se charge pas. Vérifiez votre connexion Internet.')}).finally(()=>{if(F.cours.get(t.id)===c)F.cours.delete(t.id)});
 c.p.catch(()=>{});F.cours.set(t.id,c);return c
}
function blobDe(t,suivi){const b=t.blob||F.blobs.get(t.id);if(b)return Promise.resolve(b);const c=telecharge(t);if(suivi)c.suivi=suivi;return c.p}
// Partie gardée d'une musique de l'utilisateur
const bornes=p=>{const D=p.a.duration||0,c=st.mcut[p.t?.id]||[0,0];return[Math.min(c[0],D),c[1]?Math.min(c[1],D):D]};
async function jouerPiste(t,fondu=.8,debut,depuis){
 const tok=++F.tok,av=F.pl[F.act],la=()=>tok===F.tok;if(av.t?.blob&&av.a.currentTime&&av.t.id!==t.id)st.mpos[av.t.id]=av.a.currentTime;
 F.piste=t;F.charge=true;F.pc='';fond().pis=t.id;if(t.blob)st.mcur=t.id;sauver();majFond();
 for(const [i,c] of F.cours)if(i!==t.id&&c.couper){F.cours.delete(i);c.couper()}   // la musique qu'on ne veut plus ne ralentit pas la nouvelle
 // Échec : la musique d'avant continue si elle joue encore, sinon on se met en pause
 const rate=m=>{
  F.charge=F.att=false;p.vider();dire(m);const f=fond();
  if(F.joue&&av.t&&av.t.id!==t.id&&!av.a.paused){F.piste=av.t;f.hum=av.t.hum;f.pis=av.t.id;if(F.fin)return jouerPiste(av.t,FONDU,true)}
  else if(!Object.keys(f.amb||{}).length)F.joue=false;
  sauver();majFond()
 };
 const p=F.pl[F.act^1],suivi=x=>{if(la()){F.pc=x;majCharge()}},abandon=()=>{F.charge=F.att=false;p.vider();majFond()};
 if(p.t&&!p.a.paused&&p.g.gain.value>.02){p.vers(0,.03);await new Promise(r=>setTimeout(r,40));if(!la())return}   // une musique finissait de s'éteindre sur ce lecteur
 p.vider();p.t=t;let ok=false,direct=!PC&&F.secours,b=t.blob||F.blobs.get(t.id);
 // 1. Page web : la musique démarre pendant qu'elle se télécharge. L'appui sert directement à la lancer
 if(!b&&FIL&&!direct&&!F.sansFil&&!(depuis>.5)){
  const c=telecharge(t);c.suivi=suivi;ok=await p.filer(t,c);if(!la())return;if(!F.joue)return abandon();
  if(!ok){p.vider();p.t=t;try{b=await c.p}catch(e){return la()&&rate(e.message)}if(!la())return;if(!F.joue)return abandon();F.sansFil=true}   // refusé : on prendra le fichier entier
 }
 // 2. Fichier entier : par le lecteur du navigateur, ou par le moteur des sons si le téléphone refuse le lecteur
 if(!ok){
  if(b&&!direct&&!PC){p.u=URL.createObjectURL(b);p.a.src=p.u;p.a.play().catch(()=>{})}   // déjà là : on le lance pendant l'appui
  try{b||=await blobDe(t,suivi)}catch(e){return la()&&rate(e.message)}
  if(!la())return;if(!F.joue)return abandon();
  const leger=!PC&&b.size<6e7;direct&&=leger;   // assez petit pour tenir en mémoire
  if(!direct){
   if(!p.u){p.u=URL.createObjectURL(b);p.a.src=p.u}
   ok=p.a.readyState>0||await new Promise(r=>{p.a.onloadedmetadata=()=>r(true);p.a.onerror=()=>{if(p.t===t)r(false)};if(leger)setTimeout(r,9000,false)});
   if(ok)await dureeVraie(p.a);if(!la())return;direct=!ok&&leger
  }
  if(direct)try{const d=await decoder(b,32000);if(!la())return;p.secours(d);F.secours=ok=true}catch(e){if(!la())return;ok=false}
  if(!ok)return rate('Impossible de lire « '+t.nom+' ».');
 }
 F.act^=1;F.charge=F.att=false;
 const leger=!PC&&(!b||b.size<6e7),[a,z]=bornes(p);let s=depuis??(debut?a:t.blob?st.mpos[t.id]||a:0);if(s<a||s>=z-.5)s=a;if(s)p.a.currentTime=s;
 F.fin=false;p.niv=t.blob?dB(st.gn[t.id]??0):1;p.g.gain.cancelScheduledValues(ac.currentTime);p.g.gain.value=0;p.vers(p.niv,av.t&&!av.a.paused?Math.min(fondu,1.6):.15);
 if(av.t){const n=av.n;av.vers(0,fondu);setTimeout(()=>{if(av.n===n&&av!==F.pl[F.act])av.vider()},fondu*1000+150)}
 if(!F.joue)return majFond();   // mise en pause pendant le chargement
 const relais=()=>{if(direct||!leger||!la()||!F.joue)return false;F.secours=true;const x=p.a.currentTime;p.vider();jouerPiste(t,fondu,debut,x>.3?x:undefined);return true};
 // La lecture au fil de l'eau casse en route : le fichier entier prend la suite au même endroit
 if(p.fil){const f=p.fil,suite=()=>{F.sansFil=true;blobDe(t).then(()=>{if(la()&&F.joue&&p.fil===f)jouerPiste(t,.3,false,p.a.currentTime)}).catch(()=>{})};f.casse=suite;if(f.ko)suite()}
 if(leger&&!direct)surveiller(p,t,s,relais);
 try{await p.a.play()}catch(e){if(!la())return;if(e.name!=='AbortError'&&F.joue){if(relais())return;F.joue=false;ambiances();dire('Touchez à nouveau pour lancer la musique.')}}
 if(!la())return;
 if(t.blob&&st.gn[t.id]==null)egaliser(t);
 majFond();seance();
 const apres=()=>{if(!la()||t.blob||!F.joue)return;const c=F.cours.get(t.id);if(c)c.p.then(()=>setTimeout(apres,3000),()=>{});else{const n=prochaine(true);if(n)blobDe(n).catch(()=>{})}};setTimeout(apres,8000)   // la suivante se prépare quand celle-ci est arrivée en entier
}
// La musique avance-t-elle, et sort-il vraiment du son ? Sinon, le moteur des sons prend le relais
function surveiller(p,t,s,relais){
 const b=new Float32Array(2048);let n=0,muette=0;
 const h=setInterval(()=>{
  if(p.t!==t||p.a!==p.lec||!F.joue||++n>60)return clearInterval(h);if(ac.state!=='running'||p.fil&&!p.fil.fini&&p.devant()<1)return;   // on attend le téléphone, ou la connexion
  if(p.a.currentTime<=s+.01){if(n>=12){clearInterval(h);relais()}return}
  p.an.getFloatTimeDomainData(b);if(b.some(x=>x))return clearInterval(h);if(++muette>=16){clearInterval(h);relais()}
 },250)
}
// Met les musiques de l'utilisateur à la même force que les autres
const egaliser=t=>forcerFlux(t.blob,-18.4).then(g=>{if(!mus.some(m=>m.id===t.id))return;st.gn[t.id]=g;sauver();const p=F.pl[F.act];if(p.t?.id===t.id&&F.joue){p.niv=dB(g);p.vers(p.niv,1.2)}});
// Ordre au hasard, sans répéter avant d'avoir tout joué
function prochaine(voir,h=fond().hum){
 const cur=F.piste?.id;if(h==='@'){const i=mus.findIndex(t=>t.id===cur);return piste(mus[(i+1)%mus.length]?.id)}
 if(!F.sacs[h]?.length)F.sacs[h]=[...pistes.values()].filter(t=>t.hum===h&&t.id!==cur).map(t=>t.id).sort(()=>Math.random()-.5);
 return pistes.get(voir?F.sacs[h][0]:F.sacs[h].shift())
}
function suivante(){if(!fond().hum)return;demarrer();if(F.piste?.blob)st.mpos[F.piste.id]=0;F.joue=true;F.att=false;const t=prochaine();if(t){if(t.blob)st.mpos[t.id]=0;jouerPiste(t,.6);ambiances()}}
function enchainer(){if(F.fin)return;F.fin=true;const t=F.piste;if(t?.blob)st.mpos[t.id]=0;const n=st.mloop?t:prochaine();if(n)jouerPiste(n,FONDU,true)}
function arreterMusique(d=.4){F.tok++;F.charge=false;for(const p of F.pl)if(p.t){if(p!==F.pl[F.act]&&p.g.gain.value<.001){p.vider();continue}const t=p.t,n=p.n;if(t.blob&&p.a.currentTime&&!F.fin)st.mpos[t.id]=p.a.currentTime;p.vers(0,d);setTimeout(()=>{if(p.n===n&&(!F.joue||F.piste!==t))p.vider()},d*1000+120)}F.piste=null}

// Ambiances en boucle, mélangées entre elles
// Ambiances. Page web : elles commencent dès leurs premières secondes reçues, puis la boucle entière prend le relais au même endroit
function brutAmb(a,davance){
 let c=F.bruts.get(a.id);if(c){if(!davance)c.davance=false;return c}
 c={l:[],n:0,davance:!!davance};const t0=performance.now(),D=(PB+(a.dep||0))*14000;
 c.debut=new Promise(r=>c.assez=r);F.bruts.set(a.id,c);
 const lire=()=>PC?lireFichier(a.src):(c.l=[],c.n=0,couler(a.src,(m,tot)=>{c.l.push(m);c.n+=m.length;const dispo=(c.n-D)/14;   // millisecondes de son déjà là (14 ko par seconde) : assez pour attendre le reste sans trou ?
  if(dispo>3000&&(!tot||(tot-c.n)/c.n*(performance.now()-t0)*1.4<dispo-600))c.assez(c.l.slice());if(essai&&dispo>4000)c.assez(c.l.slice()),c.couper(true)},c).then(type=>new Blob(c.l,{type})));
 c.p=lire().catch(e=>{if(c.non)throw e;return lire()});c.p.then(()=>c.fini=true,()=>F.bruts.get(a.id)===c&&F.bruts.delete(a.id));return c
}
// Ce qui se préparait d'avance laisse la place à ce qu'on vient de choisir
function priorite(l){for(const [i,c] of F.bruts)if(c.davance&&!c.fini&&!l.includes(i)&&c.couper){F.bruts.delete(i);c.couper()}}
async function sonAmb(a){let b=F.tampon.get(a.id);if(!b){b=await decoder(await brutAmb(a).p,PC?undefined:32000);if(PC)F.bruts.delete(a.id);for(const k of [...F.tampon.keys()])if(F.tampon.size>5&&!F.amb.has(k))F.tampon.delete(k)}F.tampon.delete(a.id);F.tampon.set(a.id,b);return b}
// Dès qu'on touche une tuile, avant même de relever le doigt : ses fichiers commencent à arriver
function preparerFond(i){
 const s=scene(i),l=s?Object.keys(s.amb):ambs.has(i)?[i]:[],neufs=[];priorite(l);for(const k of l){const a=ambs.get(k);if(a&&!F.amb.has(k)&&!F.tampon.has(k)){if(PC)sonAmb(a).catch(()=>{});else{if(!F.bruts.has(k))neufs.push(k);brutAmb(a)}}}
 const t=s?s.hum&&(piste(s.pis)||!(F.joue&&fond().hum===s.hum)&&prochaine(true,s.hum)):/^h-/.test(i)?!(F.joue&&fond().hum===i.slice(2))&&prochaine(true,i.slice(2)):ambs.has(i)?null:piste(i);
 if(!t||t.blob||F.piste?.id===t.id||F.blobs.has(t.id)||F.cours.has(t.id))return{a:neufs};telecharge(t);return{t:t.id,a:neufs}
}
// Le doigt faisait seulement défiler la page : on n'a plus besoin de ces fichiers
function oublierFond({t,a}){const c=F.cours.get(t);if(c?.couper&&F.piste?.id!==t){F.cours.delete(t);c.couper()}for(const i of a){const c=F.bruts.get(i);if(c&&!c.fini&&c.couper&&!F.amb.has(i)){F.bruts.delete(i);c.couper()}}}
// En arrivant dans la musique de fond : les ambiances de la dernière scène se préparent, sauf si la connexion est faible
let enAvance=false;
function avance(){if(PC||enAvance||navigator.connection?.saveData||/2g|3g/.test(navigator.connection?.effectiveType||''))return;enAvance=true;const f=actif()?fond():st.der||SCENES.get('z-banquet');for(const i of Object.keys(f?.amb||{}))if(ambs.has(i))brutAmb(ambs.get(i),true)}
async function allumer(i,v){
 let x=F.amb.get(i);const a=ambs.get(i);if(!a)return;
 if(x){x.v=v;if(x.g){const g=x.g.gain,t=ac.currentTime;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.setTargetAtTime(courbe(v),t,.08)}return}
 x={v};F.amb.set(i,x);
 if(!PC&&!F.tampon.has(i)){const c=brutAmb(a);c.debut.then(async l=>{if(c.fini)return;const b=await decoder(new Blob(l),32000);if(F.amb.get(i)===x&&!x.s)sonnerAmb(x,a,b)}).catch(()=>{})}
 let b;try{b=await sonAmb(a)}catch(e){if(F.amb.get(i)!==x)return;F.amb.delete(i);majCharge();return dire('« '+a.nom+' » ne se charge pas. Vérifiez votre connexion Internet.')}
 if(F.amb.get(i)===x)sonnerAmb(x,a,b,true)
}
// Joue le début d'une ambiance, ou sa boucle entière. Les deux se croisent en 40 ms au même endroit : le relais ne s'entend pas
function sonnerAmb(x,a,b,entier){
 const s=ac.createBufferSource(),q=ac.createGain(),L=Math.min(a.d,b.duration-PB);let t=ac.currentTime,o=a.dep||0;s.buffer=b;
 if(entier){s.loop=true;s.loopStart=PB;s.loopEnd=PB+L}
 if(x.s){t+=.03;o=(o+t-x.t)%L;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(1,t+.04);x.q.gain.setValueAtTime(1,t);x.q.gain.linearRampToValueAtTime(0,t+.04);x.s.stop(t+.06)}
 else{x.t=t;x.g=ac.createGain();x.g.gain.value=0;x.g.connect(B.amb);x.g.gain.linearRampToValueAtTime(courbe(x.v),t+.6)}
 s.connect(q).connect(x.g);s.start(t,PB+o);x.s=s;x.q=q;majCharge()
}
function eteindre(i,d=.4){const x=F.amb.get(i);if(!x)return;F.amb.delete(i);if(x.s){const t=ac.currentTime;x.g.gain.cancelScheduledValues(t);x.g.gain.setValueAtTime(x.g.gain.value,t);x.g.gain.linearRampToValueAtTime(0,t+d);x.s.stop(t+d+.05)}}
function ambiances(){const m=F.joue?fond().amb||{}:{};for(const i of [...F.amb.keys()])if(!(i in m))eteindre(i);for(const [i,v] of Object.entries(m))allumer(i,v);vivre()}
// Bruits vivants : de temps en temps, un petit bruit au loin (verres, rires, chien…)
function vivre(){
 clearTimeout(F.vt);if(!F.joue)for(const x of F.petits){x.g.gain.setTargetAtTime(0,ac.currentTime,.15);x.s.stop(ac.currentTime+1)}
 const l=(fond().viv||[]).filter(i=>pads.has(i)&&!st.hid.includes(i));if(!F.joue||!st.viv||!l.length)return;
 F.vt=setTimeout(async()=>{let i;do i=l[Math.floor(Math.random()*l.length)];while(l.length>1&&i===F.dv);F.dv=i;const p=pads.get(i);try{await charger(p)}catch(e){return vivre()}
  if(F.joue&&st.viv&&(fond().viv||[]).includes(i)&&!p.gros){const s=ac.createBufferSource(),g=ac.createGain(),o=ac.createStereoPanner(),[a,z]=partie(p);s.buffer=p.buf;s.playbackRate.value=.95+Math.random()*.1;g.gain.value=dB((p.g||0)-13-Math.random()*5);o.pan.value=Math.random()*1.5-.75;s.connect(g).connect(o).connect(B.amb);const x={s,g};F.petits.add(x);s.onended=()=>F.petits.delete(x);s.start(0,a,z-a);F.nv=(F.nv||0)+1}
  vivre()},(F.rapide||1)*(8000+Math.random()*20000))
}

// Commandes. Un deuxième appui pendant le chargement n'annule rien : le bouton de la barre met en pause
const patience=()=>dire('Ça se charge. Le son va démarrer tout seul.');
function lancerScene(i){
 const s=scene(i);if(!s)return;if(F.joue&&fond().sc===i)return F.charge&&F.att?patience():couperFond();
 demarrer();const meme=F.joue&&F.piste&&s.hum===fond().hum&&!s.pis;st.fond={sc:i,hum:s.hum,pis:meme?fond().pis:s.pis||'',amb:{...s.amb},viv:s.viv||[]};F.joue=true;F.fin=false;sauver();
 if(!meme){F.att=true;const t=s.hum&&(piste(s.pis)||prochaine());if(t)jouerPiste(t,1);else arreterMusique(1)}ambiances();majFond()
}
function lancerHumeur(h){
 if(F.joue&&fond().hum===h){if(F.charge&&F.att)return patience();if(!Object.keys(fond().amb||{}).length)return couperFond();fond().hum='';fond().pis='';fond().sc='';arreterMusique();sauver();ambiances();return majFond()}
 demarrer();const r=!F.joue;fond().hum=h;fond().sc='';if(r)fond().amb={};F.joue=F.att=true;const t=prochaine();if(t)jouerPiste(t);ambiances();majFond()
}
function lancerPiste(i){
 const t=piste(i);if(!t)return;if(F.piste?.id===i&&F.joue)return F.charge&&F.att?patience():pauseFond();
 demarrer();if(!F.joue)fond().amb={};if(fond().hum!==t.hum)fond().sc='';fond().hum=t.hum;F.joue=F.att=true;if(F.sacs[t.hum])F.sacs[t.hum]=F.sacs[t.hum].filter(x=>x!==i);jouerPiste(t);ambiances();majFond()
}
function basculerAmb(i){demarrer();const f=fond();if(F.joue&&F.amb.has(i)&&!F.amb.get(i).s)return patience();f.amb||={};if(!F.joue){f.amb={};f.hum=f.pis=f.sc='';f.viv=[]}if(i in f.amb)delete f.amb[i];else f.amb[i]=70;F.joue=actif();if(!F.joue)f.sc='';sauver();ambiances();majFond()}
function mettreEnPause(){F.joue=F.att=false;const p=F.pl[F.act];if(p.t){if(p.t.blob)st.mpos[p.t.id]=p.a.currentTime;p.vers(0,.09);const t=p.t;setTimeout(()=>{if(!F.joue&&p.t===t)p.a.pause()},110)}ambiances();sauver();majFond()}
function pauseFond(){
 demarrer();
 if(F.joue&&fond().hum&&!F.charge&&F.pl[F.act].t&&F.pl[F.act].a.paused)F.joue=false;   // coupée par le téléphone (appel, autre application) : on relance
 else if(F.joue)return mettreEnPause();
 if(!actif()){if(st.der&&(st.der.hum||Object.keys(st.der.amb||{}).length))st.fond=st.der;else return lancerScene('z-banquet')}
 F.joue=true;const p=F.pl[F.act];
 if(fond().hum){if(p.t&&p.t.id===fond().pis){F.piste=p.t;p.a.play().catch(e=>{if(e.name!=='AbortError'&&!PC&&F.joue&&p.t){F.secours=true;jouerPiste(p.t,.4,false,p.a.currentTime)}});p.vers(p.niv,.12)}else{const t=piste(fond().pis)||prochaine();if(t)jouerPiste(t);else{fond().hum='';if(!actif())F.joue=false}}}
 ambiances();majFond()
}
function couperFond(){if(actif())st.der=JSON.parse(JSON.stringify(fond()));F.joue=false;arreterMusique();st.fond={};sauver();ambiances();majFond()}
function fondId(i){if(scene(i))lancerScene(i);else if(ambs.has(i))basculerAmb(i);else if(/^h-/.test(i))lancerHumeur(i.slice(2));else if(piste(i))lancerPiste(i)}

// Écran « En cours » et barre du bas
const dit=(e,t)=>{if(e.textContent!==t)e.textContent=t};
function nomEnCours(){const f=fond();return scene(f.sc)?.n||(f.hum==='@'?'Mes musiques':humeurs.get(f.hum)?.nom)||(Object.keys(f.amb||{}).length?'Ambiance':'')}
function majFond(){
 const f=fond(),n=nomEnCours(),am=Object.keys(f.amb||{}),t=piste(f.pis),d=F.charge&&F.joue?'Chargement…'+F.pc:!n?'Choisissez une scène, une musique ou une ambiance':(f.hum&&t?t.nom:am.map((i,k)=>k?min1(ambs.get(i).nom):ambs.get(i).nom).join(', '))+(F.joue?'':' (en pause)');
 dit($('ft1'),n||'Musique de fond');dit($('ft2'),n?d:'Aucune pour le moment');icone($('f-pp'),F.joue?'pause':'lecture');pose($('f-pp'),'aria-label',F.joue?'Mettre le fond en pause':'Lancer la musique de fond');$('f-sv').hidden=!f.hum;
 majEcran();
 const V=$('f-vue');if(st.mode==='fond')for(const b of V.querySelectorAll('[data-f]')){
  const i=b.dataset.f,am=ambs.has(i),on=F.joue&&(i===f.sc||am&&i in (f.amb||{})||i==='h-'+f.hum||i===f.pis&&!!f.hum),ld=enCharge(i),v=on&&am?f.amb[i]:'',e=on+'/'+ld+'/'+v;if(b._e===e)continue;b._e=e;
  b.classList.toggle('on',on);pose(b,'aria-pressed',on);b.classList.toggle('ld',ld);
  if(am){const h=b.parentNode,c=h.querySelector('input');h.classList.toggle('on',on);if(on&&!c)h.append(curAmb(i));else if(!on)c?.remove();else if(c!==document.activeElement)c.value=v}
  else if(b.matches('.pi')){b.parentNode.classList.toggle('cur-p',on);icone(b.firstChild,on?'pause':'lecture')}
 }
 PC?.etat?.()
}
// Ce qui se charge se voit sur la tuile et dans la barre du bas
const enCharge=i=>F.joue&&(ambs.has(i)?F.amb.has(i)&&!F.amb.get(i).s:F.charge&&F.att&&(i===fond().sc||i==='h-'+fond().hum||i===fond().pis));
function majCharge(){if(F.charge&&F.joue)$('ft2').textContent=$('e2').textContent='Chargement…'+F.pc;if(st.mode==='fond')for(const b of $('f-vue').querySelectorAll('.ld'))if(!enCharge(b.dataset.f)){b.classList.remove('ld');b._e=''}}
const curAmb=i=>el('input',{type:'range',min:0,max:100,value:fond().amb[i],'aria-label':'Volume : '+ambs.get(i).nom,oninput:e=>volAmb(i,+e.target.value)});
function volAmb(i,v){if(!(i in (fond().amb||{})))return;fond().amb[i]=v;sauver();if(F.amb.has(i))allumer(i,v)}
let glisse=false;
function majEcran(){
 const f=fond(),n=nomEnCours(),t=f.hum?piste(f.pis):null,am=Object.keys(f.amb||{});
 dit($('e1'),n||'Rien en cours');$('e2').textContent=F.charge&&F.joue?'Chargement…'+F.pc:t?t.nom+(t.aut?', '+t.aut:''):n?'Sans musique':'Touchez une scène : la musique et l\'ambiance démarrent ensemble.';
 $('e-pos').hidden=!t;$('e-pp').textContent=F.joue?'Pause':'Lecture';$('e-pp').hidden=!n&&!st.der;$('e-sv').hidden=!f.hum;$('e-re').hidden=!f.hum;$('e-re').setAttribute('aria-pressed',st.mloop);$('e-no').hidden=!n;
 $('e-cut').hidden=!t?.blob;$('e-vi').hidden=!(f.viv||[]).length;$('e-vi').setAttribute('aria-pressed',st.viv);$('e-gs').hidden=!n;if(PC)$('e-di').setAttribute('aria-pressed',st.mdis);
 const cle=am.join();if($('e-amb')._s===cle)am.forEach((i,k)=>{const c=$('e-amb').children[k].children[1];if(c!==document.activeElement)c.value=f.amb[i]});else{$('e-amb')._s=cle;$('e-amb').replaceChildren(...am.map(i=>{const c=el('input',{type:'range',min:0,max:100,value:f.amb[i],'aria-label':'Volume : '+ambs.get(i).nom,oninput:e=>{volAmb(i,+e.target.value);const o=document.querySelector('#f-vue [data-f="'+i+'"]')?.closest('.am')?.querySelector('input');if(o)o.value=e.target.value}});return el('div',{},el('span',{txt:ambs.get(i).nom}),c,el('button',{class:'rond','aria-label':'Enlever : '+ambs.get(i).nom,onclick:()=>{const f=fond();delete f.amb[i];if(!actif())return couperFond();sauver();ambiances();majFond()}},svg('fermer')))}))}
 majPos()
}
function majPos(){
 const p=F.pl[F.act],t=F.piste&&p.t?.id===F.piste.id?p.t:null,D=t?p.a.duration||0:0,c=t&&st.mcut[t.id],s=glisse?+$('es').value:t?p.a.currentTime:0;
 $('es').max=D||1;$('es').disabled=!D;if(!glisse)$('es').value=s;dit($('et'),hms(s));dit($('ed'),hms(D));const i=$('e-b').lastElementChild;i.hidden=!c||!D;$('e-x').hidden=!c;if(c&&D){const [a,z]=bornes(p);i.style.left=a/D*100+'%';i.style.width=(z-a)/D*100+'%'}
}
let derniere=0;
setInterval(()=>{
 const p=F.pl[F.act];if(!F.joue||!p.t||p.a.paused||F.charge)return;const [a,z]=bornes(p),r=z-p.a.currentTime;
 if(p.a.duration&&!F.fin&&(r<=.06||r<FONDU&&z-a>FONDU*3))return enchainer();
 if($('d-cours').open||large.matches&&st.mode==='fond')majPos();if(p.t.blob&&Date.now()-derniere>5000){derniere=Date.now();st.mpos[p.t.id]=p.a.currentTime;sauver()}
},200);
const aller=t=>{const p=F.pl[F.act];if(p.t){p.a.currentTime=Math.max(0,Math.min((p.a.duration||0)-.2,p.fil&&!p.fil.fini?p.a.currentTime+p.devant()-.5:Infinity,t));F.fin=false;majPos()}};
$('es').oninput=()=>{glisse=true;majPos()};$('es').onchange=()=>{const v=+$('es').value;glisse=false;aller(v)};
$('f-pp').onclick=$('e-pp').onclick=pauseFond;$('f-sv').onclick=$('e-sv').onclick=suivante;$('e-no').onclick=couperFond;
$('e-re').onclick=()=>{st.mloop=!st.mloop;sauver();majEcran()};$('e-vi').onclick=()=>{st.viv=!st.viv;sauver();vivre();majEcran()};
$('e-m').onclick=()=>aller(F.pl[F.act].a.currentTime-10);$('e-p').onclick=()=>aller(F.pl[F.act].a.currentTime+10);
$('e-a').onclick=()=>{const p=F.pl[F.act],z=bornes(p)[1],t=p.a.currentTime;if(!p.t)return;st.mcut[p.t.id]=[t,z>t+.5?z:p.a.duration];sauver();majPos()};
$('e-z').onclick=()=>{const p=F.pl[F.act],a=bornes(p)[0],t=p.a.currentTime;if(!p.t)return;if(t<.5)return dire('Avancez d\'abord jusqu\'au moment où la musique doit s\'arrêter.');st.mcut[p.t.id]=[a<t-.5?a:0,t];sauver();majPos()};
$('e-x').onclick=()=>{delete st.mcut[F.pl[F.act].t?.id];sauver();majPos()};
const large=matchMedia('(min-width:1061px)');
function placer(){const h=large.matches&&st.mode==='fond'?$('f-droite'):$('cours');if($('ecran').parentNode!==h){if(h.id==='f-droite')$('d-cours').close();h.append($('ecran'))}}
large.onchange=placer;
$('f-titre').onclick=()=>{if(large.matches){if(st.mode!=='fond')mode('fond')}else ouvrir('d-cours')};
// Boutons du casque ou de l'écran verrouillé
function seance(){try{const t=F.piste;navigator.mediaSession.metadata=t?new MediaMetadata({title:t.nom,artist:nomEnCours()}):null;for(const [k,f] of [['play',()=>{if(!F.joue)pauseFond()}],['pause',()=>{if(F.joue)mettreEnPause()}],['nexttrack',suivante],['stop',toutArreter]])navigator.mediaSession.setActionHandler(k,f)}catch(e){}}

// Au retour dans l'application, le son reprend
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ac&&ac.state!=='running'&&(F.joue||voix.length))ac.resume()});

// Garder une scène personnelle
$('e-gs').onclick=()=>{$('n-n').value='';ouvrir('d-nom');$('n-n').focus()};
$('n-f').onsubmit=e=>{e.preventDefault();const n=$('n-n').value.trim(),f=fond();if(!n)return;const s={id:'p-'+Date.now().toString(36),n,hum:f.hum==='@'?'@':f.hum||'',pis:f.hum==='@'?f.pis:'',amb:{...f.amb},viv:f.viv||[]};st.scenes.push(s);f.sc=s.id;st.ong='Scènes';sauver();$('d-nom').close();if($('d-cours').open)$('d-cours').close();mode('fond');dessinerFond();choisirLogo([{...cibleScene(s),choisie:true}],true)};
function retirerScene(s){const i=st.scenes.indexOf(s);st.scenes.splice(i,1);sauver();dessinerFond();dire('Scène « '+s.n+' » supprimée.',()=>{st.scenes.splice(i,0,s);sauver();dessinerFond()})}

// Affichage du mode
const logoScene=s=>logo(s.id,s.ico||humeurs.get(s.hum)?.ico||ambs.get(Object.keys(s.amb)[0])?.ico),coulScene=s=>st.cols[s.id]||s.c||CH[s.hum]||'#57505c',coulMus=t=>st.cols[t.id]||'#57505c';
const majTuiles=()=>{dessinerFond();PC?.liste()};
const cibleScene=s=>({id:s.id,quoi:'scène',fond:true,nom:()=>s.n,ico:()=>logoScene(s),col:()=>coulScene(s),jouer:()=>lancerScene(s.id),nommer(v){s.n=v.trim().slice(0,30)||s.n;sauver()},maj:majTuiles});
const cibleMusique=t=>({id:t.id,quoi:'musique',fond:true,nom:()=>t.name,ico:()=>logo(t.id),col:()=>coulMus(t),jouer:()=>lancerPiste(t.id),nommer(v){v=v.trim();if(!v||v===t.name)return;t.name=v;tx('readwrite',s=>s.put(t),'m').catch(()=>{})},maj:majTuiles});
const ONG=['Scènes','Musiques','Ambiances','Mes musiques','Favoris'];
const clavier=()=>PC||matchMedia('(hover:hover)').matches;
const coeurF=(i,n)=>el('button',{class:'ic ht','data-h':i,'aria-pressed':a_un('fav',i),'aria-label':'Favori : '+n,onclick:()=>{
 basculer('fav',i);const on=a_un('fav',i);for(const l of [...vuesF.values(),[$('f-vue')]])for(const e of l)for(const h of e.querySelectorAll('[data-h="'+i+'"]'))pose(h,'aria-pressed',on);if(st.ong==='Favoris')voirOnglet();dire(on?'Ajouté aux favoris.':'Retiré des favoris.')}},svg('coeur'));
const touche=i=>[st.keys[i]?'Changer la touche':'Choisir une touche',()=>demanderTouche(i)];
const egal=()=>el('span',{class:'eq','aria-hidden':'true'},el('i'),el('i'),el('i'));
const detail=s=>{const a=Object.keys(s.amb).filter(i=>ambs.has(i)).map(i=>ambs.get(i).nom);return a.length?a.map((n,k)=>k?min1(n):n).join(', '):s.hum==='@'?'Ma musique':'Musique seule'};
function tuileScene(s){
 const perso=!SCENES.has(s.id),k=st.keys[s.id],m=[...(clavier()?[touche(s.id)]:[]),...(perso?[['Changer le logo',()=>choisirLogo([cibleScene(s)])],['Supprimer',()=>retirerScene(s),'danger']]:[])];
 return el('div',{class:'tu'},el('button',{class:'tuile','data-f':s.id,style:'--c:'+coulScene(s),onclick:()=>lancerScene(s.id)},svg(logoScene(s)),egal(),el('span',{txt:s.n}),el('small',{txt:k?nomTouche(k):detail(s)})),coeurF(s.id,s.n),m.length>0&&el('button',{class:'ic dt','aria-label':'Options : '+s.n,'aria-haspopup':'menu',onclick:e=>{e.stopPropagation();menu(e.currentTarget,m)}},svg('points')))
}
function tuileMus(t){
 const k=st.keys[t.id],m=[...(clavier()?[touche(t.id)]:[]),['Changer le logo',()=>choisirLogo([cibleMusique(t)])],['Retirer',()=>retirerMusique(t),'danger']];
 return el('div',{class:'tu'},el('button',{class:'tuile','data-f':t.id,style:'--c:'+coulMus(t),title:t.name,onclick:()=>lancerPiste(t.id)},svg(logo(t.id)),egal(),el('span',{txt:t.name}),k&&el('small',{txt:nomTouche(k)})),el('button',{class:'ic dt seul','aria-label':'Options : '+t.name,'aria-haspopup':'menu',onclick:e=>{e.stopPropagation();menu(e.currentTarget,m)}},svg('points')))
}
const tuileAmb=a=>el('div',{class:'am'},el('button',{'data-f':a.id,onclick:()=>basculerAmb(a.id)},svg(a.ico),el('span',{txt:a.nom})),coeurF(a.id,a.nom));
const lignePiste=t=>el('li',{},el('button',{class:'pi','data-f':t.id,onclick:()=>lancerPiste(t.id)},el('i',{},svg('lecture')),el('span',{},t.nom,el('small',{txt:t.titre+', '+hms(t.d)}))),coeurF(t.id,t.nom));
const bloc=(t,g,...k)=>el('section',{class:'sec',style:'--c:var(--or)'},t&&el('h2',{txt:t}),g,...k),grille=(l,c='')=>el('div',{class:'grille '+c},...l);
// Chaque onglet n'est fabriqué qu'une fois, puis gardé
const vuesF=new Map();
function dessinerFond(){vuesF.clear();voirOnglet()}
function voirOnglet(){
 rangee($('f-ong'),ONG,st.ong,o=>{if(o===st.ong)return;st.ong=o;sauver();voirOnglet()});
 let l=vuesF.get(st.ong);if(!l){l=composer();if(st.ong!=='Favoris')vuesF.set(st.ong,l)}$('f-vue').replaceChildren(...l);majFond()
}
function composer(){
 if(st.ong==='Scènes'){return[...(st.scenes.length?[bloc('Mes scènes',grille(st.scenes.map(tuileScene)))]:[]),...[...new Set([...SCENES.values()].map(s=>s.grp))].map(g=>bloc(g,grille([...SCENES.values()].filter(s=>s.grp===g).map(tuileScene))))]}
 else if(st.ong==='Musiques'){return[bloc('',grille([...humeurs.values()].map(h=>el('button',{class:'tuile','data-f':'h-'+h.id,style:'--c:'+CH[h.id],onclick:()=>{st.hum=h.id;lancerHumeur(h.id)}},svg(h.ico),egal(),el('span',{txt:h.nom}))),'hum'),el('p',{class:'note',style:'margin-top:12px',txt:'Les morceaux d\'une humeur s\'enchaînent sans coupure, dans le désordre.'})),bloc('Choisir un morceau',...[...humeurs.values()].map(h=>{const l=[...pistes.values()].filter(t=>t.hum===h.id);const u=el('ul',{class:'lignes'}),remplir=()=>{if(!u.firstChild){u.append(...l.map(lignePiste));majFond()}},o=h.id===(fond().hum||st.hum);if(o)u.append(...l.map(lignePiste));return el('details',{open:o},el('summary',{onclick:remplir},el('b',{txt:h.nom}),' '+l.length+' morceaux'),u)}))]}
 else if(st.ong==='Ambiances'){return[el('p',{class:'note',style:'margin-top:14px',txt:'Touchez-en plusieurs pour les mélanger. Chacune a son volume.'}),...[...new Set([...ambs.values()].map(a=>a.grp))].map(g=>bloc(g,grille([...ambs.values()].filter(a=>a.grp===g).map(tuileAmb))))]}
 else if(st.ong==='Mes musiques'){const i=el('input',{type:'file',accept:'audio/*,video/*',multiple:true,id:'mf',onchange:e=>{ajouterMusiques([...e.target.files]);e.target.value=''}});return[el('div',{class:'btns',style:'margin-top:14px'},el('label',{class:'or bouton'},'Ajouter une musique',i),PC&&el('button',{txt:'Chercher sur Internet',onclick:()=>PC.chercher('')})),mus.length?bloc('',grille(mus.map(tuileMus))):el('p',{class:'vide',txt:'Ajoutez un fichier audio ou vidéo, sans limite de durée. Il joue derrière vos sons, et vous pouvez le mettre en pause, avancer ou garder un extrait.'})]}
 else{const f=st.fav,s=f.map(scene).filter(Boolean),p=f.map(i=>pistes.get(i)).filter(Boolean),a=f.map(i=>ambs.get(i)).filter(Boolean);const v=[s.length&&bloc('Scènes',grille(s.map(tuileScene))),a.length&&bloc('Ambiances',grille(a.map(tuileAmb))),p.length&&bloc('Morceaux',el('ul',{class:'lignes'},...p.map(lignePiste)))].filter(Boolean);return v.length?v:[el('p',{class:'vide',txt:'Aucun favori. Touchez le cœur d\'une scène, d\'une ambiance ou d\'un morceau pour le retrouver ici.'})]}
}
async function ajouterMusiques(files){
 let rate=[],garde=true;const neufs=[];lireLogos();for(const f of files){
  const ok=await new Promise(r=>{const a=new Audio(),u=URL.createObjectURL(f),e=v=>{clearTimeout(t);URL.revokeObjectURL(u);r(v)},t=setTimeout(()=>e(false),10000);a.onloadedmetadata=()=>e(true);a.onerror=()=>e(false);a.src=u});if(!ok){rate.push(f.name);continue}
  const t={id:nouvelId('m'),name:f.name.replace(/\.[^.]+$/,'').slice(0,90)||'Musique',blob:f};mus.push(t);neufs.push(t);try{await tx('readwrite',s=>s.put(t),'m')}catch(e){garde=false}}
 const n=neufs.length;if(n){await habiller(neufs.map(cibleMusique));st.ong='Mes musiques';sauver();mode('fond')}dessinerFond();
 if(n)choisirLogo(neufs.map(cibleMusique),true);if(!n||!garde||rate.length)dire([n&&(n>1?n+' musiques ajoutées.':'Musique ajoutée.'),!garde&&'Elle ne pourra pas être gardée après fermeture (mémoire pleine ?).',rate.length&&'Illisible : '+rate.join(', ')+'.'].filter(Boolean).join(' '));return n
}
function retirerMusique(t){const i=mus.indexOf(t);if(F.piste?.id===t.id)couperFond();mus.splice(i,1);tx('readwrite',s=>s.delete(t.id),'m').catch(()=>{});dessinerFond();dire('« '+t.name+' » retirée.',()=>{mus.splice(i,0,t);tx('readwrite',s=>s.put(t),'m').catch(()=>{});dessinerFond()})}
