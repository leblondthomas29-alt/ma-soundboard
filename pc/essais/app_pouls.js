// PART=0 : le casque, PART=1 : le câble. Le gardien du son : horloge figée, rebranchée, puis fenêtre rechargée (voir REMEDES dans src/pc.js)
const cp=require('child_process'),{EventEmitter}=require('events'),{PassThrough}=require('stream');
cp.spawn=()=>{const p=new EventEmitter();p.stdout=new PassThrough();p.kill=()=>setImmediate(()=>p.emit('close'));return p};
const {lancer,z}=require('./commun.js');let ko=0;const v=(n,ok,x='')=>{if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+n+(x!==''?'  '+(typeof x==='string'?x:JSON.stringify(x)):''))};
lancer('pouls',async({w,J})=>{
 await J(`document.querySelectorAll('dialog[open]').forEach(d=>d.close());1`);
 // Une horloge que l'on fige, et qui repart quand le bon remède arrive
 await J(`window.__fige=(c,remede)=>{const p=AudioContext.prototype,h=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'currentTime').get,x=h.call(c),l=[];let sans=false;const ok=()=>{delete c.currentTime};Object.defineProperty(c,'currentTime',{configurable:true,get:()=>x});
  c.resume=async()=>{l.push('réveil');if(remede==='réveil')ok();return p.resume.call(c)};c.suspend=async()=>{l.push('pause');if(remede==='pause')ok();return p.suspend.call(c)};
  c.setSinkId=async i=>{const n=i?.type==='none'?'sans':i===''?'défaut':'casque';l.push(n);if(remede==='rebrancher'&&n==='casque'&&sans)ok();if(remede==='défaut'&&(n==='défaut'))ok();sans=n==='sans';if(remede==='bloqué')return new Promise(()=>{});return p.setSinkId.call(c,i)};window.__l=l;return 1};window.__rend=c=>{delete c.currentTime;delete c.resume;delete c.suspend;delete c.setSinkId;return 1};1`);
 const avance=c=>J(`(async()=>{const a=${c}.currentTime;await new Promise(r=>setTimeout(r,250));return ${c}.currentTime-a>.1})()`);
 await z(3000);v('tout va bien : le gardien ne touche à rien',!await J(`D.soins`),await J(`D.soins||0`));
 const [c,n]=[['ac','casque'],['D.dc','câble']][+process.env.PART||0],fini=async max=>{const t=Date.now();let ok=false;while(Date.now()-t<max&&!(ok=await J(`!Object.getOwnPropertyDescriptor(${c},'currentTime')`)))await z(60);return ok&&Date.now()-t};
 for(const [r,max] of [['rebrancher',3500],['pause',9500]]){await J(`__fige(${c},'${r}')`);const d=await fini(max+2500);await z(400);v(n+' figé, remède « '+r+' »',d&&d<max&&await avance(c),d+' ms, '+await J('__l.join(" ")'));await J(`__rend(${c})`);await z(4200)}
 await J(`__fige(${c},'rebrancher');${c}.dispatchEvent(new Event('error'));1`);const d=await fini(4000);v('Windows signale la panne : réparée tout de suite',d&&d<1500,d+' ms');await J(`__rend(${c})`);await z(3600);
 await J(`jouer(visibles()[0]);1`);await z(400);v('un son joue encore après tout ça',await J(`voix.length>0`));
 // Rien ne marche : la fenêtre se recharge, une seule fois
 let n0=0;w.webContents.on('did-finish-load',()=>n0++);await J(`D.patience=1500;__fige(${c},'bloqué')`);for(let i=0;i<400&&!n0;i++)await z(100);await z(3500);v('en dernier recours, la fenêtre se recharge',n0===1);v('et le son repart',await J(`ac.state==='running'`)&&await avance('ac'));
 console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON')
},{max:80000,moteur:true});
