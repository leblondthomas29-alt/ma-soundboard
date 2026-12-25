// Choisir un logo : la fenêtre s'ouvre toute seule quand on ajoute un son ou une musique
const TEINTES=[   // pads clairs, puis tuiles foncées de la musique de fond
 [['Jaune','#ffd84a'],['Orange','#ffa95c'],['Corail','#ff8d7d'],['Rose','#ff9fc4'],['Violet','#c9a6ff'],['Bleu','#5fc9f3'],['Vert','#8fdca0'],['Crème','#f3ead9']],
 [['Or','#8a6508'],['Orange','#b0431d'],['Rouge','#b02a30'],['Rose','#b0336b'],['Violet','#6a3fa8'],['Bleu','#1b6d85'],['Vert','#4a7330'],['Gris','#57505c']]];
// Couleur donnée à un nouveau son selon la catégorie de son logo (rang dans TEINTES)
const TC={'Roi et château':0,'À table':1,'Combat':2,'Personnages':3,'Têtes et émotions':3,'Gestes et corps':3,'Magie et monstres':4,'Peur':4,'Musique et sons':5,'Jeux et sport':5,'Véhicules':5,'Moderne':5,'Animaux':6,'Nature et météo':6,'Lieux':7,'Objets':7,'Signes':7};
const SONORES='musical-notes sound-waves speaker megaphone sonic-boom music-spell double-quaver headphones boombox old-microphone'.split(' ');
const VARIES=[...SONORES,...'party-popper drama-masks jester-hat cheerful surprised screaming round-star hearts power-lightning bright-explosion crown throne-king castle crossed-swords beer-stein roast-chicken dragon-head wizard-face magic-swirl ghost skull-crossed-bones wolf-howl sitting-dog cat horse-head thumb-up turd light-bulb'.split(' ')];
// Mots qui n'aident pas à choisir un logo
const VIDES=new Set([...PETITS,...'sound sounds effect effects sfx meme memes mp3 mp4 wav ogg vid img aud ptt whatsapp the and of in to at is it its you my me for on with this that what extrait enregistrement audio video officiel official version full nouveau new final copie tiktok tik tok youtube remix hd bass boost boosted original edit loud long toi moi lui nous vous ils elle ne ca cest jai mais fait fais faire avoir etre suis sont petit petite bon bonne sous as aime adore whats app'.split(' ')]);
const mots=t=>norm(t.replace(/([a-z])([A-Z])/g,'$1 $2')).split(/[^a-z0-9]+/).filter(Boolean),utiles=l=>{const u=l.filter(w=>w.length>1&&!VIDES.has(w)&&!/^\d+$/.test(w));return u.length?u:l};
// « Dés » et « maïs » ne sont pas « des » et « mais » ; « M e o w » est un seul mot
const clair=t=>t.replace(/(^|[^a-zà-ÿ])dés?(?![a-zà-ÿ])/gi,'$1dice').replace(/maïs/gi,'epi').replace(/(^|[^\p{L}\d])((?:\p{L} ){2,}\p{L})(?![\p{L}\d])/gu,(_,a,b)=>a+b.replaceAll(' ',''));
// Points de chaque mot d'un logo : nom entier 8, autre mot 6, partie du nom ou d'une expression 5, nom anglais 4 ou 5,5
async function preparer(L){
 let h=performance.now();for(const x of L.values()){if(performance.now()-h>6){await souffler();h=performance.now()}
  const w=x.w=new Map(),met=(t,seul,part)=>{const l=utiles(mots(t));for(const m of l)w.set(m,Math.max(w.get(m)||0,l.length>1?part+1/l.length:seul))};
  met(x.nom,8,5);for(const g of x.mots.split(','))met(g,6,4.4);const d=mots(x.id);for(const m of d)if(!w.has(m))w.set(m,d.length>1?4:5.5);
  x.p=new Map();for(const m of w.keys()){const p=phon(m);if(p.length>2)x.p.set(p,[...x.p.get(p)||[],m])}x.c=mots(x.cat).filter(m=>m.length>2)
 }
}
// Logos qui correspondent à un texte, du plus sûr au moins sûr : [logo, points]. tape : on est en train d'écrire le dernier mot
function noter(t,tape){
 t=clair(t);const cri=/(\p{L})\1{2,}/iu.test(t),l=[...new Set(utiles(mots(t.replace(/(\p{L})\1{2,}/giu,'$1'))))],n=new Map(),plus=(x,s)=>n.set(x,(n.get(x)||0)+s);
 for(const m of l){
  const p=phon(m),sg=m.length>3&&/[sx]$/.test(m)?m.slice(0,-1):m;let vu=false;
  for(const x of LOGOS.values()){
   const s=x.w.get(m)||x.w.get(sg)||(p.length>2&&x.p.has(p)?p.length>4||x.p.get(p).some(w=>ecart(w,m)<2)?4:3:m.length>(tape?1:2)&&[...x.w.keys()].some(w=>w.startsWith(m)||w.length>3&&m.startsWith(w))?m.length>3?4:3:m.length>2&&x.c.some(w=>w.startsWith(m)||phon(w)===p)?1:0);
   if(s){plus(x,s);if(s>1)vu=true}}
  if(!vu&&p.length>3)for(const x of LOGOS.values())if([...x.p.keys()].some(w=>w[0]===p[0]&&proche(p,w)))plus(x,2)
 }
 if(cri&&![...n.values()].some(s=>s>=4))plus(LOGOS.get('screaming'),4);   // « AAAAAH »
 return[...n].sort((a,b)=>b[1]-a[1])
}
// Un nom comme « audio 2024 » ne dit rien : aucun logo ne correspond
const noterNom=nom=>mots(clair(nom)).some(w=>!VIDES.has(w)&&!/^\d+$/.test(w))?noter(nom):[];
// Logo donné d'office : celui qui va avec le nom, sinon un logo de son, toujours le même pour un même son
function logoAuto(i,nom){const [r]=noterNom(nom);if(r?.[1]>=4)return r[0].id;let h=0;for(const c of i)h=(h*31+c.charCodeAt(0))>>>0;return SONORES[h%SONORES.length]}
const teinte=(i,fond)=>TEINTES[+!!fond][TC[LOGOS.get(i)?.cat]??3][1];
// Donne un logo à ce qui n'en a pas. On n'attend pas plus de 4 secondes si la connexion est lente
async function habiller(l,couleur=true){
 await Promise.race([lireLogos(),new Promise(r=>setTimeout(r,4000))]);if(!LOGOS)return;
 for(const c of l)if(!st.icos[c.id]){const i=st.icos[c.id]=logoAuto(c.id,c.nom());if(couleur&&!st.cols[c.id])st.cols[c.id]=teinte(i,c.fond)}
 garderLogos();sauver()
}
const proposes=(nom,cur)=>[...new Set([cur,...noterNom(nom).filter(x=>x[1]>=3).slice(0,30).map(x=>x[0].id),...VARIES])].slice(0,48).map(i=>LOGOS.get(i)).filter(Boolean);

// Ce qu'on habille : un son, une scène ou une musique
const cibleSon=p=>({id:p.id,quoi:'son',nom:()=>p.nom,ico:()=>logoDe(p),col:()=>coul(p),base:!!p.src,def:p.ico,fam:famille(p),jouer:()=>jouer(p),nommer:v=>nommer(p,v),
 maj(){if(p.cel)majPad(p);else dessiner();if($('d-son').open)majRegle();PC?.liste()}});
let vise=null,pile=[],lcat='Proposés',lq='',rang=1;
// neuf : on vient de l'ajouter. S'il y en a plusieurs, on passe de l'un à l'autre
function choisirLogo(l,neuf){
 if($('d-logo').open){if(neuf&&vise.neuf){pile.push(...l);return majVue()}vise.maj()}
 pile=l.slice(1);rang=1;viser(l[0],neuf);ouvrir('d-logo');$('l-cats').scrollLeft=$('l-res').scrollTop=0;if(clavier())$('l-q').focus()
}
function viser(c,neuf){
 vise=c;c.neuf=neuf;lcat='Proposés';lq=$('l-q').value='';$('l-nom').value=c.nom();
 $('l-col').replaceChildren(...TEINTES[+!!c.fond].map(([t,k])=>el('button',{style:'--c:'+k,'aria-label':t,title:t,'data-k':k,onclick:()=>{if(k===c.fam)delete st.cols[c.id];else st.cols[c.id]=k;c.choisie=true;sauver();majVue()}})));
 majVue();majLogos();$('l-cats').scrollLeft=0;if(!LOGOS)attendre()
}
function attendre(){const l=lireLogos();majLogos();l.then(async()=>{if(vise.neuf&&vise.quoi!=='scène')await habiller([vise,...pile]);majVue();majLogos()})}
function majVue(){
 const c=vise,b=$('l-vue'),i=c.ico(),n=rang+pile.length;
 $('l-t').textContent=!c.neuf?'Choisir un logo':n>1?(c.quoi==='son'?'Logo du son ':'Logo de la musique ')+rang+' sur '+n:'Un logo pour votre '+c.quoi;
 $('l-ok').textContent=!pile.length?'C\'est bon':c.quoi==='son'?'Son suivant':'Musique suivante';$('l-fin').hidden=!pile.length;
 b.className=c.fond?'tuile':'pad';b.style.setProperty('--c',c.col());b.replaceChildren(svg(i),el(c.fond?'span':'b',{txt:c.nom()}));b.setAttribute('aria-label','Écouter « '+c.nom()+' »');
 $('l-n').textContent=LOGOS?.get(i)?.nom||'';$('l-o').hidden=!c.base||!(c.id in st.icos||c.id in st.cols);
 for(const k of $('l-col').children)k.setAttribute('aria-pressed',k.dataset.k===c.col());
 for(const k of $('l-res').querySelectorAll('.lo'))k.setAttribute('aria-pressed',k.dataset.l===i)
}
function majLogos(){
 const R=$('l-res'),i=vise.ico();
 if(!LOGOS)return R.replaceChildren(el('p',{class:'vide',txt:lecture?'Chargement des logos…':'Les logos ne se chargent pas. Vérifiez votre connexion Internet.'}),!lecture&&el('button',{txt:'Réessayer',onclick:attendre})||'');
 const cats=['Proposés',...new Set([...LOGOS.values()].map(l=>l.cat))];
 rangee($('l-cats'),cats,lq?'':lcat,(n,b)=>{montrer(b);lcat=n;lq=$('l-q').value='';majLogos()});
 let l=lq?noter(lq,true):null;if(l)l=l.filter(x=>x[1]>=Math.min(3,l[0][1])).slice(0,150).map(x=>x[0]);
 l||=lcat==='Proposés'?proposes(vise.nom(),i):[...LOGOS.values()].filter(x=>x.cat===lcat);
 // Les logos visibles d'abord, le reste aux images d'après
 const faire=x=>el('button',{class:'lo','data-l':x.id,'aria-label':x.nom,title:x.nom,'aria-pressed':x.id===vise.ico(),tabindex:-1},svg(x.id));let n=48;
 cancelAnimationFrame(majLogos.r);R.replaceChildren(...l.slice(0,n).map(faire));const suite=()=>{R.append(...l.slice(n,n+=40).map(faire));if(n<l.length)majLogos.r=requestAnimationFrame(suite)};if(n<l.length)majLogos.r=requestAnimationFrame(suite);
 if(!l.length)R.append(el('p',{class:'vide',txt:'Aucun logo pour « '+lq+' ». Essayez un mot simple, comme « chien » ou « épée ».'}));
 (R.querySelector('[aria-pressed=true]')||R.querySelector('.lo'))?.setAttribute('tabindex',0);R.scrollTop=0
}
$('l-res').addEventListener('click',e=>{const b=e.target.closest('.lo');if(b)choisi(b.dataset.l)});
function choisi(i){const c=vise;if(i===c.def)delete st.icos[c.id];else st.icos[c.id]=i;if(c.neuf&&!c.choisie)st.cols[c.id]=teinte(i,c.fond);garderLogos();sauver();majVue()}
let tl;$('l-q').oninput=()=>{clearTimeout(tl);tl=setTimeout(()=>{lq=$('l-q').value.trim();if(LOGOS)majLogos()},45)};
$('l-q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('l-q').blur()}};
$('l-res').onkeydown=e=>{const l=[...$('l-res').querySelectorAll('.lo')],i=l.indexOf(document.activeElement),n=l.findIndex(b=>b.offsetTop!==l[0].offsetTop),c=n<1?l.length:n,v=l[i+({ArrowRight:1,ArrowLeft:-1,ArrowDown:c,ArrowUp:-c}[e.key]||NaN)];if(v){e.preventDefault();v.focus()}};
$('l-nom').onchange=()=>{vise.nommer($('l-nom').value);$('l-nom').value=vise.nom();majVue();if(!lq&&lcat==='Proposés')majLogos()};
$('l-nom').onkeydown=e=>{if(e.key==='Enter')$('l-nom').blur()};
$('l-vue').onclick=()=>vise.jouer();
$('l-ok').onclick=()=>{if(!pile.length)return $('d-logo').close();vise.maj();rang++;viser(pile.shift(),true)};
$('l-fin').onclick=()=>$('d-logo').close();
$('l-o').onclick=()=>{delete st.icos[vise.id];delete st.cols[vise.id];garderLogos();sauver();majVue();majLogos()};
$('d-logo').addEventListener('close',()=>{pile=[];vise?.maj()});
// Au démarrage : un logo pour les sons et musiques ajoutés avec une version sans logos
async function habillerAnciens(){const l=[...[...pads.values()].filter(p=>p.cat==='Mes sons').map(cibleSon),...mus.map(cibleMusique)].filter(c=>!st.icos[c.id]);if(!l.length)return;await habiller(l,false);dessiner();dessinerFond();PC?.liste()}
