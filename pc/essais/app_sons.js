// Application : chaque son, musique (Opus) et ambiance, un par un, dans le casque ET vers Discord. QUOI=sons|mus|amb, I, N
const {lancer,z}=require('./commun.js'),{QUOI:q,I=0,N=1,MOTIF=''}=process.env;
lancer('sons-'+q+I,async({J})=>{
 await J(`$('mute').click();1`);await z(q==='sons'?1500:200);
 const r=JSON.parse(await J(`(async(q,i,n)=>{const R=[];st.svol=st.mvol=st.avol=st.vol=st.cv=100;st.viv=false;volumes();niveaux();const max=async(ms,m=[0,0])=>{for(let t=0;t<ms;t+=30){await w(30);m[0]=Math.max(m[0],force(0));m[1]=Math.max(m[1],force(1))}return m};
 if(q==='sons')for(const p of [...pads.values()].filter(p=>p.id.startsWith(${JSON.stringify(MOTIF)})).filter((_,k)=>k%n==i)){try{await charger(p)}catch(e){R.push(['KO',p.nom,e.message]);continue}await jouer(p);const m=await max(210);for(let k=0;k<9&&!(m[0]>.02&&m[1]>.02);k++)await max(90,m);R.push([m[0]>.02&&m[1]>.02?'ok':'KO',p.nom,m[0],m[1]]);arreterSons();await w(120)}
 if(q==='mus')for(const t of [...pistes.values()].filter((_,k)=>k%n==i)){F.joue=true;st.fond={hum:t.hum,amb:{}};await jouerPiste(t,.05);const p=F.pl[F.act],D=p.a.duration;let m=[0,0];for(const x of [2,D/2,D-9]){p.a.currentTime=x;await max(240,m)}R.push([m[0]>.02&&m[1]>.02&&Math.abs(D-t.d)<.6?'ok':'KO',t.nom,...m,D,t.d]);arreterMusique(.05);await w(170)}
 if(q==='amb')for(const a of [...ambs.values()].filter((_,k)=>k%n==i)){F.joue=true;st.fond={hum:'',amb:{[a.id]:100}};ambiances();for(let k=0;k<80&&!F.amb.get(a.id)?.s;k++)await w(40);await w(700);const m=await max(1200),x=F.amb.get(a.id);R.push([m[0]>.005&&m[1]>.005&&x?.s?.buffer.duration>=a.d+.9?'ok':'KO',a.nom,...m,x?.s?.buffer.duration,a.d]);st.fond={};ambiances();eteindre(a.id,.05);await w(120)}
 return JSON.stringify(R)})('${q}',${I},${N})`));
 for(const x of r)if(x[0]!=='ok')console.log(q,...x);console.log(q,I,':',r.filter(x=>x[0]==='ok').length+'/'+r.length,'casque min',Math.min(...r.map(x=>x[2])).toFixed(3),'discord min',Math.min(...r.map(x=>x[3])).toFixed(3))
},{max:85000});
