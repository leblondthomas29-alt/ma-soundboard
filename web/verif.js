// « Tout vérifier » : un robot appuie sur chaque bouton, contrôle ce qui se passe, puis remet tout comme avant
(()=>{
const STOP={},dodo=t=>new Promise(r=>setTimeout(r,t));
// Attend la prochaine image. Page quittée un moment (autre application, écran éteint) : le navigateur n'en prépare plus, le robot attend donc le retour, et ce temps ne compte pas
const image=async()=>{const t=performance.now();await new Promise(r=>requestAnimationFrame(()=>r()));const d=performance.now()-t;if(d>700){R.trou+=d;R.t0+=d}};
const large=()=>matchMedia('(min-width:1061px)').matches,souris=()=>PC||matchMedia('(hover:hover) and (pointer:fine)').matches;
let R=null;   // vérification en cours

// Compte rendu : chaque appui est noté dans son groupe
function noter(nom,pb,ms){
 const g=R.g[R.groupe]||=({n:0,ko:[]});g.n++;R.n++;if(ms>=0)R.ms.push(ms);
 if(pb){if(R.trou>R.vuTrou)pb+=' (la page a été quittée à ce moment)';else if(PANNE.test(pb)&&++R.pannes>4)R.hors=true;g.ko.push(nom+' : '+pb)}R.vuTrou=R.trou;
 return !pb
}
const nomDe=e=>e.id&&'#'+e.id||e.getAttribute?.('aria-label')||e.textContent?.trim().slice(0,30)||e.tagName;
// Ce bouton peut-il vraiment être touché ? Il doit être visible, et rien ne doit le recouvrir
function place(e){
 for(let k=0;k<2;k++){
  let r=e.getBoundingClientRect();if(k||r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth){e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});r=e.getBoundingClientRect()}
  if(r.width<6||r.height<6)return{pb:'invisible'};
  const x=r.left+r.width/2,y=r.top+r.height/2,h=document.elementsFromPoint(x,y).find(n=>!$('robot').contains(n)&&n!==$('undo')||n===e||e.contains(n));
  if(h&&(h===e||e.contains(h)||h.tagName==='LABEL'&&h.contains(e)))return{x,y};if(k)return{pb:'caché par '+(h?nomDe(h):'autre chose')}
 }
}
// Un appui comme avec le doigt ou la souris : posé, relevé, puis le navigateur envoie le clic. Si le bouton a été refait dès l'appui, la suite va à ce qui se trouve à cet endroit
function toucher(e,{x,y}){
 const c={bubbles:true,cancelable:true,composed:true,button:0,clientX:x,clientY:y},o={...c,pointerId:77,pointerType:souris()?'mouse':'touch',isPrimary:true};
 const la=()=>e.isConnected?e:document.elementFromPoint(x,y)||document.body;
 e.dispatchEvent(new PointerEvent('pointerdown',o));if(souris())la().dispatchEvent(new MouseEvent('mousedown',{...c,detail:1}));la().dispatchEvent(new PointerEvent('pointerup',o));la().dispatchEvent(new MouseEvent('click',{...c,detail:1}))
}
const PANNE=/Vérifiez votre connexion|Impossible|pas encore téléchargé|ne se charge pas|bloque l'accès|n'existe plus/;
async function jusqua(f,max){
 const t=performance.now(),a=R.trou,duree=()=>performance.now()-t-(R.trou-a);for(;;){if(R.stop)throw STOP;let r=false;try{r=f()}catch(e){}if(r)return duree();if(duree()>max||PANNE.test(R.dit))return -1;await image()}
}
let souffle=0;
async function respirer(){if(R.stop)throw STOP;if(performance.now()-souffle>14){majRobot();await image();souffle=performance.now()}}
// Appuie sur un bouton et attend l'effet voulu
async function appui(nom,e,effet,max=1500,bis){
 await respirer();R.ici=nom;const quel=e;   // un bouton refait entre-temps (liste redessinée) est cherché de nouveau
 for(let k=0;k<4;k++){e=typeof quel==='function'?quel():typeof quel==='string'?$(quel):quel;if(e?.isConnected&&e.getClientRects().length)break;await image()}
 if(!e||e.hidden)return noter(nom,'absent');const p=place(e);R.vus.add(e.id||e);if(p.pb)return noter(nom,p.pb);if(e.disabled)return noter(nom,'grisé');
 R.err=null;R.dit='';const t=performance.now(),a=R.trou;toucher(e,p);let ms=await jusqua(effet,max);if(ms>=0)ms=performance.now()-t-(R.trou-a);else if(R.trou>a&&!bis){R.vuTrou=R.trou;return appui(nom,quel,effet,max,true)}   // un son court a pu finir pendant l'absence : on recommence une fois
 if(/^Onglet/.test(nom))await image();
 if(ms<0)R.trace={nom,joue:F.joue,charge:F.charge,att:F.att,hum:fond().hum,pis:fond().pis,piste:F.piste?.id,act:F.act,tok:F.tok,sansFil:F.sansFil,secours:F.secours,cours:[...F.cours.keys()],pl:F.pl.map(p=>[p.t?.id,p.a.paused,p.a.currentTime,p.a.readyState,p.a.error?.message,p.u.slice(-8),p.g?.gain.value,p.fil&&{...p.fil}])};
 return noter(nom,R.err||(ms<0?PANNE.test(R.dit)?R.dit:'aucun effet'+(R.dit?' (« '+R.dit+' »)':''):''),ms)
}
// Curseur, case de texte, liste
async function regle1(nom,i,v,effet,ev='input'){await respirer();R.ici=nom;const e=$(i);R.vus.add(i);if(!e||!e.getClientRects().length)return noter(nom,'absent');e.value=v;const t=performance.now();e.dispatchEvent(new Event(ev,{bubbles:true}));const ms=await jusqua(effet,1500);return noter(nom,ms<0?'aucun effet':'',performance.now()-t)}
const touche=(k,c)=>document.body.dispatchEvent(new KeyboardEvent('keydown',{key:k,keyCode:c,ctrlKey:!!PC,bubbles:true,cancelable:true}));
const ferme=i=>appui('Fermer « '+($(i).querySelector('h2')?.textContent||i)+' »',$(i).querySelector('[data-ferme]'),()=>!$(i).open);
const puceDe=(o,n)=>[...$(o).children].find(b=>b.textContent===n),dansMenu=t=>[...$('menu').children].find(b=>b.textContent===t);
const entier=()=>$('pads').querySelectorAll('.cell').length===choix().length;
// Le son sort-il vraiment du moteur ? Mesuré juste avant la sortie
const tamp=new Float32Array(2048),force=()=>{R.an.getFloatTimeDomainData(tamp);let m=0;for(const v of tamp)m=Math.max(m,Math.abs(v));return m};
const plein=p=>{if(p.gros)return true;const d=p.buf.getChannelData(0),[a,z]=partie(p),k=p.buf.sampleRate;for(let i=Math.floor(a*k);i<z*k;i+=3)if(Math.abs(d[i])>.004)return true;return false};
const musique=()=>{const p=F.pl[F.act];return F.joue&&!F.charge&&p.t&&!p.a.paused&&p.a.currentTime>.02},bruits=()=>[...F.amb.values()].every(a=>a.s);
function bip(nom,s,f=440){const k=22050,n=Math.round(k*s),v=new DataView(new ArrayBuffer(44+n*2)),T=(o,t)=>[...t].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));T(0,'RIFF');v.setUint32(4,36+n*2,true);T(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,k,true);v.setUint32(28,k*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);T(36,'data');v.setUint32(40,n*2,true);for(let i=0;i<n;i++)v.setInt16(44+i*2,Math.sin(i/k*f*6.283)*9000,true);return new File([v.buffer],nom+'.wav',{type:'audio/wav'})}
async function donner(nom,i,files,effet){await respirer();R.ici=nom;R.vus.add(i);const d=new DataTransfer();for(const f of files)d.items.add(f);const e=$(i),p=place(e.closest('label')||e);if(p.pb)return noter(nom,p.pb);e.files=d.files;const t=performance.now();e.dispatchEvent(new Event('change',{bubbles:true}));const ms=await jusqua(effet,9000);return noter(nom,ms<0?'le fichier n\'est pas ajouté':'',performance.now()-t)}
const neufs=()=>[...pads.values()].filter(p=>/^Essai du robot/.test(p.nom0)),essaiMus=()=>mus.filter(t=>/^Essai du robot/.test(t.name));
// Sons d'essai notés à part : si la page est fermée en route, ils seront effacés au prochain lancement
const marques=new Set(),marquer=l=>{for(const i of l)marques.add(i);try{localStorage.setItem('sb1v',JSON.stringify([...marques]))}catch(e){}},suivre=()=>marquer([...neufs(),...essaiMus()].map(x=>x.id));

const ETAPES={
async 'Moteur du son'(){
 noter('Le moteur du son tourne',await jusqua(()=>ac.state==='running',3000)<0?'il ne démarre pas : touchez l\'écran, puis recommencez':'');
 const p=pads.get('b-bq-fanfare')||visibles().find(p=>!p.arch&&p.src);
 await appui('Soundboard','t-sons',()=>st.mode==='sons'&&!$('m-sons').hidden);
 try{await charger(p)}catch(e){R.hors=true;noter('Un premier son se charge',e.message);return}
 jouer(p);noter('Le son sort bien du moteur',await jusqua(()=>force()>.01,2500)<0?'aucun signal':'');arreterSons()
},
async 'Boutons de la Soundboard'(){
 await appui('Onglet Musique de fond','t-fond',()=>st.mode==='fond'&&!$('m-fond').hidden&&$('m-sons').hidden);await appui('Onglet Soundboard','t-sons',()=>st.mode==='sons'&&$('m-fond').hidden);
 for(const n of CATS()){
  await appui('Catégorie '+n,puceDe('cats',n),()=>st.cat===n&&puceDe('cats',n).getAttribute('aria-pressed')==='true'&&entier(),4000);
  if(titres(n).length)for(const g of [...titres(n),'Tout'])await appui(n+', '+g,puceDe('grps',g),()=>titre()===g&&entier()&&(choix().length>0||!!listeDe(n)),3000);
  if(n==='Kaamelott')await appui('Voir les autres répliques',[...$('pads').querySelectorAll('.btns button')].find(b=>/^Voir les/.test(b.textContent)),()=>toutArch&&choix().some(p=>p.arch)&&entier(),9000)
 }
 toutArch=false;await appui('Catégorie Tout',puceDe('cats','Tout'),()=>st.cat==='Tout'&&entier(),3000);
 await regle1('Chercher « trône »','q','trone',()=>q==='trone'&&vue==='?trone'&&choix().length>0&&entier());
 await regle1('Chercher un mot qui n\'existe pas','q','zzqqxx',()=>q==='zzqqxx'&&$('pads').querySelector('.vide'));
 if(PC){await appui('Chercher sur Internet',$('pads').querySelector('.btns .or'),()=>$('d-add').open&&$('sq').value==='zzqqxx');await ferme('d-add')}
 await regle1('Effacer la recherche','q','',()=>!q&&vue[0]!=='?'&&entier());
 await appui('Un son au hasard','b-has',()=>voix.length>0,9000);arreterSons();const l=visibles().find(p=>p.buf&&!p.arch);if(l){st.loop=[l.id];await jouer(l);await appui('Stop','stop',()=>!voix.length,500);arreterSons();st.loop=[]}
},
// Chaque pad : il joue, il s'arrête ; le cœur ; les trois points
async 'Pads'(){
 st.cat='Tout';q='';dessiner();await jusqua(entier,4000);
 for(const p of choix()){
  if(!PC&&R.hors&&!p.raw&&!p.la&&!p.buf){R.sautes++;continue}
  if(!await appui('« '+p.nom+' » joue',p.cel.pad,()=>voix.some(v=>v.p===p)&&p.cel.pad.classList.contains('on'),12000)){voix.slice().forEach(finir);continue}
  noter('« '+p.nom+' » contient du son',plein(p)?'':'le fichier est vide');
  await appui('« '+p.nom+' » s\'arrête',p.cel.pad,()=>!voix.some(v=>v.p===p)&&!p.cel.pad.classList.contains('on'),600);
  const f=a_un('fav',p.id);await appui('Cœur de « '+p.nom+' »',p.cel.ht,()=>a_un('fav',p.id)!==f&&p.cel.ht.getAttribute('aria-pressed')===String(!f));await appui('Cœur de « '+p.nom+' » (enlever)',p.cel.ht,()=>a_un('fav',p.id)===f);
  await appui('⋮ de « '+p.nom+' »',p.cel.dt,()=>ouvert===p.cel.dt&&!$('menu').hidden&&$('menu').children.length>=4);await appui('⋮ de « '+p.nom+' » (fermer)',p.cel.dt,()=>!ouvert&&$('menu').hidden)
 }
},
async 'Ajouter et régler un son'(){
 if(!PC){await donner('Ajouter un son','file',[bip('Essai du robot',1.2),bip('Essai du robot 2',.8,660)],()=>neufs().length===2&&$('d-logo').open);suivre()}
 else{await appui('Ajouter un son','aj',()=>$('d-add').open);await donner('Choisir des fichiers','file',[bip('Essai du robot',1.2),bip('Essai du robot 2',.8,660)],()=>neufs().length===2&&$('d-logo').open);suivre()}
 const [a,b]=neufs();if(!a||!b)return;await jusqua(()=>LOGOS&&$('l-res').querySelector('.lo'),6000);
 for(const n of [...$('l-cats').children].map(b=>b.textContent))await appui('Logos : '+n,puceDe('l-cats',n),()=>lcat===n&&$('l-res').querySelectorAll('.lo').length>4);
 for(const k of [3,7,1]){const e=$('l-res').querySelectorAll('.lo')[k],i=e.dataset.l;await appui('Logo '+e.title,e,()=>st.icos[a.id]===i&&e.getAttribute('aria-pressed')==='true')}
 for(const e of [...$('l-col').children])await appui('Couleur '+e.title,e,()=>e.getAttribute('aria-pressed')==='true');
 await regle1('Chercher un logo','l-q','loup',()=>lq==='loup'&&$('l-res').querySelectorAll('.lo').length>0);await regle1('Effacer la recherche de logo','l-q','',()=>!lq&&$('l-res').querySelectorAll('.lo').length>20);
 await regle1('Changer le nom','l-nom','Essai du robot bis',()=>a.nom==='Essai du robot bis','change');await appui('Écouter depuis les logos','l-vue',()=>voix.some(v=>v.p===a));arreterSons();
 await appui('Son suivant','l-ok',()=>vise.id===b.id);await appui('C\'est bon','l-ok',()=>!$('d-logo').open);if(PC&&$('d-add').open)await ferme('d-add');
 choisirLogo([cibleSon(a),cibleSon(b)],true);await appui('Terminer','l-fin',()=>!$('d-logo').open);choisirLogo([cibleSon(a)]);await ferme('d-logo');
 st.cat='Mes sons';dessiner();await jusqua(entier,1500);
 const m=async(t,ok)=>{await appui('Trois points',a.cel.dt,()=>!$('menu').hidden);await appui('Menu : '+t,dansMenu(t),ok,3000)};
 await m('Ajouter aux favoris',()=>a_un('fav',a.id));await m('Retirer des favoris',()=>!a_un('fav',a.id));await m('Changer le logo',()=>$('d-logo').open);await ferme('d-logo');
 await m('Régler le son',()=>$('d-son').open&&!$('s-onde').hidden);
 await appui('Régler : changer le logo','s-lo',()=>$('d-logo').open);await ferme('d-logo');
 await regle1('Régler : nom','s-nom','Essai du robot ter',()=>a.nom==='Essai du robot ter','change');await regle1('Régler : volume','s-v',150,()=>st.pv[a.id]===150);
 await regle1('Régler : début','s-a',.3,()=>Math.abs(partie(a)[0]-.3)<.06);await regle1('Régler : fin','s-z',.9,()=>Math.abs(partie(a)[1]-.9)<.06);
 await appui('Régler : écouter','s-j',()=>voix.some(v=>v.p===a));arreterSons();await appui('Régler : favori','s-f',()=>a_un('fav',a.id));await appui('Régler : en boucle','s-l',()=>a_un('loop',a.id));
 jouer(a);await dodo(700);noter('La boucle continue',voix.some(v=>v.p===a)&&force()>.005?'':'le son s\'est arrêté');arreterSons();await appui('Régler : ne plus boucler','s-l',()=>!a_un('loop',a.id));
 if($('s-k').getClientRects().length){await appui('Régler : choisir une touche','s-k',()=>capt?.id===a.id);touche('j',74);noter('Touche choisie',Object.keys(st.keys).includes(a.id)&&!capt?'':'la touche n\'est pas prise');actionner(st.keys[a.id]);noter('La touche joue le son',await jusqua(()=>voix.some(v=>v.p===a),1500)<0?'rien ne joue':'');arreterSons()}
 await appui('Régler : ranger dans une catégorie','s-ra',()=>$('d-rang').open);$('ra-n').value='Essai du robot';R.vus.add('ra-n');await appui('Créer une catégorie pour ce son',$('ra-f').querySelector('button'),()=>listeDe('Essai du robot')?.ids.includes(a.id)&&/Essai du robot/.test($('s-rt').textContent));
 const rc=()=>[...$('ra-l').querySelectorAll('.rg>button')].find(b=>b.textContent==='Essai du robot');await appui('Sortir de la catégorie',rc,()=>!listeDe('Essai du robot').ids.length);await appui('Remettre dans la catégorie',rc,()=>listeDe('Essai du robot').ids.length===1);await appui('C\'est bon',$('d-rang').querySelector('.fin button'),()=>!$('d-rang').open);await ferme('d-son');
 await appui('Voir la catégorie',puceDe('cats','Essai du robot'),()=>st.cat==='Essai du robot'&&entier());await m('Retirer de « Essai du robot »',()=>!listeDe('Essai du robot').ids.length);
 // Favoris, puis un son du catalogue : logo de départ et réglages de départ
 st.fav=[b.id,a.id,...st.fav];st.cat='Favoris';dessiner();await jusqua(entier,1500);await m('Mettre en premier',()=>st.fav[0]===a.id);
 st.cat='Tout';dessiner();await jusqua(entier,3000);const c=choix().find(p=>p.src);
 await appui('Trois points',c.cel.dt,()=>!$('menu').hidden);await appui('Menu : Changer le logo',dansMenu('Changer le logo'),()=>$('d-logo').open);const lo=[...$('l-res').querySelectorAll('.lo')].find(e=>e.dataset.l!==c.ico);await appui('Logo '+lo?.title,lo,()=>st.icos[c.id]===lo.dataset.l);await appui('Logo de départ','l-o',()=>!(c.id in st.icos));await appui('C\'est bon','l-ok',()=>!$('d-logo').open);
 await appui('Trois points',c.cel.dt,()=>!$('menu').hidden);await appui('Menu : Régler le son',dansMenu('Régler le son'),()=>$('d-son').open&&!$('s-onde').hidden,9000);await regle1('Régler : volume','s-v',60,()=>st.pv[c.id]===60);await appui('Remettre comme au départ','s-o',()=>!(c.id in st.pv));await appui('Régler : supprimer','s-d',()=>st.hid.includes(c.id)&&!$('d-son').open);await appui('Annuler','undo',()=>!st.hid.includes(c.id));
 await appui('Trois points',c.cel.dt,()=>!$('menu').hidden);await appui('Menu : Supprimer',dansMenu('Supprimer'),()=>st.hid.includes(c.id));await appui('Réglages','b-reg',()=>$('d-reg').open);await appui('Remettre les sons supprimés','r-back',()=>!st.hid.includes(c.id));st.hid=[...R.avant.hid];await ferme('d-reg');
 st.cat='Mes sons';dessiner();await jusqua(entier,1500);await m('Supprimer',()=>!pads.has(a.id));await appui('Annuler','undo',()=>pads.has(a.id)&&entier());await m('Supprimer',()=>!pads.has(a.id));
 noter('Le son d\'essai est effacé',await tx('readonly',s=>s.get(a.id)).then(x=>x?'il est encore là':'',()=>''))
},
async 'Vos catégories'(){
 const clics=[],C='Catégorie du robot',N='+ Nouvelle catégorie',S='+ Sous-catégorie',L=()=>listeDe(C),bar=t=>()=>[...$('pads').querySelectorAll('.bc button')].find(b=>b.textContent===t),nom=v=>{$('ca-n').value=v;R.vus.add('ca-n')};
 for(const i of ['dos','zip','file'])$(i).click=()=>clics.push(i);   // la fenêtre de Windows ou du téléphone ne s'ouvre pas pendant l'essai
 try{
  st.cat='Tout';dessiner();await appui(N,puceDe('cats',N),()=>$('d-cat').open&&!$('ca-i').hidden);for(const b of [...$('ca-c').children])await appui('Couleur '+b.title,b,()=>ed.c===b.dataset.k&&b.getAttribute('aria-pressed')==='true');
  await appui('Importer un dossier',$('ca-i').querySelector('.b-dos'),()=>clics.includes('dos'));await appui('Importer un fichier .zip',$('ca-i').querySelector('.b-zip'),()=>clics.includes('zip'));
  nom('Tout');R.dit='';await appui('Un nom déjà pris est refusé','ca-ok',()=>/existe déjà/.test(R.dit)&&$('d-cat').open);nom(C);await appui('Créer','ca-ok',()=>st.cat===C&&!$('d-cat').open);if(!L())return;
  for(const n of ['Une','Deux']){await appui(S,puceDe('grps',S),()=>$('d-cat').open&&$('ca-i').hidden);nom(n);await appui('Créer la sous-catégorie','ca-ok',()=>L().sg.includes(n)&&titre()===n)}
  await appui('Choisir des sons',bar('Choisir des sons'),()=>tri&&!$('tri').hidden&&st.cat==='Tout'&&choix().length>0);await jusqua(()=>$('pads').querySelectorAll('.cell').length>3,2000);const [a,b]=choix().filter(p=>p.src);
  for(const p of [a,b])await appui('Choisir « '+p.nom+' »',p.cel.pad,()=>L().sub[p.id]==='Deux'&&p.cel.e.classList.contains('pris')&&!voix.length);await appui('Ne plus choisir « '+b.nom+' »',b.cel.pad,()=>!L().ids.includes(b.id)&&!b.cel.e.classList.contains('pris'));
  await appui('Terminé','tri-ok',()=>!tri&&st.cat===C&&titre()==='Deux'&&choix().length===1&&entier());await appui('Ajouter dans cette catégorie',bar('Ajouter'),()=>PC?$('d-add').open:clics.includes('file'));if(PC){await appui('Importer un dossier',$('d-add').querySelector('.b-dos'),()=>clics.filter(i=>i==='dos').length>1);await ferme('d-add')}
  await appui('Trois points',a.cel.dt,()=>!$('menu').hidden);await appui('Menu : Ranger dans une catégorie',dansMenu('Ranger dans une catégorie'),()=>$('d-rang').open);const sous=t=>()=>[...$('ra-l').querySelectorAll('.fines button')].find(b=>b.textContent===t);
  await appui('Ranger dans « Une »',sous('Une'),()=>L().sub[a.id]==='Une');await appui('Sans sous-catégorie',sous('Une'),()=>L().ids.includes(a.id)&&!L().sub[a.id]);await appui(S,()=>[...$('ra-l').querySelectorAll('.rg')].at(-1).querySelector('.plus'),()=>$('d-cat').open);await ferme('d-cat');await ferme('d-rang');
  await appui('Sous-catégorie « Une »',puceDe('grps','Une'),()=>titre()==='Une');await appui('Modifier la sous-catégorie',bar('Modifier'),()=>$('d-cat').open&&$('ca-n').value==='Une');nom('Un');await appui('Renommer','ca-ok',()=>L().sg.includes('Un')&&titre()==='Un');
  await appui('Modifier la sous-catégorie',bar('Modifier'),()=>$('d-cat').open);await appui('Supprimer la sous-catégorie','ca-d',()=>!L().sg.includes('Un'));await appui('Annuler','undo',()=>L().sg.includes('Un'));
  // Un petit dossier, comme s'il venait d'être choisi
  const d=['Essai du robot A.wav','Dedans/Essai du robot B.wav'].map((t,i)=>{const f=bip(t.split('/').at(-1).slice(0,-4),.5+i*.2,500);Object.defineProperty(f,'webkitRelativePath',{value:'Robot/Dossier du robot/'+t});return f}),n=pads.size,prendre=async()=>{$('dos').onchange({target:{files:d}});return noter('Lire un dossier',await jusqua(()=>!$('im-ok').hidden,4000)<0?'il ne se lit pas':'')};
  if(await prendre()){for(const v of [true,false])await appui('Une seule catégorie','im-u',()=>imp.une===v&&$('im-u').getAttribute('aria-checked')===String(v)&&imp.plan[0].n===(v?'Robot':'Dossier du robot'));
   await appui('Importer','im-ok',()=>imp?.fini&&pads.size===n+2&&listeDe('Dossier du robot')?.sg[0]==='Dedans',9000);suivre();await appui('Voir mes sons','im-v',()=>st.cat==='Dossier du robot'&&!$('d-imp').open&&entier());
   if(await prendre()){d.push(bip('Essai du robot C',.4));Object.defineProperty(d[2],'webkitRelativePath',{value:'Robot/Dossier du robot/Essai du robot C.wav'});await ferme('d-imp');await prendre();R.vus.add('dos').add('zip');await appui('Importer encore','im-ok',()=>imp?.fini&&/2 étaient déjà là/.test($('im-e').textContent)&&pads.size===n+3,9000);suivre();await appui('Annuler cet import','im-z',()=>pads.size===n+2&&!$('d-imp').open)}
   const x=listeDe('Dossier du robot');if(x){await appui('Modifier',bar('Modifier'),()=>$('d-cat').open&&!$('ca-dd').hidden);await appui('Supprimer avec ses sons','ca-dd',()=>pads.size===n&&!st.listes.includes(x));await appui('Annuler','undo',()=>pads.size===n+2&&st.listes.includes(x));await appui('Modifier',bar('Modifier'),()=>$('d-cat').open);await appui('Supprimer avec ses sons','ca-dd',()=>pads.size===n)}}
  R.vus.add('im-x');await appui('Catégorie du robot',puceDe('cats',C),()=>st.cat===C);if(titre()!=='Tout')await appui('Toute la catégorie',puceDe('grps','Tout'),()=>titre()==='Tout');await appui('Modifier',bar('Modifier'),()=>$('d-cat').open);await appui('Supprimer la catégorie','ca-d',()=>!L()&&st.cat==='Tout');await appui('Annuler','undo',()=>!!L());
 }finally{for(const i of ['dos','zip','file'])delete $(i).click;finirTri(false)}
},
async 'Scènes'(){
 await appui('Onglet Musique de fond','t-fond',()=>st.mode==='fond');
 for(const o of ONG)await appui('Onglet '+o,puceDe('f-ong',o),()=>st.ong===o&&$('f-vue').children.length>0);await appui('Onglet Scènes',puceDe('f-ong','Scènes'),()=>st.ong==='Scènes');
 for(const s of SCENES.values()){if(R.hors&&!PC)break;const e=$('f-vue').querySelector('[data-f="'+s.id+'"]');await coeur(e,s.id,s.n);
  if(!await appui('Scène '+s.n,e,()=>fond().sc===s.id&&(!s.hum||musique())&&bruits()&&e.classList.contains('on')&&!e.classList.contains('ld'),15000))continue;noter('Scène '+s.n+' : on l\'entend',await jusqua(()=>force()>.0008,4000)<0?'aucun son ne sort':'');
  await appui('Scène '+s.n+' (arrêter)',e,()=>!F.joue&&!e.classList.contains('on'))}
},
async 'Musiques'(){
 await appui('Onglet Musiques',puceDe('f-ong','Musiques'),()=>st.ong==='Musiques');const V=$('f-vue');
 for(const h of humeurs.values()){if(R.hors&&!PC)break;const e=V.querySelector('[data-f="h-'+h.id+'"]');
  if(!await appui(h.nom,e,()=>fond().hum===h.id&&musique()&&e.classList.contains('on'),15000))continue;await appui(h.nom+' (arrêter)',e,()=>!F.joue)}
 for(const d of V.querySelectorAll('details')){const n=d.querySelector('b').textContent,s=d.querySelector('summary'),o=d.open;await appui('Liste '+n,s,()=>d.open!==o);if(!d.open)await appui('Liste '+n+' (ouvrir)',s,()=>d.open);
  for(const e of d.querySelectorAll('.pi')){if(R.hors&&!PC)break;const t=pistes.get(e.dataset.f);await coeur(e,t.id,t.nom);if(!await appui('Morceau « '+t.nom+' »',e,()=>fond().pis===t.id&&musique(),15000))continue;noter('Morceau « '+t.nom+' » : on l\'entend',await jusqua(()=>force()>.0008,5000)<0?'aucun son ne sort':'')}
  await appui('Liste '+n+' (fermer)',s,()=>!d.open)}
 await appui('Stop arrête la musique','stop',()=>!F.joue&&F.pl.every(p=>!p.t||p.a.paused),1500)
},
async 'Ambiances'(){
 await appui('Onglet Ambiances',puceDe('f-ong','Ambiances'),()=>st.ong==='Ambiances');
 for(const a of ambs.values()){if(R.hors&&!PC)break;const e=$('f-vue').querySelector('[data-f="'+a.id+'"]');await coeur(e,a.id,a.nom);
  if(!await appui(a.nom,e,()=>F.amb.get(a.id)?.s&&e.parentNode.querySelector('input'),15000))continue;noter(a.nom+' : on l\'entend',await jusqua(()=>force()>.0004,6000)<0?'aucun son ne sort':'');
  const c=e.parentNode.querySelector('input');c.value=35;c.dispatchEvent(new Event('input',{bubbles:true}));noter('Volume de '+a.nom,fond().amb[a.id]===35&&F.amb.get(a.id).v===35?'':'aucun effet');
  await appui(a.nom+' (arrêter)',e,()=>!F.amb.has(a.id)&&!e.parentNode.querySelector('input'))}
},
async 'Lecteur de musique'(){
 await appui('Onglet Mes musiques',puceDe('f-ong','Mes musiques'),()=>st.ong==='Mes musiques');await donner('Ajouter une musique','mf',[bip('Essai du robot',40,330)],()=>essaiMus().length&&$('d-logo').open);suivre();const t=essaiMus()[0];if(!t)return;
 await appui('C\'est bon','l-ok',()=>!$('d-logo').open);const e=()=>$('f-vue').querySelector('[data-f="'+t.id+'"]'),lect=()=>F.pl[F.act].a;
 await appui('Ma musique',e(),musique,8000);noter('Ma musique : on l\'entend',await jusqua(()=>force()>.001,3000)<0?'aucun son ne sort':'');
 await appui('Pause (barre du bas)','f-pp',()=>!F.joue&&lect().paused);await appui('Lecture (barre du bas)','f-pp',musique,4000);
 if(large()){noter('En cours affiché à droite',$('f-droite').contains($('ecran'))?'':'absent');mode('sons');await appui('Titre de la musique en cours','f-titre',()=>st.mode==='fond')}else await appui('Ouvrir « En cours »','f-titre',()=>$('d-cours').open);
 await appui('Pause','e-pp',()=>!F.joue&&lect().paused);await appui('Lecture','e-pp',musique,4000);
 await regle1('Avancer dans la musique','es',20,()=>true);$('es').dispatchEvent(new Event('change',{bubbles:true}));noter('La musique avance au bon endroit',await jusqua(()=>Math.abs(lect().currentTime-20)<3,3000)<0?'elle reste à '+lect().currentTime.toFixed(0)+' s':'');
 let x=lect().currentTime;await appui('+ 10 s','e-p',()=>lect().currentTime>x+8);x=lect().currentTime;await appui('− 10 s','e-m',()=>lect().currentTime<x-8);
 await appui('Début ici','e-a',()=>st.mcut[t.id]?.[0]>5);aller(32);await jusqua(()=>lect().currentTime>31,2000);await appui('Fin ici','e-z',()=>st.mcut[t.id]?.[1]<36);await appui('Enlever la découpe','e-x',()=>!st.mcut[t.id]);
 const r=st.mloop;await appui('Répéter','e-re',()=>st.mloop!==r);await appui('Répéter (enlever)','e-re',()=>st.mloop===r);
 for(const [i,k,n] of [['e-mv','mvol','Volume de la musique'],['e-av','avol','Volume des ambiances']]){const v=st[k];await regle1(n,i,45,()=>st[k]===45);await regle1(n,i,v,()=>st[k]===v)}
 if(PC){const v=st.mdis;await appui('Sur Discord','e-di',()=>st.mdis!==v);await appui('Sur Discord (remettre)','e-di',()=>st.mdis===v)}
 await appui('Tout couper','e-no',()=>!F.joue&&!fond().hum);if($('d-cours').open)await ferme('d-cours');
 // Une scène du catalogue : morceau suivant, bruits vivants, enlever une ambiance, garder la scène
 if(!R.hors||PC){
  lancerScene('z-banquet');await jusqua(musique,12000);let p=F.piste?.id;await appui('Morceau suivant (barre du bas)','f-sv',()=>F.piste?.id!==p&&musique(),12000);if(!large())await appui('Ouvrir « En cours »','f-titre',()=>$('d-cours').open);p=F.piste?.id;await appui('Suivante','e-sv',()=>F.piste?.id!==p&&musique(),12000);
  if(!$('e-vi').hidden){const v=st.viv;await appui('Bruits vivants','e-vi',()=>st.viv!==v);await appui('Bruits vivants (remettre)','e-vi',()=>st.viv===v)}
  const n=Object.keys(fond().amb).length,c=$('e-amb').querySelector('input');if(c){const i=Object.keys(fond().amb)[0];c.value=22;c.dispatchEvent(new Event('input',{bubbles:true}));noter('Volume d\'une ambiance en cours',fond().amb[i]===22?'':'aucun effet');await appui('Enlever une ambiance',$('e-amb').querySelector('button'),()=>Object.keys(fond().amb).length===n-1)}
  await appui('Garder cette scène','e-gs',()=>$('d-nom').open);await ferme('d-nom');await appui('Garder cette scène','e-gs',()=>$('d-nom').open);$('n-n').value='Scène du robot';R.vus.add('n-n');await appui('Garder','n-ok',()=>st.scenes.some(s=>s.n==='Scène du robot')&&$('d-logo').open);await appui('C\'est bon','l-ok',()=>!$('d-logo').open);
  const s=st.scenes.find(s=>s.n==='Scène du robot');if(s){const v=()=>$('f-vue').querySelector('[data-f="'+s.id+'"]');await jusqua(v,1000);await options(v,s.id,'Supprimer',()=>!st.scenes.includes(s),()=>st.scenes.includes(s))}
  couperFond()
 }
 await appui('Onglet Mes musiques',puceDe('f-ong','Mes musiques'),()=>st.ong==='Mes musiques');await options(e,t.id,'Retirer',()=>!mus.includes(t),()=>mus.includes(t));
 await appui('Onglet Favoris',puceDe('f-ong','Favoris'),()=>st.ong==='Favoris')
},
async 'Volumes et effets'(){
 const p=visibles().find(p=>p.buf)||visibles().find(p=>p.raw||p.la);await appui('Volumes','b-vol',()=>$('d-vol').open);
 for(const [i,k,n] of [['v-s','svol','Sons'],['v-m','mvol','Musique'],['v-a','avol','Ambiances'],PC&&['v-c','vol','Mon casque'],PC&&['v-d','cv','Discord'],PC&&['v-v','mv','Ma voix'],['v-r','rate','Vitesse']].filter(Boolean)){const v=st[k];await regle1('Volume : '+n,i,70,()=>st[k]===70);await regle1('Volume : '+n,i,v,()=>st[k]===v)}
 for(const n of [...EFFETS].reverse()){await appui('Effet '+n,puceDe('fx',n),()=>st.fx===n&&puceDe('fx',n).getAttribute('aria-pressed')==='true');if(p){jouer(p);noter('Effet '+n+' : on l\'entend',await jusqua(()=>force()>.002,3000)<0?'aucun son ne sort':'');arreterSons();await dodo(90)}}
 await ferme('d-vol')
},
async 'Réglages'(){
 await appui('Réglages','b-reg',()=>$('d-reg').open);const p=visibles().find(p=>p.buf&&p.buf.duration>1)||visibles().find(p=>p.buf);
 for(const [k,t] of [REP[1],REP[2],REP[0]]){await appui(t,puceDe('r-rep',t),()=>st.rep===k);if(p){jouer(p);await jouer(p);const n=voix.filter(v=>v.p===p).length,v={stop:0,debut:1,plus:2}[k];noter('Retoucher un son : '+t.toLowerCase(),n===v?'':n+' au lieu de '+v);arreterSons()}}
 for(const [k,t] of OPT){const o=st[k];for(const v of [!o,o])await appui(t,[...$('r-op').children].find(b=>b.textContent===t),()=>st[k]===v&&[...$('r-op').children].find(b=>b.textContent===t).getAttribute('aria-checked')===String(v))}
 if($('r-tou').getClientRects().length)for(let i=0;i<$('r-keys').children.length;i++){const t=$('r-keys').children[i].firstChild.textContent;await appui('Touche : '+t,$('r-keys').children[i].querySelector('button'),()=>!!capt);const r=capt?.res;touche(['8','7','6','5'][i],56-i);noter('Touche choisie : '+t,!capt&&/[5-8]$/.test(st[r])?'':'la touche n\'est pas prise');st[r]=R.avant[r]}
 const C=navigator.clipboard;let code='';if(C)Object.defineProperty(C,'writeText',{configurable:true,value:async t=>{code=t}});   // sans toucher à ce que vous aviez copié
 st.fav=[...new Set([...st.fav,'b-bq-fanfare'])];await appui('Copier mon code','c-out',()=>/^SB2/.test(code||$('c-t').value));code||=$('c-t').value;if(C)delete C.writeText;
 await appui('Coller un code','c-in',()=>!$('c-z').hidden);$('c-t').value='n\'importe quoi';R.vus.add('c-t');R.dit='';await appui('Un mauvais code est refusé','c-ok',()=>/pas valide/.test(R.dit));$('c-t').value=code;await appui('Utiliser ce code','c-ok',()=>$('c-z').hidden&&/ajoutés/.test(R.dit),4000);
 await appui('Auteurs et licences','r-cred',()=>$('d-cred').open&&$('cred').children.length>3);await ferme('d-cred');if($('r-ver').getClientRects().length)R.vus.add('r-ver');await ferme('d-reg')
},
async 'Cet appareil'(){
 let pb='';try{localStorage.setItem('sb1t','1');if(localStorage.getItem('sb1t')!=='1')throw 0;localStorage.removeItem('sb1t')}catch(e){pb='vos réglages seront perdus à la fermeture'}noter('Les réglages sont gardés',pb);
 pb='';try{await tx('readwrite',s=>s.put({id:'b-essai',name:'x',raw:new Uint8Array(2000).buffer}));const x=await tx('readonly',s=>s.get('b-essai'));if(x?.raw?.byteLength!==2000)throw 0;await tx('readwrite',s=>s.delete('b-essai'))}catch(e){pb='les sons ajoutés seront perdus à la fermeture (navigation privée, ou mémoire pleine)'}noter('Les sons sont gardés',pb);
 R.infos.push('Sons gardés sur l\'appareil : '+[...pads.values()].filter(p=>p.la).length+'.');R.infos.push('Retard du son : '+Math.round(((ac.baseLatency||0)+(ac.outputLatency||0))*1000)+' ms.');
 
},
...(PC&&{'Discord et votre casque':()=>PC.verifier({noter,appui,regle1,donner,ferme,jusqua,dodo,R,neufs,bip})})};
// Un cœur s'allume, puis s'éteint
async function coeur(e,i,n){const h=e.parentNode.querySelector('.ht');if(!h)return;const f=a_un('fav',i);await appui('Cœur de '+n,h,()=>a_un('fav',i)!==f&&h.getAttribute('aria-pressed')===String(!f));await appui('Cœur de '+n+' (enlever)',h,()=>a_un('fav',i)===f)}
// Menu ⋮ d'une scène ou d'une musique ; v() retrouve sa tuile, refaite à chaque changement
async function options(v,i,suppr,parti,revenu){
 const o=async(t,ok,max)=>{await appui('Trois points',()=>v()?.parentNode.querySelector('.dt'),()=>!$('menu').hidden);return appui('Menu : '+t,dansMenu(t),ok,max)};
 if(clavier()){await o('Choisir une touche',()=>$('d-tou').open&&capt?.id===i);touche('9',57);noter('Touche choisie',st.keys[i]&&!$('d-tou').open?'':'la touche n\'est pas prise');await o('Changer la touche',()=>$('d-tou').open);await ferme('d-tou');await o('Changer la touche',()=>$('d-tou').open);await appui('Enlever la touche','to-x',()=>!st.keys[i]&&!$('d-tou').open)}
 await o('Changer le logo',()=>$('d-logo').open);await appui('C\'est bon','l-ok',()=>!$('d-logo').open);await o(suppr,parti);await appui('Annuler','undo',revenu);await o(suppr,parti)
}

// Panneau du robot : il se range dans la fenêtre ouverte, sinon il serait bloqué par elle
function majRobot(){
 const h=[...document.querySelectorAll('dialog[open]')].at(-1)||document.body,b=$('robot');if(b.parentNode!==h)h.append(b);
 $('ro-t').textContent=R.groupe+' : '+R.ici;$('ro-n').textContent=R.n+' vérifiés'+(R.ko()?', '+R.ko()+' à voir':'');$('ro-b').style.transform='scaleX('+Math.min(1,(performance.now()-R.t0)/R.prevu)+')'
}
const nbKo=()=>Object.values(R.g).reduce((s,g)=>s+g.ko.length,0);
async function lancer(seul){
 demarrer();arreterSons();const y=scrollY,reprendre=F.joue,ici=reprendre&&F.piste&&F.pl[F.act].t===F.piste?[F.piste,F.pl[F.act].a.currentTime]:null;if(reprendre)mettreEnPause();const avant=JSON.parse(JSON.stringify(st));let veille=null;
 R={g:{},n:0,ms:[],ici:'',groupe:'',vus:new Set(),stop:false,pannes:0,sautes:0,hors:false,infos:[],avant,debut:Date.now(),deja:new Set([...pads.keys(),...mus.map(t=>t.id)]),t0:performance.now(),prevu:PC?70000:100000,ko:nbKo,err:null,dit:'',trou:0,vuTrou:0,quitte:0};
 for(const p of F.pl)p.vider();F.blobs.clear();F.tampon.clear();F.bruts.clear();F.piste=null;st.fond={};
 essai={marquer,arreter(){R.stop=true}};document.body.classList.add('robot');marques.clear();B.fin.gain.setValueAtTime(0,ac.currentTime);PC?.couper?.(true);R.an=ac.createAnalyser();R.an.fftSize=2048;B.casque.connect(R.an);
 Object.assign(st,{rep:'stop',solo:false,fx:'Normal',rate:100,svol:100,mvol:60,avol:80,vol:100,cat:'Tout',grp:{},loop:[],mode:st.mode});majCurseurs();volumes(true);majFx();q=$('q').value='';dessiner();dessinerFond();
 const err=e=>{R.err='erreur : '+(e.reason?.message||e.message||e.reason)},dit=new MutationObserver(()=>R.dit=$('mt').textContent);addEventListener('error',err);addEventListener('unhandledrejection',err);dit.observe($('mt'),{childList:true,characterData:true,subtree:true});
 $('d-ver').close();$('robot').hidden=false;const garde=async()=>{if(document.hidden)return void R.quitte++;try{veille=await navigator.wakeLock?.request('screen')}catch(e){}};document.addEventListener('visibilitychange',garde);await garde();   // garde l'écran allumé, si le navigateur le permet
 try{for(const [n,f] of Object.entries(ETAPES)){if(seul){if(!seul.includes(n))continue;mode(/^(Mus|Amb|Lec)/.test(n)?'fond':'sons')}R.groupe=n;R.pannes=0;try{await f()}catch(e){if(e===STOP)throw e;noter(R.ici||n,'erreur : '+(e?.message||e))}for(const d of [...document.querySelectorAll('dialog[open]')].reverse())d.close();fermerMenu();arreterSons()}}catch(e){}
 // Tout remettre comme avant
 for(const d of [...document.querySelectorAll('dialog[open]')].reverse())d.close();fermerMenu();arreterSons();if(capt)capturer(null);F.joue=false;for(const p of F.pl)p.vider();st.fond={};ambiances();for(const c of F.cours.values())c.couper?.();
 const neuf=i=>/^[um]\d{13}/.test(i)&&+i.slice(1,14)>=R.debut&&!R.deja.has(i);   // créé pendant l'essai, donc par le robot
 for(const i of [...pads.keys()].filter(neuf)){pads.delete(i);await tx('readwrite',s=>s.delete(i)).catch(()=>{})}for(const t of mus.filter(t=>neuf(t.id))){mus.splice(mus.indexOf(t),1);await tx('readwrite',s=>s.delete(t.id),'m').catch(()=>{})}
 F.blobs.clear();F.tampon.clear();F.bruts.clear();F.cours.clear();F.piste=null;F.charge=F.att=false;F.sacs={};
 st=avant;relier();for(const p of pads.values())p.nom=st.noms[p.id]||p.nom0;toutArch=false;essai=null;document.body.classList.remove('robot');garderLogos();ecrire();try{localStorage.removeItem('sb1v')}catch(e){}
 removeEventListener('error',err);removeEventListener('unhandledrejection',err);document.removeEventListener('visibilitychange',garde);dit.disconnect();if(R.quitte)R.infos.unshift('Vous avez quitté la page pendant l\'essai : le robot a attendu votre retour.'+(nbKo()?' Recommencez en restant sur la page pour être sûr.':''));$('msg').hidden=true;$('robot').hidden=true;document.body.append($('robot'));R.an.disconnect();B.casque.disconnect(R.an);
 majCurseurs();volumes(true);majFx();majReglages();mode(st.mode,true);dessiner();dessinerFond();PC?.couper?.(false);PC?.touches();scrollTo(0,y);veille?.release?.().catch(()=>{});
 B.fin.gain.setValueAtTime(1,ac.currentTime+.15);rapport();if(!R.stop)notes();if(reprendre&&actif()){F.joue=true;if(ici)jouerPiste(ici[0],.4,false,ici[1]);ambiances();majFond()}return R
}
// Trois notes, pour savoir si on entend vraiment
function notes(){demarrer();const t=ac.currentTime+.25;[523,659,784].forEach((f,i)=>{const o=ac.createOscillator(),g=gain();o.frequency.value=f;g.gain.setValueAtTime(0,t+i*.22);g.gain.linearRampToValueAtTime(.3,t+i*.22+.02);g.gain.exponentialRampToValueAtTime(.001,t+i*.22+.4);o.connect(g).connect(B.casque);o.start(t+i*.22);o.stop(t+i*.22+.45)})}
function rapport(){
 const ko=nbKo(),med=[...R.ms].sort((a,b)=>a-b)[R.ms.length>>1]||0,mn=(performance.now()-R.t0)/1000;R.fin={n:R.n,ko,med,s:mn};
 $('ve-a').hidden=true;$('ve-r').hidden=false;$('ve-c').hidden=true;$('ve-q').hidden=R.stop;$('ve-r').classList.toggle('ko',ko>0);
 $('ve-h').textContent=R.stop?'Vérification arrêtée. '+R.n+' points vérifiés, '+(ko?ko+' à voir.':'tous bons.'):ko?ko+(ko>1?' points à voir':' point à voir')+' sur '+R.n+'.':'Tout marche : '+R.n+' points vérifiés, aucun problème.';
 $('ve-l').replaceChildren(...Object.entries(R.g).sort((a,b)=>!!b[1].ko.length-!!a[1].ko.length).map(([n,g])=>el('li',{class:g.ko.length?'ko':'ok'},el('span',{},n,el('small',{txt:g.ko.length?g.ko.slice(0,6).join(' ; ')+(g.ko.length>6?' ; et '+(g.ko.length-6)+' autres':''):g.n+(g.n>1?' points vérifiés':' point vérifié')})))));
 $('ve-i').textContent=[(R.hors?'La connexion Internet a manqué : '+(R.sautes?R.sautes+' sons pas encore téléchargés n\'ont pas été essayés. ':'une partie n\'a pas pu être essayée. '):'')+'Durée : '+Math.round(mn)+' s.','Réponse habituelle d\'un bouton : '+Math.max(1,Math.round(med))+' ms.',...R.infos].join(' ');ouvrir('d-ver')
}
const texteRapport=()=>['Ma soundboard 2.5.1 '+(PC?'pour Windows':'(version lien)')+', vérification',$('ve-h').textContent,...Object.entries(R.g).map(([n,g])=>(g.ko.length?'✗ ':'✓ ')+n+' : '+g.n+' points'+g.ko.map(k=>'\n   - '+k).join('')),$('ve-i').textContent,R.oreille?'Notes entendues : '+R.oreille+'.':'',navigator.userAgent].filter(Boolean).join('\n');
$('r-ver').onclick=()=>{
 $('d-reg').close();$('ve-a').hidden=false;$('ve-r').hidden=true;const reste=[...pads.values()].filter(p=>!p.arch&&!p.raw&&!p.la&&p.src?.includes('#')).reduce((s,p)=>{const [a,z]=bouts(p.src);return s+z-a},0);
 $('ve-d').textContent=PC?'Environ deux minutes : tous les sons sont essayés un par un. Vous n\'entendrez presque rien : une note pour essayer l\'enregistrement, puis trois notes à la fin. Faites-le en dehors d\'un appel.':'Deux à trois minutes, et environ '+Math.round(reste/1e6+14)+' Mo de données : plutôt en Wi-Fi. Restez sur cette page. Vous n\'entendrez rien pendant l\'essai, sauf trois notes à la fin.';ouvrir('d-ver')
};
$('ve-ok').onclick=()=>lancer();$('ro-s').onclick=()=>{if(R)R.stop=true};$('ve-re').onclick=notes;
$('ve-oui').onclick=()=>{R.oreille='oui';$('ve-q').hidden=true;$('ve-c').hidden=false;$('ve-c').textContent='Parfait : le son arrive bien jusqu\'à vous.'};
$('ve-non').onclick=()=>{R.oreille='non';$('ve-c').hidden=false;$('ve-c').textContent=PC?'Le son sort bien de l\'application. Vérifiez votre casque dans « Discord », en haut, puis le volume de Windows.':'Le son sort bien de la page, mais n\'arrive pas à vos oreilles. Montez le volume « Média » du téléphone pendant que les notes jouent, enlevez le mode silencieux, et vérifiez qu\'un appareil Bluetooth n\'est pas connecté.'};
$('ve-cp').onclick=async()=>{try{await navigator.clipboard.writeText(texteRapport());dire('Rapport copié. Vous pouvez me l\'envoyer.')}catch(e){$('ve-x').hidden=false;$('ve-x').value=texteRapport();$('ve-x').select();dire('Copiez le texte affiché.')}};
window.__verif={lancer,etapes:ETAPES,get r(){return R},texte:texteRapport};
})()
