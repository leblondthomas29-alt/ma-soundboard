// Connexion à Discord, côté Windows : installer VB-CABLE depuis son site officiel, garder le casque par défaut, savoir quel micro Discord écoute.
// Tout passe par audio.ps1, un petit fichier lisible rangé à côté de l'application
const {app,shell}=require('electron'),cp=require('child_process'),fs=require('fs'),path=require('path');
const PAGE='https://vb-audio.com/Cable/',PAQUET=/https:\/\/download\.vb-audio\.com\/Download_CABLE\/VBCABLE_Driver_Pack(\d+)\.zip/g,CONNU='https://download.vb-audio.com/Download_CABLE/VBCABLE_Driver_Pack46.zip';
const SYS=path.join(process.env.SystemRoot||'C:\\Windows','System32'),PS=path.join(SYS,'WindowsPowerShell','v1.0','powershell.exe');
const script=()=>__dirname.includes('app.asar')?path.join(process.resourcesPath,'audio.ps1'):path.join(__dirname,'audio.ps1');   // PowerShell ne sait pas lire dans l'archive de l'application
// PowerShell 7 laisse derrière lui un réglage (PSModulePath) qui empêche celui de Windows de contrôler les signatures : on l'enlève
const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>k.toLowerCase()!=='psmodulepath'));
// Chaque réponse est une ligne JSON
function lancer(args,ligne){
 const p=cp.spawn(PS,['-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',script(),...args],{windowsHide:true,env,stdio:['ignore','pipe','ignore']});let t='';
 p.stdout.setEncoding('utf8');p.stdout.on('data',d=>{t+=d;for(let i;(i=t.indexOf('\n'))>=0;){const l=t.slice(0,i).trim();t=t.slice(i+1);if(l)try{ligne(JSON.parse(l))}catch{}}});return p}
const demander=(args,ms)=>new Promise((ok,no)=>{let r=null;const p=lancer(args,x=>r=x),h=setTimeout(()=>{p.kill();no(Error('Windows ne répond pas'))},ms);
 p.on('error',()=>{clearTimeout(h);no(Error('Windows ne répond pas'))});p.on('close',()=>{clearTimeout(h);r?ok(r):no(Error('Windows ne répond pas'))})});

module.exports=({get,envoyer,fenetre:hwnd})=>{
 let encours=null,veille=null;
 async function installer({fenetre}={}){
  const dos=await fs.promises.mkdtemp(path.join(app.getPath('temp'),'ma-soundboard-cable-'));
  try{
   envoyer('etape','telecharger');
   let u=CONNU;try{const l=[...(await get(PAGE,4e6,15000)).toString().matchAll(PAQUET)].sort((a,b)=>b[1]-a[1]);if(l[0])u=l[0][0]}catch{}
   const zip=path.join(dos,'cable.zip');await fs.promises.writeFile(zip,await get(u,60e6,60000));
   await new Promise((ok,no)=>cp.execFile(path.join(SYS,'tar.exe'),['-xf',zip,'-C',dos],{windowsHide:true,timeout:30000},e=>e?no(Error('le fichier de VB-CABLE est illisible')):ok()));
   const exe=path.join(dos,'VBCABLE_Setup_x64.exe');if(!fs.existsSync(exe))throw Error('le fichier de VB-CABLE a changé');
   envoyer('etape',fenetre?'fenetre':'accord');
   return await demander(['-Faire','installer','-Fichier',exe,'-Fenetre',hwnd(),...(fenetre?['-Visible']:[])],330000)
  }finally{fs.promises.rm(dos,{recursive:true,force:true,maxRetries:4}).catch(()=>{})}
 }
 return{
  installer:o=>encours||=installer(o).finally(()=>encours=null),   // une seule installation à la fois
  // Pendant que la fenêtre Discord est ouverte : quels programmes écoutent quel micro
  ecoute(on){
   if(!on){veille?.kill();veille=null;return 1}if(veille)return 1;
   const v=veille=lancer(['-Faire','surveiller','-Parent',String(process.pid)],x=>{if(veille===v)envoyer('ecoute',x)}),fin=()=>{if(veille===v)veille=null};v.on('error',fin);v.on('close',fin);return 1},
  defaut:o=>demander(['-Faire','defaut',...(o?.sortie?['-Sortie',String(o.sortie)]:[]),...(o?.micro?['-Entree',String(o.micro)]:[])],20000).then(r=>{if(!r.ok)throw Error('refusé');return 1}),
  // Ouvre Discord sur la page « Voix et vidéo ». Si cette adresse change un jour, Discord s'ouvre quand même
  async discord(){if(!app.getApplicationNameForProtocol('discord://'))return{absent:true};await shell.openExternal('discord://-/settings/voice');return{absent:false}}
 }
};
