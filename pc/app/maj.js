// Mises à jour : cherche la dernière version dans l'espace public de l'application, la télécharge, la contrôle et la range à côté. Le lanceur l'ouvre au démarrage suivant
const {app,net}=require('electron'),fs=require('fs'),path=require('path'),{createHash}=require('crypto'),{ouvrir}=require('./colis');
const ICI='https://raw.githubusercontent.com/leblondthomas29-alt/ma-soundboard-maj/main/';
module.exports=({L,dire})=>{
 const V=L.v;let x={e:'',v:''},encours=null;
 const pose=o=>{x={...x,...o};dire(etat())};
 const notes=d=>{try{const v=JSON.parse(fs.readFileSync(path.join(d,'package.json'),'utf8')).version;return JSON.parse(fs.readFileSync(path.join(d,'nouveautes.json'),'utf8'))[v]||[]}catch{return[]}};
 const etat=()=>({...x,ici:V,avant:V!==L.BASE,notes:notes(x.e==='prete'?path.join(L.dossier,x.v):__dirname)});
 async function lire(u,max,suivi){
  const c=new AbortController();let h;const veille=()=>{clearTimeout(h);h=setTimeout(()=>c.abort(Error('timeout')),20000)};veille();
  try{const r=await net.fetch(u,{signal:c.signal,cache:'no-store'});if(!r.ok)throw Error(r.status===404?'rien':'HTTP '+r.status);
   const l=[];let n=0;for await(const b of r.body){veille();n+=b.length;if(n>max)throw Error('le fichier est trop lourd');l.push(b);suivi?.(n)}return Buffer.concat(l)}finally{clearTimeout(h)}}
 // Tout est écrit dans un dossier provisoire, qui prend son vrai nom à la fin : une copie coupée en route ne compte pas
 async function ranger(b){
  const {v,fichiers}=ouvrir(b);if(!L.dossier)throw Error('cette copie ne peut pas se mettre à jour');if(!L.apres(v,V))return pose({e:'ajour',v:''});
  const t=path.join(L.dossier,'tmp-'+Date.now()),d=path.join(L.dossier,v),l={};
  try{for(const [f,c] of Object.entries(fichiers)){const p=path.join(t,f);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,c);l[f]=createHash('sha256').update(c).digest('hex')}
   fs.writeFileSync(path.join(t,'liste.json'),JSON.stringify(l));fs.rmSync(d,{recursive:true,force:true,maxRetries:5,retryDelay:200});
   // Sous Windows, un antivirus qui lit les nouveaux fichiers empêche de renommer leur dossier : on attend qu'il ait fini
   for(let i=0;;i++)try{fs.renameSync(t,d);break}catch(e){if(i>39||!/EPERM|EACCES|EBUSY/.test(e.code))throw e;await new Promise(r=>setTimeout(r,250))}}catch(e){fs.rmSync(t,{recursive:true,force:true});throw Error(e.code==='ENOSPC'?'il n\'y a plus de place sur le disque':'le fichier n\'a pas pu être rangé ('+(e.code||e.message)+')')}
  L.pardonner(v);pose({e:'prete',v})}
 async function chercher(auto){
  if(x.e==='prete')return;pose({e:'cherche'});
  try{
   const m=JSON.parse((await lire(ICI+'maj.json',1e5)).toString());if(!/^\d+\.\d+\.\d+$/.test(m.v)||!/^[\w.-]+$/.test(m.f))throw Error('réponse inconnue');
   if(!L.apres(m.v,V))return pose({e:'ajour',v:''});
   if(L.apres(m.base||'0.0.0',L.BASE))return pose({e:'grande',v:m.v});
   if(auto&&L.etat().non?.includes(m.v))return pose({e:'ecartee',v:m.v});   // elle n'a pas marché ici : on ne la reprend que si on le demande
   if(!fs.existsSync(path.join(L.dossier,m.v,'liste.json'))||L.etat().non?.includes(m.v)){
    let vu=-1;pose({e:'charge',v:m.v,pct:0});const b=await lire(ICI+m.f,2e8,n=>{const p=Math.min(99,Math.floor(n/m.n*100));if(p>=vu+5){vu=p;pose({pct:p})}});if(b.length!==m.n)throw Error('le fichier est abîmé');await ranger(b)
   }else pose({e:'prete',v:m.v})
  }catch(e){const t=String(e.message||e);pose({e:t==='rien'?'ajour':'err',v:'',err:/ERR_|fetch|abort|timeout|HTTP|JSON|réponse/i.test(t)?'':t})}}
 return{
  etat:()=>({...etat(),retour:L.retour()}),
  chercher:auto=>(encours||=chercher(!!auto).finally(()=>encours=null)).then(etat),
  async fichier(b){if(!(b instanceof Uint8Array))throw Error('ce fichier n\'est pas une mise à jour');await ranger(Buffer.from(b));return etat()},
  ouvrir(){app.relaunch();app.quit();return 1},
  revenir(){if(V===L.BASE)throw Error('il n\'y a pas d\'autre version');L.refuser(V);app.relaunch();app.quit();return 1}}
};
