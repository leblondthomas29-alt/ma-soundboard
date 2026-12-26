// Vos catégories : créées à la main, ou d'un coup en important un dossier déjà rangé.
// st.listes : {n nom, ids sons, c couleur, sg sous-catégories, sub {son : sa sous-catégorie}}. Un son peut être dans plusieurs catégories
const change=()=>{relier();sauver();dessiner();PC?.liste()};
const suivante7=()=>TEINTES[0][st.listes.length%7][1];
const creerCat=(n,c=suivante7())=>{const l={n,ids:[],c,sg:[],sub:{}};st.listes.push(l);return l};
function classer(ids,l,s=''){const a=new Set(l.ids);for(const i of ids){if(!a.has(i)){a.add(i);l.ids.push(i)}if(s)l.sub[i]=s;else delete l.sub[i]}}
function sortirDe(l,ids){const s=new Set(ids);l.ids=l.ids.filter(i=>!s.has(i));for(const i of ids)delete l.sub[i]}
const voirCat=(l,s='Tout')=>{st.cat=l.n;st.grp[l.n]=s||'Tout';q=$('q').value='';change();montrer([...$('cats').children].find(b=>b.textContent===l.n));montrer([...$('grps').children].find(b=>b.textContent===st.grp[l.n]))};
// Un nom déjà pris par une autre catégorie (ou par une autre sous-catégorie du même endroit)
const pris=(n,l,s,sous)=>sous?norm(n)==='tout'||l.sg.some(x=>x!==s&&norm(x)===norm(n)):CATS().some(c=>c!==l?.n&&norm(c)===norm(n));

// Fenêtre « Nouvelle catégorie », « Nouvelle sous-catégorie » et « Modifier ». l : la catégorie ; s : la sous-catégorie ; suite(nom) : quoi faire ensuite
let ed=null;
const seuls=l=>l.ids.map(i=>pads.get(i)).filter(p=>p&&!p.src&&!st.listes.some(x=>x!==l&&x.ids.includes(p.id)));   // sons ajoutés qui ne sont rangés nulle part ailleurs
function editer(l,{s='',sous=!!s,suite}={}){
 ed={l,s,sous,suite,c:l?.c||suivante7()};const neuf=sous?!s:!l,n=!neuf&&!sous?seuls(l).length:0;
 $('ca-t').textContent=(neuf?'Nouvelle ':'Modifier la ')+(sous?'sous-catégorie':'catégorie');$('ca-n').value=neuf?'':s||l.n;$('ca-ok').textContent=neuf?'Créer':'C\'est bon';
 $('ca-d').hidden=neuf;$('ca-d').textContent=sous?'Supprimer la sous-catégorie':n?'Supprimer, mais garder les sons':'Supprimer la catégorie';$('ca-dd').hidden=!n;$('ca-dd').textContent=n>1?'Supprimer aussi ses '+n+' sons ajoutés':'Supprimer aussi son son ajouté';
 $('ca-i').hidden=!neuf||sous||!!suite;$('ca-cc').hidden=sous;
 $('ca-c').replaceChildren(...TEINTES[0].map(([t,k])=>el('button',{type:'button',style:'--c:'+k,'aria-label':t,title:t,'data-k':k,'aria-pressed':k===ed.c,onclick:()=>{ed.c=k;for(const b of $('ca-c').children)pose(b,'aria-pressed',b.dataset.k===k)}})));
 ouvrir('d-cat');$('ca-n').focus()
}
$('ca-f').onsubmit=e=>{
 e.preventDefault();const n=$('ca-n').value.replace(/\s+/g,' ').trim(),{l,s,sous,suite,c}=ed;if(!n)return $('ca-n').focus();if(pris(n,l,s,sous))return dire('Ce nom existe déjà. Choisissez-en un autre.');
 $('d-cat').close();
 if(sous){if(s){l.sg=l.sg.map(x=>x===s?n:x);for(const i in l.sub)if(l.sub[i]===s)l.sub[i]=n}else l.sg.push(n);if(suite){suite(n);return change()}return voirCat(l,n)}
 if(!l){const x=creerCat(n,c);if(suite){suite(x);return change()}voirCat(x);return dire('Catégorie « '+n+' » créée.')}
 const g=titre(),ici=st.cat===l.n;delete st.grp[l.n];l.n=n;l.c=c;if(ici)voirCat(l,g);else change()
};
$('ca-d').onclick=()=>{$('d-cat').close();ed.sous?supprimerSous(ed.l,ed.s):supprimerCat(ed.l)};
$('ca-dd').onclick=()=>{$('d-cat').close();supprimerCat(ed.l,true)};
function supprimerSous(l,s){
 const i=l.sg.indexOf(s),a={...l.sub};l.sg=l.sg.filter(x=>x!==s);for(const k in l.sub)if(l.sub[k]===s)delete l.sub[k];voirCat(l);
 dire('« '+s+' » supprimée. Ses sons restent dans « '+l.n+' ».',()=>{l.sg.splice(i,0,s);l.sub=a;voirCat(l,s)})
}
// Efface des sons ajoutés, en une seule fois ; renvoie de quoi les remettre
function effacer(sons){
 for(const p of sons){voix.filter(v=>v.p===p).forEach(finir);pads.delete(p.id)}
 if(sons.length)tx('readwrite',s=>{let r;for(const p of sons)r=s.delete(p.id);return r}).catch(()=>{});
 return()=>{for(const p of sons)pads.set(p.id,p);if(sons.length)tx('readwrite',s=>{let r;for(const p of sons)r=s.put(fiche(p));return r}).catch(()=>dire('Ces sons n\'ont pas pu être remis en entier.'))}
}
function supprimerCat(l,avec){
 const i=st.listes.indexOf(l),sons=avec?seuls(l):[],remettre=effacer(sons);st.listes.splice(i,1);if(st.cat===l.n)st.cat='Tout';change();PC?.touches();
 dire('« '+l.n+' » supprimée'+(sons.length?' avec '+sons.length+(sons.length>1?' sons.':' son.'):'.'+(l.ids.length?' Ses sons sont toujours là.':'')),()=>{remettre();st.listes.splice(i,0,l);voirCat(l);PC?.touches()})
}

// En haut d'une de vos catégories
const barreCat=l=>{const s=titre();return el('div',{class:'btns bc'},
 el('button',{class:l.ids.length?null:'or',txt:'Choisir des sons',onclick:()=>commencerTri(l,s==='Tout'?'':s)}),
 el('button',{class:'clic',txt:'Ajouter',title:'Ajouter des sons dans cette catégorie',onclick:()=>PC?PC.chercher(''):$('file').click()}),
 el('button',{txt:'Modifier',onclick:()=>editer(l,{s:s==='Tout'?'':s})}))};

// « Choisir des sons » : chaque pad touché entre dans la catégorie, ou en sort. tri : {l, s, ids}
let tri=null;
function commencerTri(l,s){tri={l,s,ids:null};document.body.classList.add('choisit');$('tri').hidden=false;st.cat='Tout';q=$('q').value='';majTri();dessiner()}
const dansTri=p=>(tri.ids||=new Set(tri.l.ids.filter(i=>!tri.s||tri.l.sub[i]===tri.s))).has(p.id);
function majTri(){tri.ids=null;const n=tri.l.ids.filter(i=>pads.has(i)&&(!tri.s||tri.l.sub[i]===tri.s)).length;$('tri-t').textContent='Touchez les sons à mettre dans « '+(tri.s||tri.l.n)+' ».';$('tri-n').textContent=n+(n>1?' sons':' son')}
function trier(p){dansTri(p)?sortirDe(tri.l,[p.id]):classer([p.id],tri.l,tri.s);majTri();relier();sauver();majPad(p);compter()}
function finirTri(voir=true){if(!tri)return;const {l,s}=tri;tri=null;document.body.classList.remove('choisit');$('tri').hidden=true;if(voir&&st.listes.includes(l))voirCat(l,s);else change()}
$('tri-ok').onclick=()=>finirTri();
// Appuyer sur un pad : le jouer, ou le choisir
const presser=p=>tri?trier(p):jouer(p);

// « Ranger dans une catégorie », pour un son
let rg=null;
function rangerSon(p){rg=p;$('ra-n').value='';majRang();ouvrir('d-rang')}
function majRang(){
 const p=rg,i=p.id,maj=()=>{change();majRang();if($('d-son').open)majRegle()};$('ra-t').textContent='Ranger « '+(p.nom.length>40?p.nom.slice(0,38)+'…':p.nom)+' »';
 $('ra-v').textContent=st.listes.length?'Touchez une ou plusieurs catégories.':'Vous n\'avez pas encore de catégorie. Donnez un nom à la première.';
 $('ra-l').replaceChildren(...st.listes.map(l=>{const on=l.ids.includes(i),c='--c:'+l.c;
  return el('div',{class:'rg'},puce(l.n,on,()=>{on?sortirDe(l,[i]):classer([i],l);maj()},l.c),on&&el('div',{class:'puces fines'},...l.sg.map(s=>puce(s,l.sub[i]===s,()=>{classer([i],l,l.sub[i]===s?'':s);maj()},l.c)),el('button',{class:'plus',style:c,txt:'+ Sous-catégorie',onclick:()=>editer(l,{sous:true,suite:n=>{classer([i],l,n);setTimeout(maj)}})})))}))
}
$('ra-f').onsubmit=e=>{e.preventDefault();const n=$('ra-n').value.replace(/\s+/g,' ').trim();if(!n)return $('ra-n').focus();if(pris(n))return dire('Ce nom existe déjà.');classer([rg.id],creerCat(n));$('ra-n').value='';change();majRang();if($('d-son').open)majRegle()};
$('s-ra').onclick=()=>rangerSon(regle);

// ----- Importer un dossier -----
const LISIBLE=/\.(mp3|wav|ogg|oga|opus|flac|m4a|aac|weba|webm|mp4|m4v|mov|mkv|wma|aiff?|amr|3gp)$/i,ZIP=/\.zip$/i,CACHE=/^(\.|__MACOSX$)/;
const parNom=new Intl.Collator('fr',{numeric:true}).compare;
const propre=(t,n)=>{t=t.trim();if(!/\s/.test(t))t=t.replace(/_+/g,' ');return t.replace(/\s+/g,' ').trim().slice(0,n).trim()};
// Un élément : {ch : ses dossiers, nom, taille, lire() → fichier}
const deFichier=(f,ch)=>({ch,nom:f.name,taille:f.size,lire:async()=>f});
// Dossier glissé dans la fenêtre : le navigateur donne ses fichiers par paquets de 100
const illisible=(e,ch,m)=>({ch,nom:e.name,taille:0,illisible:true,lire:async()=>{throw Error(m)}});   // signalé à la fin de l'import, sans bloquer le reste
async function parcourir(e,ch=[]){
 if(CACHE.test(e.name))return[];if(e.isFile)return[await new Promise((ok,no)=>e.file(ok,no)).then(f=>deFichier(f,ch),()=>illisible(e,ch,'le fichier ne s\'ouvre pas'))];
 const r=e.createReader(),l=[],o=[];for(;;){const x=await new Promise((ok,no)=>r.readEntries(ok,no));if(!x.length)break;for(const y of x)l.push(y)}
 for(const x of l)for(const y of await parcourir(x,[...ch,e.name]).catch(()=>[illisible(x,[...ch,e.name],'ce dossier ne se lit pas')]))o.push(y);return o
}
// Fichier .zip : la table est à la fin du fichier. Chaque son n'est lu qu'au moment de l'importer
const CP850='ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø×ƒáíóúñÑªº¿®¬½¼¡«»░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ðÐÊËÈıÍÎÏ┘┌█▄¦Ì▀ÓßÔÒõÕµþÞÚÛÙýÝ¯´\u00ad±‗¾¶§÷¸°¨·¹³²■\u00a0';
function nomZip(o,utf){if(!utf)try{return new TextDecoder('utf-8',{fatal:true}).decode(o)}catch(e){return Array.from(o,c=>c<128?String.fromCharCode(c):CP850[c-128]).join('')}return new TextDecoder().decode(o)}
async function lireZip(f){
 const vue=async(a,n)=>new DataView(await f.slice(a,a+n).arrayBuffer()),abime=()=>Error('Le fichier « '+f.name+' » est abîmé ou incomplet.'),g=(v,i)=>Number(v.getBigUint64(i,true));
 const F=Math.min(f.size,65557),v=await vue(f.size-F,F);let i=F-22;while(i>=0&&v.getUint32(i,true)!==0x06054b50)i--;if(i<0)throw abime();
 let n=v.getUint16(i+10,true),t=v.getUint32(i+12,true),o=v.getUint32(i+16,true);
 if((n===65535||t===0xffffffff||o===0xffffffff)&&i>=20&&v.getUint32(i-20,true)===0x07064b50){const e=await vue(g(v,i-12),56);n=g(e,32);t=g(e,40);o=g(e,48)}
 if(o+t>f.size)throw abime();const c=await vue(o,t),l=[];
 for(let k=0,p=0;k<n;k++){
  if(p+46>t||c.getUint32(p,true)!==0x02014b50)throw abime();
  const d=c.getUint16(p+8,true),m=c.getUint16(p+10,true),ln=c.getUint16(p+28,true),lx=c.getUint16(p+30,true),x=[24,20,42].map(y=>c.getUint32(p+y,true));   // taille, taille dans le zip, place
  for(let y=p+46+ln,z=y+lx;y+4<=z;y+=4+c.getUint16(y+2,true))if(c.getUint16(y,true)===1){let w=y+4;for(let j=0;j<3;j++)if(x[j]===0xffffffff){x[j]=g(c,w);w+=8}}
  const tout=nomZip(new Uint8Array(c.buffer,p+46,ln),d&0x800).replaceAll('\\','/'),ch=tout.split('/').filter(y=>y&&y!=='.'&&y!=='..'),nom=ch.pop();p+=46+ln+lx+c.getUint16(p+32,true);
  if(!nom||tout.endsWith('/')||[...ch,nom].some(y=>CACHE.test(y)))continue;
  l.push({ch,nom,taille:x[0],lire:async()=>{
   if(d&1)throw Error('protégé par un mot de passe');if(m&&m!==8)throw Error('zip d\'un type inconnu');const h=await vue(x[2],30),a=x[2]+30+h.getUint16(26,true)+h.getUint16(28,true),b=f.slice(a,a+x[1]);
   return new File([m?await new Response(b.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob():b],nom)}})
 }
 return l
}
const lireZips=async l=>{if(l.length===1)return{l:await lireZip(l[0]),T:l[0].name.replace(ZIP,'')};const o=[];for(const z of l)for(const x of await lireZip(z))o.push({...x,ch:[z.name.replace(ZIP,''),...x.ch]});return{l:o,T:''}};
// Ce qu'on a glissé dans la fenêtre : dossiers, fichiers zip, ou sons seuls
async function lireGlisse(es){
 const o=[];for(const e of es){if(e.isFile&&ZIP.test(e.name)){const f=await new Promise((ok,no)=>e.file(ok,no)),z=await lireZips([f]);for(const x of z.l)o.push(es.length>1?{...x,ch:[z.T,...x.ch]}:x);if(es.length===1)return{l:o,T:z.T}}else for(const x of await parcourir(e))o.push(x)}return{l:o,T:''}
}
// Enlève le grand dossier qui contient tout (et son double : « Sons/Sons/… », fréquent dans un zip)
function racine({l,T}){
 l=l.filter(x=>(LISIBLE.test(x.nom)||x.illisible&&!/\.\w{1,5}$/.test(x.nom))&&![...x.ch,x.nom].some(t=>CACHE.test(t))).sort((a,b)=>parNom([...a.ch,a.nom].join('/'),[...b.ch,b.nom].join('/')));
 for(let k=0;l.length&&l[0].ch.length;k++){const t=l[0].ch[0];if(!l.every(x=>x.ch[0]===t)||k&&norm(t)!==norm(T))break;T=t;l=l.map(x=>({...x,ch:x.ch.slice(1)}))}
 return{l,T:propre(T,40)}
}
// Qui va où. Le grand dossier contient des catégories ; un dossier à l'intérieur d'une catégorie est une sous-catégorie
function planifier({l,T},une){
 const G=new Map();T||='Mes sons importés';
 for(const x of l){
  const d=x.ch.map(t=>propre(t,40)).filter(Boolean),n=une||!d.length?T:d[0],s=(une?d:d.slice(1)).join(' / ').slice(0,60);let g=G.get(norm(n));
  if(!g){let m=n;for(let k=2;CATS().some(c=>!listeDe(c)&&norm(c)===norm(m))||[...G.values()].some(y=>norm(y.n)===norm(m));k++)m=n+' '+k;   // le nom d'une catégorie de départ : « Kaamelott 2 »
   G.set(norm(n),g={n:m,l:st.listes.find(y=>norm(y.n)===norm(m)),sg:[],sons:[]})}
  let k=s;if(s){k=(g.l?.sg||[]).concat(g.sg).find(y=>norm(y)===norm(s));if(!k){k=norm(s)==='tout'?s+' 2':s;g.sg.push(k)}}
  g.sons.push({x,s:k})
 }
 return[...G.values()]
}
const octetsDe=n=>n<1e6?Math.max(1,Math.round(n/1e3))+' Ko':n<1e9?Math.round(n/1e6)+' Mo':(n/1e9).toFixed(1).replace('.',',')+' Go',nb=(n,un,plusieurs=un+'s')=>n+' '+(n>1?plusieurs:un);
let imp=null;   // import en cours : {src, une, plan, va, stop, n, tot…}
async function ouvrirImport(lire){
 if(imp?.va){ouvrir('d-imp');return dire('Un import est déjà en cours.')}
 const moi=imp={une:false};$('im-e').textContent='Lecture du dossier…';for(const i of ['im-b','im-u','im-ok','im-x','im-z','im-v','im-p'])$(i).hidden=true;$('im-l').replaceChildren();ouvrir('d-imp');lireLogos();
 try{imp.src=racine(await lire())}catch(e){if(imp===moi)$('im-e').textContent=/^Le fichier/.test(e?.message)?e.message:'Ce dossier ne se lit pas. Essayez de le copier sur le Bureau, puis recommencez.';return}
 if(imp!==moi||!$('d-imp').open)return;if(!imp.src.l.length){$('im-e').textContent='Il n\'y a aucun son ici. Choisissez un dossier avec des fichiers MP3, WAV, OGG, M4A, ou des vidéos.';return}
 montrerPlan()
}
async function montrerPlan(){
 const {src,une}=imp,P=imp.plan=planifier(src,une),sg=P.reduce((s,g)=>s+g.sg.length,0),poids=src.l.reduce((s,x)=>s+x.taille,0),D=src.T&&src.l.some(x=>x.ch.length);
 $('im-e').textContent=nb(src.l.length,'son')+' ('+octetsDe(poids)+') dans '+nb(P.length,'catégorie')+(sg?' et '+nb(sg,'sous-catégorie'):'')+'.';
 $('im-u').hidden=!D;$('im-u').textContent='Tout mettre dans une seule catégorie « '+src.T+' »';pose($('im-u'),'aria-checked',une);$('im-ok').hidden=false;
 $('im-l').replaceChildren(...P.map(g=>{const t=[...new Set(g.sons.map(y=>y.s).filter(Boolean))];return el('li',{},el('span',{},el('b',{txt:g.n}),el('small',{txt:nb(g.sons.length,'son')+(g.l?', à ajouter à votre catégorie':'')+(t.length?'. '+nb(t.length,'sous-catégorie')+' : '+t.slice(0,12).join(', ')+(t.length>12?'…':'.'):'')})))}));
 try{const e=await navigator.storage.estimate();if(imp?.src===src&&poids>e.quota-e.usage){$('im-p').hidden=false;$('im-p').textContent='Attention : il n\'y a peut-être pas assez de place sur cet appareil.'}}catch(e){}
}
$('im-u').onclick=()=>{imp.une=!imp.une;montrerPlan()};
$('im-ok').onclick=()=>importer();$('im-x').onclick=()=>{if(imp)imp.stop=true;$('im-x').disabled=true};
$('d-imp').addEventListener('close',()=>{if(!$('d-imp').open&&imp&&!imp.va&&!imp.fini)imp=null});
async function importer(){
 const I=imp,P=I?.plan;if(!P||I.va||I.fini)return;Object.assign(I,{va:true,n:0,tot:I.src.l.length,neufs:[],crees:[],deja:0,rate:[],avant:new Map(st.listes.map(l=>[l,l.sg.slice()]))});
 for(const i of ['im-u','im-ok','im-p'])$(i).hidden=true;$('im-l').replaceChildren();$('im-b').hidden=$('im-x').hidden=false;$('im-x').disabled=false;
 let vuT=0;const avance=()=>{const t=performance.now();if(t-vuT<80&&I.n<I.tot)return;vuT=t;$('im-e').textContent='Import : '+I.n+' sur '+I.tot+'. Vous pouvez continuer à jouer des sons.';$('im-b').firstChild.style.transform='scaleX('+I.n/I.tot+')'};avance();
 await Promise.race([lireLogos(),new Promise(r=>setTimeout(r,4000))]);
 const file=[];for(const g of P){
  if(!g.l||!st.listes.includes(g.l)){g.l=creerCat(g.n);I.crees.push(g.l)}for(const s of g.sg)if(!g.l.sg.includes(s))g.l.sg.push(s);
  const la=new Set(g.l.ids.map(i=>pads.get(i)).filter(p=>p&&!p.src).map(p=>(g.l.sub[p.id]||'')+'\n'+p.nom0+'\n'+p.to));   // déjà importé : même endroit, même nom, même poids
  for(const y of g.sons)file.push({...y,l:g.l,la,k:file.length})
 }
 const rang=new Map(),un=async({x,s,l,la,k:r})=>{
  const nom=propre(x.nom.replace(/\.[^.]+$/,''),60)||'Son',k=(s||'')+'\n'+nom+'\n'+x.taille;if(la.has(k)){I.deja++;return}
  try{const p=await unSon(await x.lire(),'Dossiers importés',nom);p.buf=p.att=null;await enregistrer(p);la.add(k);pads.set(p.id,p);classer([p.id],l,s);if(LOGOS)st.icos[p.id]=logoAuto(p.id,nom);I.neufs.push(p);rang.set(p.id,r);if(p.gros)mesurerGros(p);sauver()}
  catch(e){const plein=e?.name==='QuotaExceededError';if(plein){I.plein=true;I.stop=true}I.rate.push([...x.ch,x.nom].join(' / ')+' : '+(plein?'plus de place':e?.name==='NotFoundError'||e?.name==='NotReadableError'?'le fichier ne s\'ouvre pas':e?.message||'erreur'))}
 };
 const ouvrier=async()=>{while(file.length&&!I.stop){await un(file.shift());I.n++;avance()}};
 await Promise.all(Array.from({length:PC?3:2},ouvrier));
 for(const l of I.crees)if(!l.ids.length)st.listes.splice(st.listes.indexOf(l),1);for(const l of st.listes){const a=new Set([...(I.avant.get(l)||[]),...Object.values(l.sub)]);if(I.avant.has(l)||I.crees.includes(l))l.sg=l.sg.filter(s=>a.has(s))}   // pas de catégorie vide si l'import est arrêté en route
 for(const l of st.listes)if(l.ids.some(i=>rang.has(i)))l.ids=[...l.ids.filter(i=>!rang.has(i)),...l.ids.filter(i=>rang.has(i)).sort((a,b)=>rang.get(a)-rang.get(b))];I.neufs.sort((a,b)=>rang.get(a.id)-rang.get(b.id));   // trois sons à la fois : on remet l'ordre du dossier
 garderLogos();I.va=false;I.fini=true;const ou1=I.neufs.length&&st.listes.find(l=>l.ids.includes(I.neufs[0].id));
 I.voir=()=>{$('d-imp').close();mode('sons');if(ou1&&st.listes.includes(ou1))voirCat(ou1)};
 I.annuler=()=>{$('d-imp').close();const ids=I.neufs.map(p=>p.id);effacer(I.neufs);for(const l of st.listes.slice()){sortirDe(l,ids);if(I.avant.has(l))l.sg=I.avant.get(l);else if(I.crees.includes(l)&&!l.ids.length)st.listes.splice(st.listes.indexOf(l),1)}if(!CATS().includes(st.cat))st.cat='Tout';change();PC?.touches();dire('Import annulé : tout est comme avant.')};
 change();PC?.touches();const c=new Set(P.filter(g=>st.listes.includes(g.l)).map(g=>g.l)).size;
 const m=(I.neufs.length?nb(I.neufs.length,'son importé','sons importés')+' dans '+nb(c,'catégorie')+'.':'Aucun nouveau son.')+(I.deja?' '+(I.deja>1?I.deja+' étaient':'1 était')+' déjà là.':'')+(I.plein?' Il n\'y a plus de place sur cet appareil.':I.stop?' Vous avez arrêté l\'import.':'');
 $('im-e').textContent=m;$('im-b').hidden=$('im-x').hidden=true;$('im-v').hidden=!ou1;$('im-z').hidden=!I.neufs.length;
 if(I.rate.length){$('im-p').hidden=false;$('im-p').textContent=I.rate.length>1?I.rate.length+' fichiers n\'ont pas pu être ajoutés :':'1 fichier n\'a pas pu être ajouté :';$('im-l').replaceChildren(...I.rate.slice(0,60).map(t=>el('li',{},el('span',{txt:t}))),I.rate.length>60&&el('li',{},el('span',{txt:'Et '+(I.rate.length-60)+' autres.'}))||'')}
 if(!$('d-imp').open)dire(m,()=>ouvrir('d-imp'),'Voir')
}
$('im-v').onclick=()=>imp?.voir?.();$('im-z').onclick=()=>imp?.annuler?.();
const choisirDossier=()=>$('dos').click(),choisirZip=()=>$('zip').click();
for(const b of document.querySelectorAll('.b-dos'))b.onclick=choisirDossier;for(const b of document.querySelectorAll('.b-zip'))b.onclick=choisirZip;
const partir=f=>{for(const i of ['d-cat','d-add'])if($(i)?.open)$(i).close();ouvrirImport(f)};
$('dos').onchange=e=>{const l=[...e.target.files].map(f=>deFichier(f,(f.webkitRelativePath||f.name).split('/').slice(0,-1)));e.target.value='';if(l.length)partir(async()=>({l,T:''}))};
$('zip').onchange=e=>{const l=[...e.target.files];e.target.value='';if(l.length)partir(()=>lireZips(l))};
