// Lanceur : ouvre la version la plus récente, celle de l'installation ou une mise à jour rangée dans les données de l'application (dossier « maj »).
// Il reste toujours celui de l'installation, jamais celui d'une mise à jour : il doit rester simple, et revenir seul en arrière si une mise à jour ne marche pas.
// Ce que les mises à jour attendent de lui, à ne pas changer : globalThis.lanceur, le message « pret » envoyé par la page quand tout est affiché, et liste.json (l'empreinte de chaque fichier)
const {app,ipcMain}=require('electron'),fs=require('fs'),path=require('path'),{createHash}=require('crypto');
const BASE=require('./package.json').version;
if(!app.requestSingleInstanceLock())app.quit();else{
 const D=path.join(app.getPath('userData'),'maj'),E=path.join(D,'etat.json'),VERSION=/^\d+\.\d+\.\d+$/;
 const apres=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number),i=[0,1,2].find(i=>x[i]!==y[i]);return i!==undefined&&x[i]>y[i]};
 let etat={};try{etat=JSON.parse(fs.readFileSync(E,'utf8'))||{}}catch{}
 const garder=()=>{try{fs.mkdirSync(D,{recursive:true});fs.writeFileSync(E+'.tmp',JSON.stringify(etat));fs.renameSync(E+'.tmp',E)}catch{}};
 const refuser=(v,retour)=>{etat.non=[...new Set([...(etat.non||[]),v])].slice(-20);delete etat.essais;if(retour)etat.retour=v;garder()};
 const entiere=d=>{try{const l=Object.entries(JSON.parse(fs.readFileSync(path.join(d,'liste.json'),'utf8')));return l.some(([f])=>f==='main.js')&&l.every(([f,h])=>createHash('sha256').update(fs.readFileSync(path.join(d,f))).digest('hex')===h)}catch{return false}};
 // Une version écartée est aussi notée dans la commande qui relance : même si le disque refuse d'écrire, on ne tourne pas en rond
 const hors=process.argv.filter(a=>a.startsWith('--sans-maj=')).map(a=>a.slice(11));
 const liste=()=>{try{return fs.readdirSync(D).filter(v=>VERSION.test(v)&&apres(v,BASE)).sort((a,b)=>apres(a,b)?-1:1)}catch{return[]}};
 let v=BASE,dos=__dirname;
 for(const x of liste()){
  if(hors.includes(x)||etat.non?.includes(x))continue;
  const d=path.join(D,x);if(!entiere(d)){try{fs.rmSync(d,{recursive:true,force:true})}catch{}continue}   // abîmée : elle sera téléchargée de nouveau
  if(etat.ok!==x){const n=etat.essais?.v===x?etat.essais.n+1:1;if(n>3){refuser(x,true);continue}etat.essais={v:x,n};garder()}
  v=x;dos=d;break}
 globalThis.lanceur={base:__dirname,BASE,v,dossier:D,apres,refuser,etat:()=>etat,pardonner(x){etat.non=(etat.non||[]).filter(y=>y!==x);garder()},retour(){const r=etat.retour||'';if(r){delete etat.retour;garder()}return r}};
 // Une nouvelle version a 40 secondes pour s'afficher, sinon on rouvre celle d'avant
 let sure=v===BASE||etat.ok===v,h;
 const rate=()=>{if(sure)return;sure=true;refuser(v,true);app.relaunch({args:[...process.argv.slice(1),'--sans-maj='+v]});app.exit(1)};
 if(!sure){process.on('uncaughtException',rate);app.on('render-process-gone',rate);app.whenReady().then(()=>h=setTimeout(rate,40000))}
 ipcMain.once('pret',()=>{
  clearTimeout(h);if(!sure){sure=true;process.off('uncaughtException',rate);app.off('render-process-gone',rate);etat.ok=v;delete etat.essais;garder()}
  // On garde la version ouverte, celle d'avant, et une plus récente qui attend son tour
  const l=liste(),i=l.indexOf(v),utiles=new Set(i<0?l:l.slice(0,i+2));try{for(const x of fs.readdirSync(D))if(VERSION.test(x)&&!utiles.has(x)||x.startsWith('tmp-'))fs.rm(path.join(D,x),{recursive:true,force:true},()=>{})}catch{}});
 try{require(path.join(dos,'main.js'))}catch(e){if(v===BASE)throw e;rate()}
}
