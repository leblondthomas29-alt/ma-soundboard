// Outils communs aux essais : lance l'application avec un casque, un micro et un câble simulés
const {app,BrowserWindow,session}=require('electron'),fs=require('fs'),vm=require('vm'),path=require('path');
const S=(process.platform==='win32'?'Z:':'')+'/tmp/claude-0/s/030500048425/scratchpad/',lire=f=>vm.runInNewContext(fs.readFileSync(f,'utf8')+';DATA');
exports.S=S;exports.z=t=>new Promise(r=>setTimeout(r,t));
exports.PCD=lire('/home/user/soundboard-pc/app/donnees.js');exports.WEBD=lire('/home/user/soundboard-pc/src/donnees_web.js');
// Depuis la 2.5, l'application a tous ses sons. Les versions d'avant les téléchargeaient : pour les essais qui en partent, voici chaque adresse et son fichier d'origine
const URLS=new Map();try{for(const [i,[,u]] of Object.entries(JSON.parse(fs.readFileSync(S+'v25/orig.json'))))URLS.set(new URL(u).href,S+'v25/orig/'+i.replace(/[^\w-]/g,'_')+'.mp3');
 for(const l of fs.readFileSync('/home/user/soundboard-pc/outils/cultes.txt','utf8').split('\n')){const x=l.split('|');if(x.length>4)URLS.set(new URL('https://www.myinstants.com/media/sounds/'+x[4]+'.mp3').href,S+'mem/tmp/m-'+x[0]+'.mp3')}}catch{}
const demandes=exports.demandes=[];   // tout ce que l'application a demandé à Internet
exports.URLS=URLS;
exports.lancer=(nom,f,{sansNet=false,cable=true,defaut='',max=75000,dossier,autres=()=>null,moteur=false}={})=>{
 const U=dossier||S+'u-'+nom+'-'+process.pid+'-'+Date.now();app.commandLine.appendSwitch('use-fake-device-for-media-stream');app.setPath('userData',path.normalize(U));
 const fin=c=>{try{if(!dossier)fs.rmSync(U,{recursive:true,force:true})}catch{}app.exit(c)};
 process.on('unhandledRejection',e=>{console.log('REJET',e);fin(1)});setTimeout(()=>{console.log('TROP LONG');fin(1)},max);
 app.whenReady().then(()=>session.defaultSession.protocol.handle('https',async r=>{const h=new URL(r.url).href;demandes.push(h);const a=await autres(h);if(a)return a;if(sansNet)return Response.error();const l=URLS.get(h);return l?new Response(fs.readFileSync(l)):new Response('',{status:404})}));
 require(process.env.APP||'/home/user/soundboard-pc/app/main.js');
 app.whenReady().then(async()=>{const w=BrowserWindow.getAllWindows()[0],c=w.webContents,J=s=>c.executeJavaScript(s,true),D=(m,p)=>c.debugger.sendCommand(m,p);
  c.on('console-message',e=>{if(!/Autofill|GPU|gpu|content-visibility/.test(e.message)&&!(moteur&&/AudioContext encountered an error/.test(e.message)))console.log('CONSOLE',e.message,e.sourceId?.split('/').pop(),e.lineNumber)});c.on('render-process-gone',(e,d)=>{console.log('PLANTAGE',d.reason);fin(1)});
  c.debugger.attach();await D('Page.enable');await D('Page.addScriptToEvaluateOnNewDocument',{source:`
  window.__cable=${!!cable};const N={'Fake Audio Output 2':'Casque (Logitech)','Fake Audio Input 2':'Micro (Logitech)',get 'Fake Audio Output 1'(){return __cable?'CABLE Input (VB-Audio Virtual Cable)':'Haut-parleurs'},get 'Fake Audio Input 1'(){return __cable?'CABLE Output (VB-Audio Virtual Cable)':'Autre micro'}};
  const E=navigator.mediaDevices.enumerateDevices.bind(navigator.mediaDevices);navigator.mediaDevices.enumerateDevices=async()=>{const l=(await E()).map(d=>({deviceId:d.deviceId,kind:d.kind,label:N[d.label]||d.label}));const f=window.__defaut??${JSON.stringify(defaut)};return f?[{deviceId:'default',kind:'audiooutput',label:'Par défaut - '+f},...l.filter(d=>d.deviceId!=='default'||d.kind!=='audiooutput')]:l};
  if(${+(process.env.HZ??48000)}){const O=AudioContext;window.AudioContext=class extends O{constructor(o={}){super({...o,sampleRate:o.sampleRate||${+(process.env.HZ??48000)}})}}}   // comme un vrai PC
  window.taps=[];const C=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d===this.context.destination&&this.context instanceof AudioContext){const n=this.context.createAnalyser();n.fftSize=4096;C.call(this,n);taps.push(n);n.ctx=this.context}return C.call(this,d,...a)};
  // Le vrai trajet du câble : ce qui sort par D.bout ressort de « CABLE Output ». __muet : le son part ailleurs, comme sur un vrai Windows après un changement de sortie
  const G=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);navigator.mediaDevices.getUserMedia=async c=>{const id=c?.audio?.deviceId?.exact,d=id&&(await navigator.mediaDevices.enumerateDevices()).find(d=>d.kind==='audioinput'&&d.deviceId===id);if(!d||!/CABLE Output|VB-Audio/.test(d.label))return G(c);const m=D.dc.createMediaStreamDestination();if(!window.__muet)D.bout.connect(m);return m.stream};
  window.force=k=>{let m=0;for(const n of taps.filter(t=>(t.ctx===window.__dc)===(k===1))){const b=new Float32Array(n.fftSize);n.getFloatTimeDomainData(b);m+=b.reduce((s,v)=>s+v*v,0)/b.length}return Math.sqrt(m)};
  window.w=t=>new Promise(r=>setTimeout(r,t));`});
  c.reload();await exports.z(2500);await J('window.__dc=D.dc;1');
  try{await f({w,c,J,D,fin})}catch(e){console.log('ERREUR',e);return fin(1)}fin(0)})
};
exports.image=async(w,f)=>fs.writeFileSync(S+'t2/'+f+'.png',(await w.webContents.capturePage()).toPNG());
