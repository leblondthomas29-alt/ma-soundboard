// État, pads et réglages (mode Soundboard)
const PC=window.pc?{}:null,$=i=>document.getElementById(i);
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').toLowerCase();
const hms=t=>{t=Math.max(0,Math.floor(t||0));const h=Math.floor(t/3600),s=String(t%60).padStart(2,'0'),n=Math.floor(t/60)%60;return h?h+':'+String(n).padStart(2,'0')+':'+s:n+':'+s};
const sec=t=>t>=60?hms(t):t.toFixed(1).replace('.',',')+' s';
function el(t,o={},...k){const e=document.createElement(t);for(const [a,v] of Object.entries(o)){if(v==null||v===false&&!a.startsWith('aria-'))continue;if(a==='txt')e.textContent=v;else if(a.startsWith('on'))e[a]=v;else e.setAttribute(a,v===true&&!a.startsWith('aria-')?'':v)}e.append(...k.filter(x=>x!=null&&x!==false));return e}

// Icônes de l'interface (24 × 24) ; les autres viennent de icones.js (512 × 512)
const UI={coeur:'M12 20.5C5 15.5 2.500 12 2.500 8.500A5 5 0 0 1 12 6.500a5 5 0 0 1 9.500 2C21.500 12 19 15.500 12 20.500z',lecture:'M7 4.500v15l12.500-7.500z',pause:'M6 4.500h4.500v15H6zM13.500 4.500H18v15h-4.500z',suivant:'M4.500 4.500v15L15 12zM16 4.500h3.500v15H16z',des:'M4.500 3h6A1.500 1.500 0 0 1 12 4.500v6A1.500 1.500 0 0 1 10.500 12h-6A1.500 1.500 0 0 1 3 10.500v-6A1.500 1.500 0 0 1 4.500 3zM5.700 4.900a.9.9 0 1 0 0 1.800.9.9 0 0 0 0-1.800zM9.300 8.300a.9.9 0 1 0 0 1.800.9.9 0 0 0 0-1.800zM13.500 10.500h6A1.500 1.500 0 0 1 21 12v7.500a1.500 1.500 0 0 1-1.500 1.500H12a1.500 1.500 0 0 1-1.500-1.500v-6h1.200a1.800 1.800 0 0 0 1.800-1.800zM15.800 14.400a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400z',points:'M12 2.200a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600zM12 9.700a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600zM12 17.200a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600z'},
 TR={volume:'M3.500 9.500v5h3.500l5 4v-13l-5 4zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.300a8 8 0 0 1 0 11.400',reglages:'M4 7h7M17 7h3M4 17h3M13 17h7M14 4.500v5M10 14.500v5',fermer:'M6 6l12 12M18 6L6 18',plus:'M12 5v14M5 12h14'};
const moules={};
// Page web : les logos du premier écran arrivent d'abord (icones.js), les autres juste après (icones2.js). Un logo demandé trop tôt est complété à son arrivée
let suite=!!SUITE;const tardifs=[];
function svg(n){if(suite&&!ICO[n]&&!UI[n]&&!TR[n]){const s=dessin(n);tardifs.push([s,n]);return s}return(moules[n]||=dessin(n)).cloneNode(true)}
const remplirLogo=(s,n)=>{s.setAttribute('viewBox','0 0 512 512');s.firstChild.setAttribute('d',ICO[n]||ICO['musical-notes'])};
const logosArrives=SUITE?new Promise(ok=>{window.lireSuite=(k=0)=>{const e=document.createElement('script'),avant=new Set(Object.keys(ICO));e.src=SUITE;e.onload=()=>{suite=false;for(const n of Object.keys(ICO))if(!avant.has(n))DEPART.add(n);for(const [s,n] of tardifs.splice(0))remplirLogo(s,n);ok()};e.onerror=()=>{e.remove();for(const [s] of tardifs)remplirLogo(s);setTimeout(lireSuite,Math.min(20000,1500*2**k),k+1)};document.head.append(e)}}):Promise.resolve();
function dessin(n){const s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');s.setAttribute('viewBox',ICO[n]?'0 0 512 512':'0 0 24 24');s.setAttribute('aria-hidden','true');if(TR[n])s.setAttribute('class','t');p.setAttribute('d',UI[n]||TR[n]||ICO[n]||'');s.append(p);return s}
const pose=(e,a,v)=>{v=String(v);if(e.getAttribute(a)!==v)e.setAttribute(a,v)};   // n'écrit que si ça change
const icone=(b,n)=>{if(b.dataset.vu!==n){b.dataset.vu=n;b.querySelector('svg')?.remove();b.prepend(svg(n))}};
for(const b of document.querySelectorAll('[data-i]'))icone(b,b.dataset.i);

// Les catégories, dans l'ordre, avec leur couleur
const COUL={'Banquet du roi':'#c9a6ff','Kaamelott':'#5fc9f3','Christ cosmique':'#ffd84a','Mèmes':'#ff8a5c','Mèmes français':'#8fb8ff','Films français':'#ff9b9b','Télé et politique':'#f7b267','Films et séries':'#b8e06a','Dessins animés':'#7fe0d0','Jeux vidéo':'#8fdca0','Musiques':'#e29bff','Sport':'#d3e35f','Téléphone et PC':'#9fd0ff','Bruitages':'#ffcf8a','Mes sons':'#ff9fc4'};
const ORIGINES=['Téléchargés','Mes fichiers','Enregistrés','Dossiers importés'];   // titres de « Mes sons » : d'où vient chaque son ajouté
const CG={'Arrivée du roi':'#ffd84a','À table':'#ffa95c','Réactions':'#ff9fc4','Complot':'#c9a6ff','Combat':'#ff8d7d','Bêtes et magie':'#8fdca0'};
// Vos catégories (categories.js). etq : pour chaque son rangé, le nom et la couleur de sa première catégorie, et les mots à chercher
let etq=new Map();
function relier(){
 const a=etq;etq=new Map();
 st.listes.forEach((l,k)=>{l.sg||=[];l.sub||={};l.c||=TEINTES[0][k%7][1];for(const i of l.ids){const t=l.n+' '+(l.sub[i]||''),e=etq.get(i);if(e)e.t+=' '+t;else etq.set(i,{n:l.n,c:l.c,t})}});
 for(const i of new Set([...a.keys(),...etq.keys()]))if(a.get(i)?.t!==etq.get(i)?.t){const p=pads.get(i);if(p)p.txn=p.phn=null}
}
const famille=p=>p.cat==='Mes sons'&&etq.get(p.id)?.c||p.cat==='Banquet du roi'&&CG[p.grp]||COUL[p.cat]||'#ff9fc4',coul=p=>st.cols[p.id]||famille(p);

// Réglages gardés sur l'appareil. Les noms d'avant la version 2 sont conservés.
const DEF={v:0,mode:'sons',cat:'Tout',grp:{},vol:100,svol:100,mvol:60,avol:80,rate:100,fx:'Normal',solo:false,rep:'stop',fav:[],loop:[],keys:{},pv:{},trim:{},gn:{},noms:{},hid:[],rec:[],listes:[],scenes:[],duck:true,dukv:false,viv:true,mdis:true,mloop:false,icos:{},cols:{},mpos:{},mcut:{},mcur:'',ong:'Scènes',hum:'banquet',fond:{},stop:PC?'Control+F12':'Escape',mkey:PC?'Control+Alt+P':'m',nkey:'',mukey:'',nomsLus:false,mic:'',head:'',cable:'',mv:100,cv:80,mute:false,haut:false,tele:false,vuDisc:false,maj:true,vue:''};
let st={...DEF};
try{const l=JSON.parse(localStorage.getItem('sb1')||'null');if(l){st={...DEF,...l};if(!l.v)migrer(l)}}catch(e){}
st.v=2;
function migrer(l){
 const A=i=>DATA.alias[i]||i,u=a=>[...new Set((a||[]).map(A))],sons=new Map(DATA.sons.map(e=>[e[0],e]));
 st.fav=u(l.fav);st.rec=u(l.rec).filter(i=>!/^[an]-/.test(i));st.loop=(l.loop||[]).filter(i=>!DATA.alias[i]&&!/^b-bq-/.test(i));st.hid=(l.hid||[]).filter(i=>!DATA.alias[i]);
 st.keys=Object.fromEntries(Object.entries(l.keys||{}).map(([i,k])=>[A(i),k]));
 st.pv=Object.fromEntries(Object.entries(l.pv||{}).filter(([i])=>!DATA.alias[i]));
 // Avant, le début et la fin trouvés tout seuls étaient aussi enregistrés : on ne garde que les vrais choix
 st.trim=Object.fromEntries(Object.entries(l.trim||{}).filter(([i,t])=>{if(DATA.alias[i])return false;const e=sons.get(i);return !i.startsWith('b-')||e&&(Math.abs(t[0]-e[8])>.3||t[1]<e[9]-1)}));
 if(l.mvol===50)st.mvol=60;st.svol=PC?100:Math.max(60,l.vol??100);if(PC&&l.vol===80)st.vol=100;st.hid.length||(st.hid=[])
}
let aSauver=0,essai=null;   // essai : vérification en cours (verif.js), rien n'est enregistré
// Pendant « Tout vérifier », seuls les appuis du robot comptent : les vôtres sont ignorés, sauf sur son bouton Arrêter.
// On regarde l'endroit touché, dès l'appui : le panneau du robot change de fenêtre sans cesse, et un clic entier pourrait se perdre
const surArret=e=>{const r=$('ro-s').getBoundingClientRect(),m=10;return e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m};
for(const t of ['pointerdown','pointerup','mousedown','click','keydown','input','change'])addEventListener(t,e=>{
 if(!essai||!e.isTrusted)return;const arret=t==='pointerdown'?surArret(e):t==='keydown'&&e.key==='Escape';if(arret){essai.arreter();if(t==='pointerdown')avale=performance.now()+1500}   // le compte rendu s'ouvre sous le doigt : le clic qui suit ne doit pas le fermer
 if(arret||!e.target.closest?.('#robot')){e.stopImmediatePropagation();if(e.cancelable)e.preventDefault()}},true);
const ecrire=()=>{clearTimeout(aSauver);aSauver=0;if(essai)return;try{localStorage.setItem('sb1',JSON.stringify(st))}catch(e){}};
const sauver=()=>{if(!aSauver)aSauver=setTimeout(()=>auRepos(()=>{if(aSauver)ecrire()},400),150)};
addEventListener('pagehide',ecrire);document.addEventListener('visibilitychange',()=>{if(document.hidden)ecrire()});

// Fichiers ajoutés et sons téléchargés, gardés dans IndexedDB (s : sons, m : musiques)
const base=new Promise((ok,no)=>{try{const r=indexedDB.open('soundboard',2);r.onupgradeneeded=()=>{for(const n of ['s','m'])if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n,{keyPath:'id'})};r.onsuccess=()=>ok(r.result);r.onerror=no}catch(e){no(e)}});base.catch(()=>{});
const tx=async(m,f,S='s')=>{const d=await base;return new Promise((ok,no)=>{const t=d.transaction(S,m),r=f(t.objectStore(S));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)})};
const fiche=p=>({id:p.id,name:p.nom0||p.nom,raw:p.raw,big:!!p.gros,dur:p.dur||0,de:p.grp,...(p.src?{}:{a:p.a,z:p.z,g:p.g,to:p.to})});
// Garde un son ajouté, puis lit la copie : l'original peut être déplacé ou supprimé, et rien ne reste en mémoire
const enregistrer=async p=>{await tx('readwrite',s=>s.put(fiche(p)));p.raw=(await tx('readonly',s=>s.get(p.id)))?.raw||p.raw;p.la=true};

// Reçoit un fichier au fil de l'eau ; on abandonne après 30 secondes sans rien recevoir
async function couler(u,recu,lien){
 const c=new AbortController();let h;const veille=()=>{clearTimeout(h);h=setTimeout(()=>c.abort(),30000)};veille();if(lien)lien.couper=assez=>{lien.non=!assez;lien.assez=assez;c.abort()};   // assez : on s'arrête là, ce qui est reçu suffit
 try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw 0;const tot=+r.headers.get('content-length')||0;if(!r.body){recu(new Uint8Array(await r.arrayBuffer()),tot);return''}
  const rd=r.body.getReader();for(;;){const {done,value}=await rd.read();if(done)break;veille();recu(value,tot)}return r.headers.get('content-type')||''
 }catch(e){if(lien?.assez)return'audio/mpeg';throw Error('Vérifiez votre connexion Internet.')}finally{clearTimeout(h)}
}
// Lecture d'un fichier de l'application, ou d'un son du web sur PC. suivi(reçu, total)
async function lireFichier(u,suivi){if(PC)return PC.lire(u,suivi);const l=[];let n=0;const t=await couler(u,(m,tot)=>{l.push(m);n+=m.length;suivi?.(n,tot)});return new Blob(l,{type:t})}
// Page web : « a#x-y » est un morceau d'un lot. Un son est prêt dès que son morceau est arrivé, sans attendre la fin du lot
const lots={},parLot=new Map();
function lot(f){
 const L=lots[f]={l:[],n:0,att:[]};
 couler(f,m=>{L.l.push(m);L.n+=m.length;if(L.att.length)L.att=L.att.filter(a=>L.n<a.z||a.ok())}).then(async()=>{
  L.att.forEach(a=>a.ok());L.att=[];   // lot complet : tous ses sons sont gardés sur l'appareil, puis le lot est oublié
  const l=(parLot.get(f)||[]).filter(p=>!p.raw&&!p.la);for(const p of l)p.raw=await morceau(f,...bouts(p.src));if(l.length)tx('readwrite',s=>{let r;for(const p of l)r=s.put(fiche(p));return r}).then(()=>l.forEach(p=>p.la=true)).catch(()=>{});delete lots[f]
 },e=>{delete lots[f];L.att.forEach(a=>a.no(e))});return L
}
const bouts=u=>u.split('#')[1].split('-').map(Number);
async function morceau(f,a,z){
 const L=lots[f]||lot(f);if(L.n<z)await new Promise((ok,no)=>L.att.push({z,ok,no}));
 const r=new Uint8Array(z-a);let n=0;for(const m of L.l){const d=Math.max(a,n),e=Math.min(z,n+m.length);if(d<e)r.set(m.subarray(d-n,e-n),d-a);n+=m.length}return r.buffer
}
const octets=u=>{if(!u)throw Error('Le fichier de ce son n\'est plus sur cet appareil.');return!PC&&u.includes('#')?morceau(u.split('#')[0],...bouts(u)):lireFichier(u).then(b=>b.arrayBuffer())};

// Logos : ceux du catalogue sont dans icones.js. La grande bibliothèque (logos.json) n'est lue qu'au besoin ;
// les dessins choisis sont gardés à part (sb1l) pour s'afficher dès l'ouverture
const DEPART=new Set(Object.keys(ICO));
try{Object.assign(ICO,JSON.parse(localStorage.getItem('sb1l')||'{}'))}catch(e){}
let LOGOS=null,lecture=null;
const souffler=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});   // rend la main au navigateur
const lireLogos=()=>lecture||=lireFichier('logos.json').then(b=>b.text()).then(async t=>{
 await logosArrives;
 const L=new Map(),l=t.trim().split('\n');let h=performance.now();   // par petits bouts, pour ne pas figer l'écran
 for(const x of l){const m=/^\s*\[".*\]/.exec(x);if(m){const [id,cat,nom,mots,d]=JSON.parse(m[0]);if(d&&!ICO[id])ICO[id]=d;L.set(id,{id,cat,nom,mots})}if(performance.now()-h>6){await souffler();h=performance.now()}}
 if(!L.size)throw 0;await preparer(L);LOGOS=L;return true}).catch(()=>{lecture=null;return false});
const logo=(i,def)=>Object.hasOwn(ICO,st.icos[i])||suite&&st.icos[i]?st.icos[i]:def||'musical-notes',logoDe=p=>logo(p.id,p.ico);
function garderLogos(){const o={};for(const n of Object.values(st.icos))if(!DEPART.has(n)&&ICO[n])o[n]=ICO[n];try{localStorage.setItem('sb1l',JSON.stringify(o))}catch(e){}}

// Pads : ceux du catalogue, puis ceux de l'utilisateur
const LET='azertyqsdfghwxcvbnuiopjk';
const pads=new Map();
DATA.sons.forEach(e=>pads.set(e[0],{id:e[0],nom0:e[1],nom:st.noms[e[0]]||e[1],cat:e[2],grp:e[3],src:e[4],def:PC?(e[5]?'Control+F'+e[5]:''):(e[5]?LET[e[5]-1]:''),qui:e[6],g:e[7],a:e[8],z:e[9],ico:e[10],fondu:e[11]||0}));
if(!PC)for(const p of pads.values()){const f=p.src.split('#')[0];if(!parLot.has(f))parLot.set(f,[]);parLot.get(f).push(p)}
let archives=null;
const lireArchives=()=>archives||=lireFichier('archives.json').then(b=>b.text()).then(t=>{for(const e of JSON.parse(t))if(!pads.has(e[0]))pads.set(e[0],{id:e[0],nom0:e[1],nom:st.noms[e[0]]||e[1],cat:'Kaamelott',grp:'Autres répliques',arch:true,src:e[3],def:'',qui:e[2],g:e[4],a:e[5],z:e[6],ico:e[7]});return true}).catch(()=>{archives=null;return false});
const a_un=(l,i)=>st[l].includes(i),basculer=(l,i)=>{st[l]=a_un(l,i)?st[l].filter(x=>x!==i):[...st[l],i];sauver()};
const toucheDe=(i,def='')=>i in st.keys?st.keys[i]:def;
const visibles=()=>{const h=new Set(st.hid);return[...pads.values()].filter(p=>!h.has(p.id))};
const listeDe=n=>st.listes.find(l=>l.n===n);

let q='',toutArch=false;
const CATS=()=>['Tout','Favoris','Récents','Mes sons',...st.listes.map(l=>l.n),...Object.keys(COUL).filter(c=>c!=='Mes sons')];
const puce=(t,on,f,c)=>el('button',{txt:t,'aria-pressed':on,onclick:f,...(c?{style:'--c:'+c}:{})});
// Une rangée de boutons n'est refaite que si ses noms ou ses couleurs changent ; sinon, on change seulement celui qui est enfoncé. plus : un bouton de plus, à la place plus.i
function rangee(o,l,cur,f,c=()=>'',plus){const s=l.map(n=>n+'\t'+(c(n)||'')).join('\n')+(plus?'\n+'+plus.i:'');if(o._s!==s){o._s=s;o._b=l.map(n=>puce(n,false,e=>f(n,e.currentTarget),c(n)));const k=[...o._b];if(plus)k.splice(plus.i,0,plus.b());o.replaceChildren(...k)}l.forEach((n,i)=>pose(o._b[i],'aria-pressed',n===cur))}
const GRP={};for(const e of DATA.sons)if(e[3]&&!(GRP[e[2]]||=[]).includes(e[3]))GRP[e[2]].push(e[3]);
// Les titres d'une catégorie (ceux qui ont encore des sons, s'il y en a plusieurs), et celui qui est choisi
const titres=c=>{const L=listeDe(c);if(L)return L.sg||[];const l=c==='Mes sons'?ORIGINES:GRP[c];if(!l)return[];const v=new Set();for(const p of visibles())if(p.cat===c)v.add(p.grp);const r=l.filter(t=>v.has(t));return r.length>1?r:[]};
const titre=()=>titres(st.cat).includes(st.grp[st.cat])?st.grp[st.cat]:'Tout';
// Nombre de sons de chaque catégorie, affiché dans la colonne de gauche sur grand écran
function compter(){const n={Tout:0},la=l=>l.filter(i=>pads.has(i)&&!st.hid.includes(i)).length;for(const p of visibles())if(!p.arch){n.Tout++;n[p.cat]=(n[p.cat]||0)+1}n.Favoris=la(st.fav);for(const l of st.listes)n[l.n]=la(l.ids);for(const b of $('cats').children)pose(b,'data-n',n[b.textContent]||'')}
function dessinerFiltres(){
 rangee($('cats'),CATS(),q?'':st.cat,(c,b)=>{montrer(b);st.cat=c;q=$('q').value='';toutArch=false;sauver();dessiner()},n=>listeDe(n)?.c||COUL[n],{i:4+st.listes.length,b:()=>el('button',{class:'plus',txt:'+ Nouvelle catégorie',onclick:()=>editer()})});compter();
 const L=listeDe(st.cat),G=titres(st.cat);$('grps').hidden=!!q||!G.length&&!L;if(!G.length&&!L||q)return;
 if($('grps')._c!==st.cat){$('grps')._c=st.cat;$('grps')._s=''}rangee($('grps'),['Tout',...G],titre(),(g,b)=>{montrer(b);st.grp[st.cat]=g;sauver();dessiner()},g=>L?.c||CG[g]||COUL[st.cat],L&&{i:G.length+1,b:()=>el('button',{class:'plus',txt:'+ Sous-catégorie',onclick:()=>editer(listeDe(st.cat),{sous:true})})})
}
// Fait défiler la rangée de boutons, sans bouger la page
const montrer=b=>{const r=b?.parentNode;if(r&&r.scrollWidth>r.clientWidth)r.scrollTo({left:b.offsetLeft-(r.clientWidth-b.offsetWidth)/2,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
// Recherche : le texte exact d'abord ; sinon ce qui se prononce pareil ou presque (« camelot », « cri cosmique », « caradoc »)
const phon=s=>norm(s).replace(/[^a-z0-9]+/g,' ').replace(/ch(?=r)|qu|q|ck/g,'k').replace(/c(?=[eiy])/g,'s').replace(/ch|sh/g,'#').replace(/c/g,'k').replace(/ph/g,'f').replace(/h/g,'').replace(/y/g,'i').replace(/z/g,'s').replace(/(?:ain|ein|in|im|un)(?![aeiounm])/g,'1').replace(/[ae][nm](?![aeiounm])/g,'2').replace(/eau|au/g,'o').replace(/ai|ei/g,'e').replace(/(.)\1+/g,'$1').replace(/([a-z0-9#]{3,}?)(?:e|s|t|x|d|p)+(?= |$)/g,'$1').trim();
const PETITS=new Set('le la les un une des du de au aux et en est ce qui que sur dans avec pour mon ma mes son sons sa ses je tu il on pas comme genre truc bruit bruits'.split(' '));
function ecart(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const l=[i];for(let j=1;j<=b.length;j++)l[j]=Math.min(p[j]+1,l[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=l}return p[b.length]}
const proche=(w,m)=>{const n=w.length>7?2:w.length>4?1:0;return m===w||w.length>3&&m.startsWith(w)||n>0&&Math.abs(w.length-m.length)<=n&&ecart(w,m)<=n};
let flou=false;
const texte=p=>{if(p.txn!==p.nom){p.txn=p.nom;p.tx=norm([p.nom,p.qui,p.grp,p.cat,etq.get(p.id)?.t].join(' '))}return p.tx};
function trouver(v,q){
 const m=norm(q).split(/\s+/).filter(Boolean),l=v.filter(p=>{const t=texte(p);return m.every(w=>t.includes(w))});if(l.length)return l;
 const k=[...new Set(norm(q).split(/[^a-z0-9]+/).filter(w=>w.length>1&&!PETITS.has(w)).map(phon).filter(w=>w.length>1))],bloc=k.join('');if(!k.length)return[];
 const n=v.map(p=>{if(p.phn!==p.nom){p.phn=p.nom;p.ph=phon([p.nom,p.qui,p.grp,p.cat,etq.get(p.id)?.t].join(' ')).split(' ')}return[p,k.filter(w=>p.ph.some(x=>proche(w,x))).length||(bloc.length>4&&p.ph.join('').includes(bloc)?k.length:0)]}),max=Math.max(...n.map(x=>x[1]));
 flou=true;return max?n.filter(x=>x[1]===max).map(x=>x[0]):[]   // ceux qui ont le plus de mots en commun
}
function choix(){
 const v=visibles();
 flou=false;if(q)return trouver(v,q);
 if(st.cat==='Favoris')return st.fav.map(i=>pads.get(i)).filter(p=>p&&!st.hid.includes(p.id));
 if(st.cat==='Récents')return st.rec.map(i=>pads.get(i)).filter(p=>p&&!st.hid.includes(p.id));
 const l=listeDe(st.cat);if(l){const s=titre(),h=new Set(st.hid),r=l.ids.map(i=>pads.get(i)).filter(p=>p&&!h.has(p.id)&&(s==='Tout'||l.sub[p.id]===s)),o=p=>l.sg.indexOf(l.sub[p.id]);return s==='Tout'&&l.sg.length?r.sort((a,b)=>o(a)-o(b)):r}   // d'abord les sons sans sous-catégorie
 const g=titre(),r=v.filter(p=>(st.cat==='Tout'||p.cat===st.cat)&&(!p.arch||toutArch&&st.cat==='Kaamelott')&&(st.cat==='Tout'||g==='Tout'||p.grp===g));
 return st.cat==='Mes sons'?r.sort((a,b)=>ORIGINES.indexOf(a.grp)-ORIGINES.indexOf(b.grp)):r
}
// Un pad n'est fabriqué qu'une fois. Ensuite, on ne touche qu'à ce qui a changé
let aff,favs,bcls;
const MOULE=el('div',{class:'cell'},el('button',{class:'pad'},el('u')),el('button',{class:'ic ht'},svg('coeur')),el('button',{class:'ic dt','aria-haspopup':'menu'},svg('points')));
function cellule(p){
 const k=toucheActive(p,aff),bcl=bcls.has(p.id),fav=favs.has(p.id),co=coul(p),lo=logoDe(p),qui=p.qui===p.grp&&p.cat===st.cat&&!q?'':p.qui,s=p.nom+'\n'+co+lo+k+bcl+!qui;let c=p.cel;   // pas « Star Wars » sous chaque pad du titre « Star Wars »
 if(!c){const e=MOULE.cloneNode(true);e.dataset.id=p.id;c=p.cel={e,pad:e.children[0],u:e.children[0].firstChild,ht:e.children[1],dt:e.children[2],s:'',f:null,pr:-1};oeil.observe(e);if(p.pend)c.pad.classList.add('ld');if(voix.length)allumer1(p)}
 if(c.f!==fav)c.ht.setAttribute('aria-pressed',c.f=fav);
 const pr=tri?+dansTri(p):-1;if(c.pr!==pr){c.pr=pr;c.e.classList.toggle('pris',pr===1);if(pr<0)c.pad.removeAttribute('aria-pressed');else c.pad.setAttribute('aria-pressed',pr===1)}   // on choisit les sons d'une catégorie
 if(c.s!==s){
  c.s=s;c.pad.style.setProperty('--c',co);c.pad.title=p.nom+(p.qui?' ('+p.qui+')':'');c.ht.setAttribute('aria-label','Favori : '+p.nom);c.dt.setAttribute('aria-label','Options : '+p.nom);
  c.pad.replaceChildren(...[svg(lo),el('b',{txt:p.nom}),qui&&el('small',{txt:qui}),k&&el('kbd',{txt:nomTouche(k).replaceAll(' + ','+')}),bcl&&el('small',{txt:'En boucle'}),c.u].filter(Boolean))
 }
 return c.e
}
const etats=()=>{aff=affectations();favs=new Set(st.fav);bcls=new Set(st.loop)},majPad=p=>{etats();if(p.cel)cellule(p)};
$('pads').addEventListener('click',e=>{
 const b=e.target.closest('button'),p=pads.get(b?.closest('.cell')?.dataset.id);if(!p)return;
 if(b===p.cel.pad)presser(p);else if(b===p.cel.ht)aimer(p);else{e.stopPropagation();menuSon(p,b)}
});
const LARGES=new Set(['Kaamelott','Christ cosmique','Mèmes français','Films français','Télé et politique']),phrase=p=>LARGES.has(p.cat);   // une réplique demande un pad plus large
// Met ces éléments dans cet ordre, en ne déplaçant que le nécessaire
function ranger(o,l){const s=new Set(l);for(const e of [...o.children])if(!s.has(e))e.remove();let n=o.firstChild;for(const e of l)if(e===n)n=n.nextSibling;else o.insertBefore(e,n)}
let plan=[],vue='',secs=new Map(),suitePose=0;
const LARGE=matchMedia('(max-width:620px)'),premiers=()=>(LARGE.matches?3:Math.max(3,Math.floor((Math.min(innerWidth,1320)-60)/158)))*(Math.ceil(innerHeight/126)+1);
// Pose d'abord les pads de l'écran ; le reste suit aux images d'après, sans rien bloquer
function poser(n){
 cancelAnimationFrame(suitePose);let r=n;const l=[];
 for(const b of plan){
  if(r<=0)break;if(!b.l){l.push(b.e);continue}
  let s=secs.get(b.t);if(!s){const g=el('div',{class:'grille'});s={e:el('section',{class:'sec'},b.t&&el('h2',{txt:b.t}),g),g};secs.set(b.t,s)}
  s.g.className='grille'+(b.l.some(phrase)?' phrases':'');s.e.style.setProperty('--c',b.k||famille(b.l[0]));
  b.c||=[];while(b.c.length<b.l.length&&b.c.length<r)b.c.push(cellule(b.l[b.c.length]));ranger(s.g,b.c);r-=b.l.length;l.push(s.e)
 }
 ranger($('pads'),l);if(r<=0)suitePose=requestAnimationFrame(()=>poser(n+45))
}
function dessiner(){
 etats();dessinerFiltres();const l=choix();plan=[];
 const L=!q&&listeDe(st.cat),rangees=!q&&(st.cat==='Favoris'||st.cat==='Récents'),note=t=>el('p',{class:'note',txt:t}),net=()=>el('div',{class:'btns'},el('button',{class:'or',txt:'Chercher « '+q+' » sur Internet',onclick:()=>PC.chercher(q)}));
 if(flou&&l.length)plan.push({e:note('Aucun son avec « '+q+' ». Voici ce qui ressemble :')});
 if(L&&!tri)plan.push({e:barreCat(L)});
 const parT=new Map(),miens=titres('Mes sons').length;for(const p of l){const t=rangees?'':L?L.sub[p.id]||'':(st.cat==='Tout'||q)&&p.cat==='Mes sons'?etq.get(p.id)?.n||p.cat:q&&p.arch?'Autres répliques de Kaamelott':(st.cat==='Tout'||q)&&p.cat!=='Banquet du roi'?p.cat:p.cat==='Mes sons'&&!miens?'':p.grp||'';let b=parT.get(t);if(!b){b={t,l:[],k:L&&L.c};parT.set(t,b);plan.push(b)}b.l.push(p)}
 if(!q&&st.cat==='Kaamelott'&&!toutArch&&titre()==='Tout')plan.push({e:el('div',{class:'sec'},note('Les répliques longues ou moins connues sont rangées à part. Elles restent dans la recherche.'),el('div',{class:'btns',style:'margin-top:10px'},el('button',{txt:'Voir les '+DATA.nbArchives+' autres répliques',onclick:async()=>{if(await lireArchives()){toutArch=true;dessiner()}else dire('Vérifiez votre connexion Internet.')}})))});
 if(!l.length)plan.push({e:el('div',{},el('p',{class:'vide',txt:q?'Aucun son ne correspond à « '+q+' ».':st.cat==='Favoris'?'Aucun favori. Touchez le cœur d\'un pad pour le retrouver ici.':st.cat==='Récents'?'Les derniers sons joués apparaîtront ici.':L?'Rien ici pour le moment. Touchez « Choisir des sons » pour en prendre dans la soundboard, ou « Ajouter » pour vos fichiers.':st.cat!=='Mes sons'?'Vous avez supprimé tous ces sons. Pour les retrouver : Réglages, puis « Remettre les sons supprimés ».':'Aucun son ajouté. Touchez « Ajouter un son » pour choisir un fichier.'}),q&&PC&&net())});
 if(flou&&l.length&&PC)plan.push({e:net()});
 // Autre vue : on repart du haut de la liste. Même vue : on ne change que les différences
 const v=q?'?'+q:st.cat+'\n'+titre(),autre=v!==vue,n=$('pads').querySelectorAll('.cell').length;vue=v;
 if(autre){if($('pads').firstChild&&st.mode!=='sons'||$('pads').firstChild&&$('pads').getBoundingClientRect().top<basFixe()-1)remonter=true;$('pads').replaceChildren();secs=new Map()}
 poser(autre?premiers():Math.max(n+30,premiers()));if(remonter&&st.mode==='sons'){remonter=false;scrollBy(0,$('pads').getBoundingClientRect().top-basFixe())}
}
let remonter=false;
// Bas de ce qui reste collé en haut de l'écran : les catégories et les titres sur téléphone, les titres seuls sur grand écran
const basFixe=()=>Math.max(0,...['filtres','grps'].map($).filter(e=>getComputedStyle(e).position==='sticky').map(e=>e.getBoundingClientRect().bottom));
function hasard(){const l=visibles().filter(p=>!p.arch&&!voix.some(v=>v.p===p)&&p.id!==st.rec[0]),p=l[Math.floor(Math.random()*l.length)];if(p){jouer(p);dire(p.nom)}}
// Prépare à l'avance les sons affichés : d'abord le fichier, puis le décodage quand la liste ne bouge plus
const aEcran=new Set();let enVol=0,tE;
const oeil=new IntersectionObserver(es=>{for(const e of es){const p=pads.get(e.target.dataset.id);if(e.isIntersecting&&p)aEcran.add(p);else aEcran.delete(p)}clearTimeout(tE);tE=setTimeout(preparerEcran,90)},{rootMargin:'160px'});
function preparerEcran(){for(const p of aEcran){if(enVol>=3)return;if(p.buf||p.att||p.gros||p.rate>Date.now())continue;enVol++;charger(p).catch(()=>p.rate=Date.now()+15000).finally(()=>{enVol--;preparerEcran()})}}
// Dessin du son dans la fenêtre « Régler le son », tant qu'il joue
let ro=0;function suivreOnde(){cancelAnimationFrame(ro);if(!$('d-son').open||!regle)return;const v=voix.findLast(v=>v.p===regle);onde(v&&ou(v));if(v)ro=requestAnimationFrame(suivreOnde)}
function recent(p){st.rec=[p.id,...st.rec.filter(x=>x!==p.id)].slice(0,30);sauver()}
function aimer(p){basculer('fav',p.id);PC?.liste();const on=a_un('fav',p.id);if(st.cat==='Favoris'&&!q)dessiner();else{majPad(p);compter()}if(on&&p.cel)battre(p.cel.ht);dire(on?'Ajouté aux favoris.':'Retiré des favoris.')}
const battre=b=>{if(!matchMedia('(prefers-reduced-motion:reduce)').matches)b.firstChild.animate([{transform:'scale(.7)'},{transform:'scale(1.35)',offset:.5},{transform:'scale(1)'}],{duration:260,easing:'ease-out'})};

// Menu ⋮
let ouvert=null;
function fermerMenu(retour){if(!ouvert)return;$('menu').hidden=true;if(retour)ouvert.focus();ouvert=null}
function menu(b,l){if(ouvert===b)return fermerMenu();ouvert=b;const m=$('menu');m.replaceChildren(...l.map(([t,f,c])=>el('button',{role:'menuitem',txt:t,class:c,onclick:()=>{fermerMenu(true);f()}})));m.hidden=false;const r=b.getBoundingClientRect(),w=m.offsetWidth,h=m.offsetHeight,bas=innerHeight-$('barre').offsetHeight;m.style.left=Math.max(8,Math.min(r.right-w,document.documentElement.clientWidth-w-8))+scrollX+'px';m.style.top=(r.bottom+h+8<bas?r.bottom+2:Math.max(4,r.top-h-2))+scrollY+'px';m.firstChild.focus({preventScroll:true})}
addEventListener('click',e=>{if(ouvert&&!e.target.closest('#menu'))fermerMenu()});
$('menu').onkeydown=e=>{const l=[...$('menu').children],i=l.indexOf(document.activeElement);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();l[(i+(e.key==='ArrowDown'?1:-1)+l.length)%l.length].focus()}else if(e.key==='Escape'){e.stopPropagation();fermerMenu(true)}else if(e.key==='Tab')fermerMenu(true)};
function menuSon(p,b){const l=!q&&listeDe(st.cat),f=st.cat==='Favoris'&&!q;menu(b,[tri&&['Écouter',()=>jouer(p)],[a_un('fav',p.id)?'Retirer des favoris':'Ajouter aux favoris',()=>aimer(p)],['Régler le son',()=>regler(p)],['Changer le logo',()=>choisirLogo([cibleSon(p)])],['Ranger dans une catégorie',()=>rangerSon(p)],f&&st.fav[0]!==p.id&&['Mettre en premier',()=>{st.fav=[p.id,...st.fav.filter(x=>x!==p.id)];sauver();dessiner()}],l&&['Retirer de « '+l.n+' »',()=>{sortirDe(l,[p.id]);change()}],['Supprimer',()=>supprimer(p),'danger']].filter(Boolean))}
function supprimer(p){
 const l=[...pads.entries()],i=l.findIndex(([k])=>k===p.id);voix.filter(v=>v.p===p).forEach(finir);
 if(p.src){if(!st.hid.includes(p.id))st.hid.push(p.id)}else{pads.delete(p.id);tx('readwrite',s=>s.delete(p.id)).catch(()=>{})}
 sauver();dessiner();PC?.touches();
 dire('« '+p.nom+' » supprimé.',()=>{if(p.src)st.hid=st.hid.filter(x=>x!==p.id);else{const r=[...pads.entries()];r.splice(i,0,[p.id,p]);pads.clear();r.forEach(([k,v])=>pads.set(k,v));tx('readwrite',s=>s.put(fiche(p))).catch(()=>{})}sauver();dessiner();PC?.touches()})
}
let mt,defaire;
function dire(t,f,l='Annuler'){$('undo').textContent=l;$('mt').textContent=t;defaire=f;$('undo').hidden=!f;const h=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;if($('msg').parentNode!==h)h.append($('msg'));$('msg').hidden=false;clearTimeout(mt);mt=setTimeout(()=>$('msg').hidden=true,f?8000:4000)}
$('undo').onclick=()=>{$('msg').hidden=true;defaire?.()};
// Une simple nouvelle ne chasse jamais un message qui a un bouton (« Annuler », « Voir ») : elle se tait, ou attend son tour
function signaler(t,attendre){if($('msg').hidden||$('undo').hidden)dire(t);else if(attendre)setTimeout(signaler,700,t,true)}

// Appuis : le bouton s'enfonce dès qu'on le touche, et ce qu'il va jouer se prépare avant même que le doigt se relève
let dejaFait=null,avale=0;const doigts=new Map();   // dejaFait : cet appui a déjà agi (un objet neuf à chaque appui) ; avale : jusqu'à cette heure, le prochain vrai clic ne compte pas
// Au doigt, ces boutons agissent dès que le doigt se pose : on ne fait pas défiler la page depuis eux (même liste dans style.css). Les autres attendent que le doigt se relève.
// À la souris, tous agissent à l'appui, sauf ceux qui effacent quelque chose (on peut encore s'écarter) et ceux pour lesquels le navigateur exige un clic entier
const VIFS='#t-sons,#t-fond,#b-vol,#b-reg,#b-has,#b-disc,#seul,#mute,#b-maj,#f-pp,#f-sv,#stop,#e-pp,#e-sv,#e-re,#e-m,#e-p,#e-a,#e-z,#menu button:not(.danger),#s-j,#l-vue,#l-ok,#l-fin,#undo,[data-ferme]',AU_CLIC='.danger,.clic,#e-x,#s-o,.bouton,#c-out,#ve-ok,#ve-cp,#rec,#os,#ow,#gc,#dc-w,#mj-re,#mj-av';
let focusPose=false;
function agir(b){
 const f=document.activeElement;if(f!==b&&f?.matches?.('input:not([type=range]),textarea'))f.blur();   // un nom qu'on vient d'écrire est d'abord gardé
 dejaFait={b};const a=document.activeElement;b.click();focusPose=document.activeElement!==a
}
// Une fenêtre vient de s'ouvrir ou de se fermer sous le doigt : le deuxième appui d'un double appui ne doit pas tomber sur ce qui est apparu à cet endroit
let dernier={t:-9e9,x:0,y:0},couche=-9e9;
const couchePosee=()=>{couche=performance.now()};
const padDe=b=>b?.matches('#pads .pad')?pads.get(b.parentNode.dataset.id):null;
addEventListener('pointerdown',e=>{
 dejaFait=null;const t=performance.now(),a=dernier;
 if(e.isTrusted){const f=!!e.target.closest?.('[data-ferme]');dernier={t,x:e.clientX,y:e.clientY,f};avale=0;if(couche>=a.t&&t-a.t<420&&!(f&&a.f)&&Math.hypot(a.x-e.clientX,a.y-e.clientY)<24)return avale=t+900}   // (pas pour les appuis du robot, ni pour fermer deux fenêtres de suite)
 const b=e.target.closest?.('button,.bouton,summary');for(const d of doigts.values())d.multi=true;if(!b||b.disabled)return;
 const p=padDe(b),d={b,p,x:e.clientX,y:e.clientY,multi:doigts.size>0};doigts.set(e.pointerId,d);focusPose=false;
 const souris=e.pointerType==='mouse',vite=e.button===0&&(souris?!b.matches(AU_CLIC):b.matches(VIFS)&&navigator.userActivation?.hasBeenActive);
 if(b.matches('.dt,#aj'))lireLogos();
 if(p){if(vite){dejaFait={b};fermerMenu();presser(p)}else chauffer(p)}   // au doigt, on attend de savoir si la page défile
 else if(vite)agir(b);else if(b.dataset.f)d.f=preparerFond(b.dataset.f);
 // Le bouton s'enfonce à l'image suivante ; dans les grandes listes, une image plus tard, pour ne pas clignoter quand on fait défiler vite. (Pas de minuterie : le navigateur les retarde tant que le doigt est posé)
 const ap=()=>b.classList.add('ap');if(!souris&&!dejaFait&&b.matches('.pad,.tuile,.pi,.lo,summary'))d.h=requestAnimationFrame(ap);else ap()
},{capture:true,passive:true});
function relever(e,non){
 const d=doigts.get(e.pointerId);if(!d)return;doigts.delete(e.pointerId);cancelAnimationFrame(d.h);if(dejaFait)setTimeout(x=>{if(dejaFait===x)dejaFait=null},600,dejaFait);
 if(non){if(d.f)oublierFond(d.f);return d.b.classList.remove('ap')}
 d.b.classList.add('ap');setTimeout(()=>d.b.classList.remove('ap'),90);
 // Deux doigts à la fois : le navigateur n'envoie aucun clic, on joue le pad nous-mêmes
 if(d.p&&d.multi&&e.pointerType!=='mouse'&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<14&&!dejaFait){dejaFait={b:d.b};presser(d.p)}
}
addEventListener('pointerup',e=>relever(e),{capture:true,passive:true});addEventListener('pointercancel',e=>relever(e,true),{capture:true,passive:true});
addEventListener('click',()=>demarrer(),{once:true,capture:true});   // le premier geste, n'importe où, réveille le moteur du son
// Déjà fait à l'appui : le clic qui suit ne compte pas, même s'il tombe sur autre chose (une fenêtre vient de s'ouvrir ou de se fermer)
addEventListener('click',e=>{if(e.detail&&(dejaFait||e.isTrusted&&performance.now()<avale)){dejaFait=null;avale=0;e.preventDefault();e.stopImmediatePropagation()}},true);
addEventListener('mousedown',e=>{if(dejaFait&&focusPose||performance.now()<avale)e.preventDefault()},true);   // laisse le curseur là où la fenêtre l'a mis

// Fenêtres
const ouvrir=i=>{const d=$(i);if(!d.open){d.showModal();d.scrollTop=0;couchePosee()}};
for(const d of document.querySelectorAll('dialog')){d.addEventListener('click',e=>{if(e.target===d&&e.detail){const r=d.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)d.close()}});d.addEventListener('close',()=>{couchePosee();if(!d.open&&capt?.d===d.id)capturer(null);if(d.contains($('msg')))([...document.querySelectorAll('dialog[open]')].at(-1)||document.body).append($('msg'))})}
for(const b of document.querySelectorAll('[data-ferme]'))b.onclick=()=>b.closest('dialog').close();
const curseur=(i,k,f,u=' %')=>{const e=$(i);if(!e)return;const o=e.parentNode.querySelector('output'),m=()=>{e.value=st[k];o.textContent=k==='rate'?'×'+(st[k]/100).toFixed(2).replace('.',','):st[k]+u};e.oninput=()=>{st[k]=+e.value;sauver();majCurseurs();f()};(curseur.l||=[]).push(m);m()};
const majCurseurs=()=>curseur.l.forEach(m=>m());

// Régler un son
let regle=null,crete=null;
async function regler(p){
 regle=p;crete=null;$('s-nom').value=p.nom;$('s-onde').hidden=true;ouvrir('d-son');majRegle();
 try{await charger(p)}catch(e){return dire(e.message)}
 if(regle!==p)return;$('s-onde').hidden=false;majRegle()
}
function majRegle(){
 const p=regle;if(!p)return;const k=toucheActive(p);
 $('s-lo').style.setProperty('--c',coul(p));icone($('s-lo'),logoDe(p));
 $('s-v').value=st.pv[p.id]??100;$('s-v').nextElementSibling.textContent=$('s-v').value+' %';
 $('s-f').setAttribute('aria-pressed',a_un('fav',p.id));$('s-l').setAttribute('aria-pressed',a_un('loop',p.id));
 $('s-k').textContent=capt?.id===p.id?(PC?'Appuyez sur Ctrl + une touche…':'Appuyez sur une touche…'):k?'Touche : '+nomTouche(k):'Choisir une touche';$('s-k').hidden=!PC&&!matchMedia('(hover:hover)').matches;
 const ra=st.listes.filter(l=>l.ids.includes(p.id)).map(l=>l.n+(l.sub[p.id]?' / '+l.sub[p.id]:''));$('s-rt').textContent=ra.length?'Ce son est rangé dans : '+ra.join(', ')+'.':'Ce son n\'est dans aucune de vos catégories.';
 $('s-o').hidden=!(p.id in st.trim||p.id in st.pv||p.id in st.noms||p.id in st.icos||p.id in st.cols||a_un('loop',p.id))||!p.src;
 if(p.buf){const t=partie(p);['s-a','s-z'].forEach((i,n)=>{$(i).max=p.buf.duration;$(i).value=t[n];$(i+'o').textContent=sec(t[n])});onde()}
}
function onde(x){
 const c=$('onde'),r=devicePixelRatio||1,W=c.clientWidth,H=c.clientHeight,p=regle;if(!W||!p?.buf)return;if(c.width!==Math.round(W*r)){c.width=Math.round(W*r);c.height=Math.round(H*r)}
 const g=c.getContext('2d'),n=Math.floor(W/5),D=p.buf.duration;g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);
 if(crete?.length!==n){if(p.buf.flux)crete=Array(n).fill(.3);else{const d=p.buf.getChannelData(0),z=d.length/n;let M=.01;crete=Array.from({length:n},(_,i)=>{let m=0;for(let j=Math.floor(i*z);j<(i+1)*z;j+=4)m=Math.max(m,Math.abs(d[j]||0));M=Math.max(M,m);return m}).map(v=>v/M)}}
 g.fillStyle='#17352a';const [a,b]=partie(p).map(t=>t/D),pos=x===undefined?null:a+x*(b-a);crete.forEach((m,i)=>{const f=i/n;g.globalAlpha=f<a||f>b?.14:pos===null||f<=pos?1:.4;const h=Math.max(2,m*(H-8));g.fillRect(i*5,(H-h)/2,3,h)});g.globalAlpha=1
}
['s-a','s-z'].forEach((i,n)=>$(i).oninput=e=>{const t=partie(regle);t[n]=+e.target.value;if(t[1]-t[0]<.1)t[n]=n?t[0]+.1:t[1]-.1;st.trim[regle.id]=t;sauver();majRegle()});
$('s-v').oninput=e=>{st.pv[regle.id]=+e.target.value;voix.filter(v=>v.p===regle).forEach(v=>{v.g.gain.value=dB(regle.g||0)*e.target.value/100;adoucir(v)});sauver();majRegle()};
function nommer(p,v){v=v.trim();if(!v||v===p.nom)return;p.nom=v;if(p.src)st.noms[p.id]=v;else{p.nom0=v;tx('readwrite',s=>s.put(fiche(p))).catch(()=>{})}sauver();if(st.cat==='Tout'&&!q)majPad(p);else dessiner()}
$('s-nom').onchange=()=>{nommer(regle,$('s-nom').value);$('s-nom').value=regle.nom};
$('s-lo').onclick=()=>choisirLogo([cibleSon(regle)]);
$('s-nom').onkeydown=e=>{if(e.key==='Enter')$('s-nom').blur()};
$('s-j').onclick=()=>jouer(regle);$('s-f').onclick=()=>{aimer(regle);majRegle()};
$('s-l').onclick=()=>{basculer('loop',regle.id);voix.filter(v=>v.p===regle).forEach(v=>{v.s.loop=a_un('loop',regle.id);v.anim=v.anim?.cancel();allumer1(regle)});majRegle();majPad(regle)};
$('s-k').onclick=()=>capturer(capt?null:{id:regle.id,d:'d-son',maj:majRegle});
$('s-o').onclick=()=>{const p=regle;for(const k of ['trim','pv','noms','icos','cols'])delete st[k][p.id];garderLogos();st.loop=st.loop.filter(x=>x!==p.id);p.nom=p.nom0;$('s-nom').value=p.nom;sauver();majRegle();majPad(p)};
$('s-d').onclick=()=>{$('d-son').close();supprimer(regle)};

// Touches
const nomTouche=k=>PC?k.replace('Control','Ctrl').replace(/num(\d)/,'Pavé $1').replaceAll('+',' + '):k==='Escape'?'Échap':k.toUpperCase();
const lireTouche=e=>{if(!PC)return e.key==='Escape'?'Escape':e.key.length===1&&e.key!==' '?e.key.toLowerCase():/^F\d+$/.test(e.key)?e.key:'';const c=e.keyCode,k=c>=65&&c<=90||c>=48&&c<=57?String.fromCharCode(c):c>=96&&c<=105?'num'+(c-96):c>=112&&c<=123?'F'+(c-111):'';return e.ctrlKey&&k?['Control',e.altKey&&'Alt',e.shiftKey&&'Shift',k].filter(Boolean).join('+'):''};
const RESERVE={stop:'tout arrêter',mkey:'mettre la musique en pause',nkey:'passer au morceau suivant',mukey:'couper le micro'};
let capt=null;
// Les raccourcis sont suspendus pendant le choix : on abandonne après 15 secondes
function capturer(c){clearTimeout(capturer.t);const a=capt;capt=c;if(c)capturer.t=setTimeout(()=>capturer(null),15000);else if(a?.d==='d-tou')$('d-tou').close();a?.maj();c?.maj();PC?.touches()}
function demanderTouche(i){const k=st.keys[i];$('to-t').textContent='Touche pour « '+nomFond(i)+' »';$('to-p').textContent=(PC?'Appuyez sur Ctrl + une lettre, un chiffre ou F1 à F12.':'Appuyez sur une lettre, un chiffre ou F1 à F12.')+(k?' Touche actuelle : '+nomTouche(k)+'.':'');$('to-x').hidden=!k;$('to-x').onclick=()=>{delete st.keys[i];sauver();capturer(null);dessinerFond()};ouvrir('d-tou');capturer({id:i,d:'d-tou',maj(){}})}
// Tout ce qui a une touche : sons, scènes, musiques
function affectations(){
 const m=new Map(),pose=(k,v)=>{if(k&&!m.has(k))m.set(k,v)};
 for(const k of Object.keys(RESERVE))pose(st[k],{res:k});
 for(const [i,k] of Object.entries(st.keys)){const p=pads.get(i);if(p){if(!st.hid.includes(i))pose(k,{p})}else if(/^([anhpz]-|m\d)/.test(i)&&nomFond(i))pose(k,{f:i})}
 for(const p of visibles())if(!(p.id in st.keys))pose(p.def,{p});   // les touches de départ passent après celles choisies
 return m
}
// Les sons qui ont une touche restent prêts : ils partent à la seconde où on appuie
function toucheesPretes(){const l=[...affectations().values()].map(a=>a.p).filter(Boolean),s=()=>{const p=l.shift();if(p){chauffer(p);auRepos(s,3000)}};if(PC||clavier())auRepos(s,3000)}
const toucheActive=(p,m=affectations())=>{const k=toucheDe(p.id,p.def);return k&&m.get(k)?.p===p?k:''};
function actionner(k){const a=affectations().get(k);if(!a)return false;if(a.res==='stop')toutArreter();else if(a.res==='mkey')pauseFond();else if(a.res==='nkey')suivante();else if(a.res==='mukey')PC?.micro();else if(a.p)jouer(a.p);else fondId(a.f);return true}
const toutArreter=()=>{arreterSons();if(F.joue)mettreEnPause()};
addEventListener('keydown',e=>{
 if(capt){
  const c=capt;
  if(['Control','Alt','AltGraph','Shift','Tab','Meta'].includes(e.key))return;e.preventDefault();e.stopPropagation();
  if(e.key==='Escape'&&c.res!=='stop')return capturer(null);
  if(e.key==='Delete'||e.key==='Backspace'){if(c.res){if(c.res!=='stop')st[c.res]=''}else st.keys[c.id]='';sauver();capturer(null);return dessiner()}
  const k=lireTouche(e);if(!k)return dire(PC?'Il faut Ctrl + une lettre, un chiffre, F1 à F12 ou le pavé numérique.':'Choisissez une lettre, un chiffre ou F1 à F12.');
  const o=affectations().get(k),ancienne=c.res?st[c.res]:pads.has(c.id)?toucheActive(pads.get(c.id)):st.keys[c.id];
  if(o?.res&&o.res!==c.res)return dire('Cette touche sert à '+RESERVE[o.res]+'.');
  const oi=o?.p?.id||o?.f;if(oi&&oi!==c.id)st.keys[oi]=ancienne||'';
  if(c.res)st[c.res]=k;else st.keys[c.id]=k;sauver();capturer(null);dessiner();dessinerFond();
  if(oi&&oi!==c.id)dire('Touche échangée avec « '+(pads.get(oi)?.nom||nomFond(oi))+' ».');else if(PC&&/^Control\+[CVXZASYF]$/.test(k))dire(nomTouche(k)+' ne marchera plus dans vos autres logiciels tant que la soundboard est ouverte.');return}
 if(PC||e.repeat||e.ctrlKey||e.metaKey||e.altKey||document.querySelector('dialog[open]')||/^(search|text|range)$/.test(e.target.type)||e.target.tagName==='TEXTAREA')return;
 const k=lireTouche(e);if(k&&actionner(k))e.preventDefault()
},true);

// Ajouter des fichiers
const mesurer=f=>new Promise(r=>{const a=document.createElement('video'),u=URL.createObjectURL(f),e=()=>{const d=a.duration;if(d===Infinity&&!a.lost){a.lost=true;a.ondurationchange=()=>{if(Number.isFinite(a.duration))e()};a.currentTime=1e101;return}clearTimeout(t);a.ondurationchange=null;URL.revokeObjectURL(u);r(Number.isFinite(d)?d:0)},t=setTimeout(()=>{a.lost=true;e()},30000);a.preload='metadata';a.onloadedmetadata=a.onerror=e;a.src=u});
// Une vidéo est réduite à sa bande son (WAV) avant d'être enregistrée
function wav(b){const C=Math.min(2,b.numberOfChannels),n=b.length,v=new DataView(new ArrayBuffer(44+n*C*2)),T=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));T(0,'RIFF');v.setUint32(4,36+n*C*2,true);T(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,C,true);v.setUint32(24,b.sampleRate,true);v.setUint32(28,b.sampleRate*C*2,true);v.setUint16(32,C*2,true);v.setUint16(34,16,true);T(36,'data');v.setUint32(40,n*C*2,true);for(let c=0;c<C;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)v.setInt16(44+(i*C+c)*2,Math.max(-1,Math.min(1,d[i]))*32767,true)}return v.buffer}
const nouvelId=l=>l+Date.now()+Math.random().toString(36).slice(2,6);
// Prépare un son ajouté : durée, silences du début et de la fin, force. Les gros fichiers sont lus au fur et à mesure, sans être décodés
async function unSon(f,de,nom){
 const petit=f.size<2e6;let dur=petit?0:await mesurer(f);if(f.size>GROS&&!dur)throw Error('aucun son lisible');
 const p={id:nouvelId('u'),nom0:nom,nom,cat:'Mes sons',grp:de,def:'',qui:'',to:f.size},gros=()=>Object.assign(p,{raw:f,gros:true,dur,a:0,z:dur,g:0});if(dur>LONG||f.size>GROS)return gros();
 const o=await f.arrayBuffer();let b;try{b=await decoder(o)}catch(e){throw Error('aucun son lisible')}
 const t=utile(b);if(!t)throw Error('le son est vide');if(b.duration>LONG&&(dur=await mesurer(f)))return gros();
 return Object.assign(p,{raw:new Blob([/^video/.test(f.type)||/\.(mp4|m4v|webm|mov|mkv)$/i.test(f.name)?wav(b):o]),buf:b,dur:b.duration,a:+t[0].toFixed(3),z:+t[1].toFixed(3),g:await forcer(b)})
}
// La force d'un gros fichier se mesure en l'écoutant un peu, sans bruit : un seul à la fois
let mesures=Promise.resolve();const mesurerGros=p=>mesures=mesures.then(async()=>{if(!pads.has(p.id))return;const g=await forcerFlux(p.raw,-14,p.dur);if(pads.has(p.id)){p.g=st.gn[p.id]=g;sauver()}}).catch(()=>{});
// Dans une de vos catégories, les sons ajoutés y restent ; sinon, ils vont dans « Mes sons »
async function ajouter(files){
 let rate=[],garde=true;const neufs=[],L=!q&&!tri&&listeDe(st.cat),s=L?titre():'';lireLogos();
 for(const f of files){try{
  const p=await unSon(f,f.de||'Mes fichiers',f.name.replace(/\.[^.]+$/,'').slice(0,60)||'Son');if(!p.gros){p.att=Promise.resolve(p);garder(p)}
  pads.set(p.id,p);neufs.push(p);try{await enregistrer(p)}catch(e){garde=false}if(p.gros)mesurerGros(p)}catch(e){rate.push(f.name+' : '+e.message)}}
 const ok=neufs.length;if(ok){await habiller(neufs.map(cibleSon));if(L&&st.listes.includes(L)){classer(neufs.map(p=>p.id),L,s==='Tout'||!L.sg.includes(s)?'':s);st.cat=L.n}else{st.cat='Mes sons';st.grp['Mes sons']='Tout'}q=$('q').value='';relier();sauver();mode('sons')}dessiner();PC?.touches();
 const m=[ok&&(ok>1?ok+' sons ajoutés.':'Son ajouté.'),!garde&&'Il ne pourra pas être gardé après fermeture (mémoire pleine ?).',rate.length&&'Impossible : '+rate.slice(0,4).join(', ')+(rate.length>4?' et '+(rate.length-4)+' autres':'')+'.'].filter(Boolean).join(' ');
 const peu=ok&&ok<=12;if(peu)choisirLogo(neufs.map(cibleSon),true);if(m&&(!peu||!garde||rate.length))dire(m);return ok?'':m   // au-delà de 12 sons, chacun garde le logo trouvé d'après son nom
}
$('file').onchange=e=>{const l=[...e.target.files],z=l.filter(f=>ZIP.test(f.name));e.target.value='';if(z.length)partir(()=>lireZips(z));if(l.length>z.length)ajouter(l.filter(f=>!z.includes(f)))};
addEventListener('dragover',e=>{e.preventDefault();document.body.classList.add('drop')});
addEventListener('dragleave',e=>{if(!e.relatedTarget)document.body.classList.remove('drop')});
addEventListener('drop',async e=>{
 e.preventDefault();document.body.classList.remove('drop');const l=[...e.dataTransfer.files],m=PC&&l.find(f=>/\.maj$/i.test(f.name)),es=[...e.dataTransfer.items].map(i=>i.kind==='file'&&i.webkitGetAsEntry?.()).filter(Boolean);
 if(m)return PC.colis(m);if(l.some(f=>/\.(rar|7z)$/i.test(f.name)))return dire('Ouvrez d\'abord ce fichier compressé, puis glissez ici le dossier qu\'il contient. Seuls les fichiers .zip se lisent directement.');
 if(!es.some(x=>x.isDirectory||ZIP.test(x.name))){if(l.length)(st.mode==='fond'?ajouterMusiques:ajouter)(l);return}
 if(st.mode!=='fond')return partir(()=>lireGlisse(es));
 try{const r=racine(await lireGlisse(es)),f=[];for(const x of r.l)f.push(await x.lire());if(f.length)ajouterMusiques(f);else dire('Il n\'y a aucun son dans ce dossier.')}catch(x){dire('Ce dossier ne se lit pas.')}
});

// Recherche, modes, volumes et réglages
let tq;$('q').oninput=()=>{clearTimeout(tq);tq=setTimeout(async()=>{q=$('q').value.trim();if(q&&!archives)lireArchives().then(ok=>ok&&q&&dessiner());dessiner()},45)};
$('q').onfocus=()=>auRepos(lireArchives);
// Chaque mode garde sa place dans la page
const place={sons:0,fond:0};
function mode(m,garde){
 if(st.mode!==m&&!garde)place[st.mode]=scrollY;const change=st.mode!==m;st.mode=m;document.documentElement.dataset.mode=document.body.dataset.mode=m;
 for(const k of ['sons','fond']){const b=$('t-'+k),on=k===m;pose(b,'aria-selected',on);b.tabIndex=on?0:-1;$('m-'+k).hidden=!on}
 if(m==='fond')finirTri(false);sauver();placer();if(!garde&&change)scrollTo(0,place[m]);if(m==='fond')majFond(),auRepos(avance)
}
$('t-sons').onclick=()=>mode('sons');$('t-fond').onclick=()=>mode('fond');
$('modes').onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){const m=st.mode==='sons'?'fond':'sons';mode(m);$('t-'+m).focus()}};
$('stop').onclick=toutArreter;$('b-has').onclick=hasard;
$('b-vol').onclick=()=>ouvrir('d-vol');$('b-reg').onclick=()=>{majReglages();ouvrir('d-reg')};
for(const [i,k] of [['v-s','svol'],['v-m','mvol'],['v-a','avol'],['v-c','vol'],['e-mv','mvol'],['e-av','avol']])curseur(i,k,()=>volumes());
curseur('v-r','rate',vitesse);
const majFx=()=>rangee($('fx'),EFFETS,st.fx,n=>{st.fx=n;sauver();if(ac)for(const v of voix){v.g.disconnect();v.g.connect(effet(n))}majFx()});majFx();
const REP=[['stop','Arrêter'],['debut','Recommencer'],['plus','Superposer']];
const OPT=[['solo','Un seul son à la fois'],['duck','Baisser la musique pendant un son'],PC&&['dukv','Baisser la musique quand je parle'],['viv','Bruits vivants dans les scènes'],PC&&['haut','Garder la fenêtre au-dessus des autres']].filter(Boolean);
function majReglages(){
 $('r-rep').replaceChildren(...REP.map(([k,t])=>puce(t,st.rep===k,()=>{st.rep=k;sauver();majReglages()})));
 $('r-op').replaceChildren(...OPT.map(([k,t])=>el('button',{class:'op',role:'switch','aria-checked':st[k],txt:t,onclick:()=>{st[k]=!st[k];sauver();majReglages();if(ac)baisser();if(k==='haut')PC.haut(st.haut);majEcran()}})));
 $('r-keys').replaceChildren(...[['stop','Tout arrêter'],['mkey','Musique : pause et reprise'],['nkey','Musique : morceau suivant'],PC&&['mukey','Couper mon micro']].filter(Boolean).map(([k,t])=>el('li',{},el('span',{txt:t}),el('button',{txt:capt?.res===k?(PC?'Appuyez sur Ctrl + une touche…':'Appuyez sur une touche…'):st[k]?nomTouche(st[k]):'Choisir',onclick:()=>capturer(capt?null:{res:k,d:'d-reg',maj:majReglages})}))));
 const n=st.hid.length;$('r-back').hidden=!n;$('r-back').textContent=n>1?'Remettre les '+n+' sons supprimés':'Remettre le son supprimé'
}
$('r-back').onclick=()=>{st.hid=[];sauver();majReglages();dessiner();PC?.touches();dire('Sons remis.')};
$('r-cred').onclick=()=>{const lien=(u,t)=>el('a',{href:u,target:'_blank',rel:'noopener',txt:t});$('cred').replaceChildren(...DATA.credits.map(c=>el('li',{},el('span',{},c[0]+' : '+c[1],el('small',{},c[2]+', ',lien(c[3],c[3].replace(/^https:\/\/(www\.)?|\/$/g,'')))))));$('cred-m').replaceChildren(...DATA.musiques.map(m=>el('li',{},el('span',{},m[1],el('small',{txt:'« '+m[5]+' », '+m[6]})))));ouvrir('d-cred')};

// Code des réglages : passe favoris, listes, scènes, touches et volumes d'un appareil à l'autre
const COPIE=['fav','listes','scenes','keys','pv','trim','noms','icos','cols','loop','hid','svol','mvol','avol','rate','fx','solo','rep','duck','viv'];
const b64=u=>{let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')},de64=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
const passer=async(u,F)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(F)).arrayBuffer());
async function monCode(){const mien=i=>!/^[um]\d/.test(i),o={};for(const k of COPIE){const v=st[k];o[k]=k==='listes'?v.map(l=>({n:l.n,c:l.c,sg:l.sg,ids:l.ids.filter(mien),sub:Object.fromEntries(Object.entries(l.sub).filter(([i])=>mien(i)))})):Array.isArray(v)?v.filter(x=>typeof x!=='string'||mien(x)):v&&typeof v==='object'?Object.fromEntries(Object.entries(v).filter(([i])=>mien(i))):v}o.pc=!!PC;if(JSON.stringify(o).length<30)return'';return'SB2.'+b64(await passer(new TextEncoder().encode(JSON.stringify(o)),new CompressionStream('deflate-raw')))}
async function lireCode(t){const m=/SB2\.([\w-]+)/.exec(t.replace(/\s+/g,''));if(!m)throw 0;const o=JSON.parse(new TextDecoder().decode(await passer(de64(m[1]),new DecompressionStream('deflate-raw'))));
 const txt=v=>typeof v==='string',liste=v=>Array.isArray(v)?v.filter(txt):[];const obj=(v,f)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).filter(([,x])=>f(x))):{};
 st.fav=[...new Set([...liste(o.fav),...st.fav])];st.loop=[...new Set([...liste(o.loop),...st.loop])];st.hid=[...new Set([...liste(o.hid),...st.hid])];
 for(const l of Array.isArray(o.listes)?o.listes:[])if(l&&txt(l.n)){const a=listeDe(l.n);if(a)a.ids=[...new Set([...a.ids,...liste(l.ids)])];else st.listes.push({n:l.n.slice(0,40),ids:liste(l.ids)});const b=listeDe(l.n.slice(0,40));if(!b)continue;if(txt(l.c)&&/^#[0-9a-f]{6}$/i.test(l.c)&&!a)b.c=l.c;b.sg=[...new Set([...(b.sg||[]),...liste(l.sg).map(s=>s.slice(0,60))])];b.sub={...obj(l.sub,s=>txt(s)&&b.sg.includes(s)),...b.sub}}
 for(const s of Array.isArray(o.scenes)?o.scenes:[])if(s&&txt(s.id)&&txt(s.n)&&!st.scenes.some(x=>x.id===s.id))st.scenes.push({id:s.id,n:s.n.slice(0,30),hum:txt(s.hum)?s.hum:'',pis:txt(s.pis)?s.pis:'',amb:obj(s.amb,Number.isFinite),viv:liste(s.viv)});
 Object.assign(st.pv,obj(o.pv,Number.isFinite));Object.assign(st.noms,obj(o.noms,txt));Object.assign(st.icos,obj(o.icos,x=>txt(x)&&/^[\w-]{1,60}$/.test(x)));Object.assign(st.cols,obj(o.cols,x=>txt(x)&&/^#[0-9a-f]{6}$/i.test(x)));Object.assign(st.trim,obj(o.trim,x=>Array.isArray(x)&&x.length===2&&x.every(Number.isFinite)));if(o.pc===!!PC)Object.assign(st.keys,obj(o.keys,txt));
 for(const k of ['svol','mvol','avol','rate'])if(Number.isFinite(o[k]))st[k]=Math.max(0,Math.min(200,o[k]));for(const k of ['solo','duck','viv'])if(typeof o[k]==='boolean')st[k]=o[k];if(REP.some(r=>r[0]===o.rep))st.rep=o.rep;if(EFFETS.includes(o.fx))st.fx=o.fx;
 for(const p of pads.values())p.nom=st.noms[p.id]||p.nom0;relier();ecrire()}
$('c-out').onclick=async()=>{const c=await monCode();try{await navigator.clipboard.writeText(c);dire('Code copié. Envoyez-le-vous par message, puis collez-le sur l\'autre appareil.')}catch(e){$('c-z').hidden=false;$('c-t').value=c;$('c-t').select();dire('Copiez le texte affiché.')}};
$('c-in').onclick=()=>{$('c-z').hidden=false;$('c-t').value='';$('c-t').focus()};
$('c-z').onsubmit=async e=>{e.preventDefault();try{await lireCode($('c-t').value)}catch(x){return dire('Ce code n\'est pas valide. Copiez-le en entier.')}$('c-z').hidden=true;majCurseurs();volumes();majFx();majReglages();await rappeler();dessiner();dessinerFond();PC?.touches();dire('Réglages ajoutés.')};
// Charge les répliques rangées à part si un favori, une liste ou une touche s'en sert, et les logos qui manquent
async function rappeler(){const u=[...st.fav,...st.rec,...st.listes.flatMap(l=>l.ids),...Object.keys(st.keys)];if(u.some(i=>i.startsWith('b-')&&!pads.has(i)))await lireArchives();
 // Un logo choisi qui manque : la page web attend d'abord la suite des logos, mais sans retenir les sons ajoutés
 const l=logosArrives.then(async()=>{if(Object.values(st.icos).some(n=>!ICO[n])&&await lireLogos()){garderLogos();return true}});if(SUITE)l.then(x=>{if(x){dessiner();dessinerFond()}});else await l}
