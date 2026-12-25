// Ce qu'on ressent : du doigt posé à la première réaction visible, puis à l'effet (son, pause, arrêt)
// node essais/mesure_doigt.js <dossier> [sortie.json] [partie 0-1]. Appui réel de 85 ms, téléphone ralenti 4 fois ; SOURIS=1 : à la souris, ordinateur ralenti 2 fois
const {chromium,devices}=require('playwright'),srv=require('./serveur.js'),fs=require('fs');
const [,,R='/home/user/soundboard',OUT='',PART='0']=process.argv,FOIS=+(process.env.FOIS||3),PC=!!process.env.SOURIS;
const INIT=()=>{
 let t0=0,b=null,mut=false,base='',vu=0,eff=0,b0='';
 const sig=()=>{const c=getComputedStyle(b);return c.transform+c.scale+c.backgroundColor+c.opacity},etat=()=>{try{return[F.joue,voix.length,st.mloop,F.piste?.id,[...document.querySelectorAll('dialog[open]')].map(d=>d.id),st.mode,st.cat,document.getElementById('menu').hidden,st.fav,st.ong,st.fx,st.rep,st.solo,st.duck,st.viv,F.amb.size,typeof lcat==='undefined'?'':lcat,JSON.stringify(st.icos||0)].join('|')}catch(e){return''}};
 addEventListener('pointerdown',e=>{t0=performance.now();b=e.target.closest('button,summary,.bouton,input')||e.target;base=sig();b0=etat();mut=false;vu=eff=0},{capture:true,passive:true});
 document.addEventListener('DOMContentLoaded',()=>{new MutationObserver(l=>{if(l.some(m=>m.type!=='attributes'||/^(class|hidden|open|aria-pressed|aria-selected|style|data-mode)$/.test(m.attributeName)))mut=true}).observe(document.documentElement,{attributes:true,childList:true,characterData:true,subtree:true})});
 // vu : la première image préparée après un changement ; elle arrive à l'écran à l'image suivante
 const f=()=>{if(t0){if(!vu&&(mut||b.isConnected&&sig()!==base))vu=performance.now()-t0+16;if(!eff&&etat()!==b0)eff=performance.now()-t0}requestAnimationFrame(f)};requestAnimationFrame(f);
 window.__lire=()=>[vu,eff]
};
const med=l=>l.length?[...l].sort((a,b)=>a-b)[l.length>>1]:null;
(async()=>{
 const {s,u}=await srv(R),b=await chromium.launch(),c=await b.newContext(PC?{viewport:{width:1280,height:900}}:{...devices['Pixel 7']}),p=await c.newPage(),res={};p.on('pageerror',e=>console.log('ERREUR',e.message));
 await p.addInitScript(INIT);await p.addInitScript(()=>{if(!localStorage.sb1)localStorage.setItem('sb1',JSON.stringify({v:2,mode:'sons',cat:'Tout'}))});await p.goto(u);await p.waitForTimeout(2000);const k=await c.newCDPSession(p);await k.send('Emulation.setCPUThrottlingRate',{rate:PC?2:4});
 const m=async(nom,sel,apres=350)=>{const l=(typeof sel==='string'?p.locator(sel):sel).first();await l.scrollIntoViewIfNeeded().catch(()=>{});await p.waitForTimeout(250);const x=await l.boundingBox();if(!x)return console.log('ABSENT',nom);const P={x:x.x+x.width/2,y:x.y+x.height/2};
  if(PC){await p.mouse.move(P.x,P.y);await p.waitForTimeout(150);await p.mouse.down();await p.waitForTimeout(85);await p.mouse.up()}else{await k.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[P]});await p.waitForTimeout(85);await k.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}await p.waitForTimeout(apres);const [v,e]=await p.evaluate(()=>__lire()),r=res[nom]||={v:[],e:[]};if(v)r.v.push(v);if(e)r.e.push(e)};
 const toucher=l=>PC?l.click():l.tap();
 const cat=n=>p.locator('#cats button',{hasText:new RegExp('^'+n+'$')}),ong=n=>p.locator('#f-ong button',{hasText:new RegExp('^'+n+'$')});
 const parts=[async()=>{for(let i=0;i<FOIS;i++){
   await m('Pad',p.locator('#pads .pad').nth(i*4+1),500);await m('Stop','#stop');await m('Son au hasard','#b-has',500);await m('Stop','#stop');await m('Cœur d\'un pad',p.locator('#pads .cell .ht').nth(i*4));await m('Trois points',p.locator('#pads .cell .dt').nth(i*4+1));await m('Menu : favori','#menu button');
   for(const n of ['Kaamelott','Favoris','Mèmes','Tout'])await m('Catégorie '+n,cat(n),600);
   await m('Volumes','#b-vol');await m('Volumes : un effet',p.locator('#fx button').nth(i+1));await m('Fermer (croix)','#d-vol [data-ferme]');await m('Réglages','#b-reg');await m('Réglages : un choix',p.locator('#r-rep button').nth(i%3));await m('Réglages : un interrupteur',p.locator('#r-op button').nth(1));await m('Fermer (croix)','#d-reg [data-ferme]')}},
  async()=>{for(let i=0;i<FOIS;i++){
   await m('Onglet Musique de fond','#t-fond');await toucher(ong('Scènes'));await m('Une scène',p.locator('.tuile').nth(i),900);await m('Pause','#f-pp',500);await m('Lecture','#f-pp',500);await m('Morceau suivant','#f-sv',800);
   await m('Titre en cours','#f-titre');await m('En cours : répéter','#e-re');await m('Fermer (croix)','#d-cours [data-ferme]');
   await m('Onglet Musiques',ong('Musiques'));await m('Une musique',p.locator('.hum .tuile').nth(i*2+1),900);await m('Un morceau',p.locator('details[open] .pi').nth(i+1),900);await m('Onglet Ambiances',ong('Ambiances'));await m('Une ambiance',p.locator('.am>button:first-child').nth(i),700);await m('Cœur d\'une ambiance',p.locator('.am .ht').nth(i));await m('Stop (musique)','#stop',500);await m('Onglet Soundboard','#t-sons');
   await toucher(p.locator('#pads .cell .dt').nth(i+2));await m('Menu : régler le son','#menu button >> nth=1',700);await m('Régler : favori','#s-f');await m('Régler : écouter','#s-j',500);await m('Fermer (croix)','#d-son [data-ferme]');
   await toucher(p.locator('#pads .cell .dt').nth(i+5));await m('Menu : changer le logo','#menu button >> nth=2',1200);await m('Logos : catégorie',p.locator('#l-cats button').nth(i+3),500);await m('Logos : choisir',p.locator('.lo').nth(4+i));await m('Logos : C\'est bon','#l-ok',500)}}];
 try{await parts[+PART]()}catch(e){console.log('ARRÊT',e.message.split('\n').slice(0,8).join(' | '))}
 const T=Object.entries(res).map(([n,r])=>[n,Math.round(med(r.v)),r.e.length?Math.round(med(r.e)):null,r.v.length]);if(OUT)fs.writeFileSync(OUT,JSON.stringify(T));for(const t of T)console.log(String(t[1]).padStart(5),String(t[2]??'').padStart(5),'  ',t[0],'('+t[3]+')');
 await b.close();s.close()})()
