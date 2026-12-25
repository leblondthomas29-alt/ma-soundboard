// Le robot voit-il vraiment les pannes ? On casse une chose à la fois, il doit la trouver, et ne rien signaler d'autre
const {chromium,devices}=require('playwright'),srv=require('./serveur.js'),fs=require('fs');const R=process.argv[2]||'/home/user/soundboard';let ko=0;
const wavVide=()=>{const b=Buffer.alloc(44+22050*2);b.write('RIFF',0);b.writeUInt32LE(36+44100,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(22050,24);b.writeUInt32LE(44100,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(44100,40);return b};
const D=require('vm').runInNewContext(fs.readFileSync(R+'/donnees.js','utf8')+';DATA'),MUS=D.pistes?.[0]||null;
const CAS=[
 ['bouton Stop débranché',['Boutons de la Soundboard'],p=>p.evaluate(()=>{$('stop').onclick=null}),/Stop : aucun effet/],
 ['un cœur qui ne répond plus',['Pads'],p=>p.evaluate(()=>{const c=pads.get('b-bq-fanfare').cel;c.ht.addEventListener('click',e=>e.stopImmediatePropagation(),true)}),/Cœur de « .* : aucun effet/],
 ['un pad caché par autre chose',['Pads'],p=>p.evaluate(()=>{const v=document.createElement('div');v.id='voile';v.style.cssText='position:absolute;inset:0;z-index:9;background:#f00';pads.get('b-bq-fanfare').cel.pad.parentNode.append(v)}),/caché par #voile/],
 ['un son vide',['Pads'],p=>p.evaluate(b=>{const x=pads.get('b-bq-fanfare');x.raw=Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer;x.buf=x.att=null;x.a=x.z=0},wavVide().toString('base64')),/le fichier est vide/],
 ['un fichier de son absent du site',['Pads'],async p=>{await p.route('**/lots/20-*.mp3*',r=>r.fulfill({status:404,body:''}))},/n'est pas encore téléchargé|existe plus|ne se charge/],
 ['le moteur n\'envoie plus de son',['Moteur du son'],p=>p.evaluate(()=>{monter();B.mix.disconnect()}),/Le son sort bien du moteur : aucun signal/],
 ['pause qui ne coupe pas',['Lecteur de musique'],p=>p.evaluate(()=>{HTMLMediaElement.prototype.pause=function(){}}),/Pause.*aucun effet/],
 ['une musique abîmée',['Musiques'],async p=>{await p.route('**/kings-feast*',r=>r.fulfill({status:200,contentType:'audio/mpeg',body:Buffer.alloc(60000,65)}))},/Le festin du roi/],
 ['une erreur dans un bouton',['Volumes et effets'],p=>p.evaluate(()=>{$('b-vol').addEventListener('click',()=>{throw Error('panne exprès')})}),/panne exprès/],
 ['mémoire de l\'appareil refusée',['Cet appareil'],p=>p.evaluate(()=>{IDBObjectStore.prototype.put=function(){throw Error('non')}}),/sons ajoutés seront perdus/],
 ['curseur débranché',['Volumes et effets'],p=>p.evaluate(()=>{$('v-m').addEventListener('input',e=>e.stopImmediatePropagation(),true)}),/Volume : Musique : aucun effet/],
 ['scène muette',['Scènes'],p=>p.evaluate(()=>{monter();B.duck.disconnect()}),/on l'entend : aucun son ne sort/]];
(async()=>{const {s,u}=await srv(R),b=await chromium.launch({args:['--autoplay-policy=user-gesture-required']}),L=CAS.slice(),t0=Date.now();
 await Promise.all([0,1,2,3].map(async()=>{for(let c;c=L.shift();){const [n,et,casser,att]=c,x=await b.newContext({...devices['Pixel 7'],serviceWorkers:'block'}),p=await x.newPage();p.setDefaultTimeout(8000);let l='';
  try{await p.goto(u);await p.waitForTimeout(1500);await p.tap('#t-sons');await casser(p);await p.evaluate(e=>{__verif.lancer(e)},et);const t=Date.now();while(Date.now()-t<45000&&!await p.evaluate(()=>!!__verif.r?.fin)){await p.waitForTimeout(300);if(Date.now()-t>20000)await p.evaluate(()=>{__verif.r.stop=true})}
   const r=await p.evaluate(()=>({n:__verif.r.n,ko:Object.values(__verif.r.g).flatMap(g=>g.ko).map(k=>k.replace(/[\u00a0\u202f]/g,' ')),h:$('ve-h').textContent})),ok=r.ko.some(k=>att.test(k));if(!ok)ko++;l=(ok?'OK    ':'ÉCHEC ')+n+' → '+r.h+'  '+r.ko.slice(0,3).join(' ; ').slice(0,230)}catch(e){ko++;l='ÉCHEC '+n+' '+e.message.slice(0,300)}console.log(l);await x.close()}}));
 console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON','en',Math.round((Date.now()-t0)/1000),'s');await b.close();s.close()})()
