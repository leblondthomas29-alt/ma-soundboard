// Premier lancement, un site refuse une partie des sons parce qu'on va vite : ils sont redemandés plus doucement, sans relancer l'application
const {lancer,z,URLS}=require('./commun.js');let ko=0;const v=(n,ok,x='')=>{if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+n+(x!==''?'  '+(typeof x==='string'?x:JSON.stringify(x)):''))};
const vus=new Map();let refus=0;
lancer('reprise',async({J})=>{
 const m=()=>J(`[...pads.values()].filter(p=>/^https/.test(p.src||'')&&!p.arch&&!p.la&&!p.raw).length`);await z(1200);const a=await m();v('des sons sont refusés au premier passage',refus>20&&a>0,{refus,manquent:a});
 for(let i=0;i<40&&await m();i++)await z(500);v('ils arrivent tout seuls ensuite',await m()===0,{manquent:await m(),refus});v('message final',/Tous les sons sont prêts/.test(await J(`$('mt').textContent`)),await J(`$('mt').textContent`));
 const r=await J(`(async()=>{const l=[...pads.values()].filter(p=>/^https/.test(p.src||'')&&!p.arch);let bons=0;for(const p of l.filter((_,i)=>i%9===0)){await charger(p);if(p.buf.duration>.1)bons++}return[l.length,bons]})()`);v('et ils se lisent',r[1]>=20,r);console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON')
},{max:60000,autres:h=>{if(!URLS.has(h))return null;const n=(vus.get(h)||0)+1;vus.set(h,n);if([...h].reduce((s,c)=>s+c.charCodeAt(0),0)%7===0&&n===1){refus++;return new Response('',{status:429})}return null}});
