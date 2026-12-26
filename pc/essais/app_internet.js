// Avec les vrais sites : recherche MyInstants et Kaamelott, lien collé, page MyInstants
const {lancer,z,image}=require('./commun.js'),{execFile}=require('child_process');let ko=0,n=0;const v=(q,ok,x='')=>{if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+q+(x!==''?'  '+x:''))};
const autres=u=>/myinstants|githubusercontent|openverse|wikimedia|freesound|vb-audio/.test(u)?new Promise(ok=>execFile('curl',['-sf','-m','25',u],{encoding:'buffer',maxBuffer:5e7},(e,o)=>{n++;ok(new Response(e?'':o,{status:e?502:200}))})):new Response('',{status:503});
lancer('internet',async({w,c,J})=>{
 await z(2500);v('premier lancement : rien à télécharger',n===0,n+' fichiers demandés');
 await J(`$('mute').click();window.trouver=async t=>{chercher(t);for(let i=0;i<120&&(i<2||$('sm').textContent==='Recherche…');i++)await w(100);return $('sm').textContent+' || '+[...document.querySelectorAll('#res li>span')].slice(0,4).map(e=>e.childNodes[0].textContent+' · '+(e.children[0]?.textContent||'')).join(' / ')};1`);
 for(const q of ['fanfare','Christ cosmique','perceval graal']){const r=await J(`trouver(${JSON.stringify(q)})`);v('recherche « '+q+' »',+r.split(' ')[0]>5,r.slice(0,230))}
 const r=await J(`trouver('https://www.myinstants.com/en/instant/jaime-le-tennis-84892/?utm_source=copy&utm_medium=share')`);v('votre lien',/tennis/i.test(r)&&/^1 son/.test(r),r);await J(`document.querySelector('#res .or').click();1`);await z(2500);v('ajouté, et il joue',await J(`(async()=>{const p=[...pads.values()].at(-1);$('d-add').close();await jouer(p);let m=0;for(let i=0;i<20;i++){await w(40);m=Math.max(m,force(0))}arreterSons();return p.cat==='Mes sons'&&m>.05})()`),await J(`[...pads.values()].at(-1).nom`));
 console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON')
},{autres,max:88000});
