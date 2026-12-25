// Application : les sons qui commencent doucement, mesurés jusqu'au bout. NOMS=nom|nom
const {lancer,z}=require('./commun.js');
lancer('doux',async({J})=>{await J(`$('mute').click();1`);await z(1500);
 console.log(await J(`(async l=>{const R=[];st.svol=st.vol=st.cv=100;volumes();niveaux();for(const n of l){const p=[...pads.values()].find(p=>norm(p.nom).replace(/\\s/g,' ')===norm(n));await charger(p);const [a,b]=partie(p);await jouer(p);const m=[0,0];let d=0,t0=performance.now();while(voix.length&&performance.now()-t0<12000){await w(25);m[0]=Math.max(m[0],force(0));m[1]=Math.max(m[1],force(1));if(!d&&m[0]>.02)d=performance.now()-t0}arreterSons();await w(150);R.push((m[0]>.05&&m[1]>.05?'OK    ':'ÉCHEC ')+n+' : '+(b-a).toFixed(1)+' s, casque '+m[0].toFixed(3)+', discord '+m[1].toFixed(3)+', on entend dès '+Math.round(d)+' ms')}return R.join('\\n')})(${JSON.stringify(process.env.NOMS.split('|'))})`))
},{max:60000});
