// Temps de réponse de chaque type de bouton : node essais/mesure.js <dossier> [sortie.json] [partie 0-3]
// calc = temps de calcul du navigateur pour cet appui, repos déduit ; ecran = de l'appui jusqu'à l'image suivante (mesure du navigateur) ; bloc = plus long blocage dans la demi-seconde ; son = de l'appui au départ du son
const {chromium,devices}=require('playwright'),srv=require('./serveur.js'),fs=require('fs');
const [,,R='/home/user/soundboard',OUT='',PART='']=process.argv,LENT=+(process.env.LENT||4),FOIS=+(process.env.FOIS||3);
const INIT=()=>{window.__ev=[];try{new PerformanceObserver(l=>{for(const e of l.getEntries())__ev.push([e.name,e.startTime,e.duration])}).observe({type:'event',durationThreshold:16,buffered:true})}catch(e){}
 window.__gap=0;let d=performance.now();const f=t=>{const n=performance.now();__gap=Math.max(__gap,n-d);d=n;requestAnimationFrame(f)};requestAnimationFrame(f);
 window.__son=0;const st=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.context instanceof AudioContext&&!__son)__son=performance.now();return st.apply(this,a)};
 window.__tap=0;for(const n of ['touchstart','mousedown'])addEventListener(n,()=>{if(!__tap)__tap=performance.now()},{capture:true,passive:true})};
const med=l=>l.length?[...l].sort((a,b)=>a-b)[l.length>>1]:null;
(async()=>{
 const {s,u}=await srv(R),b=await chromium.launch(),res={};
 const page=async(prep)=>{const c=await b.newContext({...devices['Pixel 7']}),p=await c.newPage();p.on('pageerror',e=>console.log('ERREUR',e.message));await p.addInitScript(INIT);if(prep)await p.addInitScript(prep);await p.goto(u);await p.waitForTimeout(1500);const k=p.k=await c.newCDPSession(p);await k.send('Performance.enable');await k.send('Emulation.setCPUThrottlingRate',{rate:LENT});
  p.cout=async()=>{const o=Object.fromEntries((await k.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));return o.TaskDuration*1000};const a=await p.cout();await p.waitForTimeout(1000);p.repos=(await p.cout()-a)/1000;return p};
 const PREP=()=>{if(!localStorage.sb1)localStorage.setItem('sb1',JSON.stringify({v:2,mode:'sons',cat:'Tout',fav:JSON.parse(window.__favs||'[]')}))};
 // une mesure : appui réel, puis lecture des trois temps
 const m=async(p,nom,sel,o={})=>{const r=(res[nom]||={ecran:[],bloc:[],son:[],calc:[]});const l=typeof sel==='string'?p.locator(sel).first():sel;await l.scrollIntoViewIfNeeded().catch(()=>{});await p.waitForTimeout(o.avant??250);
  await p.evaluate(()=>{__ev.length=0;__gap=0;__son=0;__tap=0});const c0=await p.cout(),d0=Date.now();if(o.touche)await p.keyboard.press(o.touche);else if(o.ecrire)await p.keyboard.type(o.ecrire);else await l.tap({timeout:4000});await p.waitForTimeout(o.apres??500);r.calc.push(Math.max(1,await p.cout()-c0-p.repos*(Date.now()-d0)));
  const x=await p.evaluate(()=>({e:Math.max(8,...__ev.filter(e=>/^(pointerdown|pointerup|touchstart|touchend|mousedown|mouseup|click|keydown|keyup|input)$/.test(e[0])).map(e=>e[2])),g:__gap,s:__son&&__tap?__son-__tap:0}));r.ecran.push(x.e);r.bloc.push(x.g);if(x.s)r.son.push(x.s);return x};
 const parts=[
 async()=>{   // Soundboard : pads, cœurs, menus
  const p=await page();
  for(let i=0;i<8;i++)await m(p,'Pad (premier appui)',p.locator('#pads .pad').nth(i*3),{apres:700});
  for(let i=0;i<8;i++){await p.evaluate(()=>arreterSons());await m(p,'Pad (déjà joué)',p.locator('#pads .pad').nth(i*3))}
  for(let i=0;i<6;i++)await m(p,'Cœur d\'un pad',p.locator('#pads .cell .ht').nth(i*4));
  for(let i=0;i<5;i++){await m(p,'Trois points',p.locator('#pads .cell .dt').nth(i*4));await m(p,'Menu : favori','#menu button >> nth=0')}
  for(let i=0;i<FOIS;i++){await m(p,'Trois points',p.locator('#pads .cell .dt').nth(30+i));await m(p,'Menu : supprimer','#menu .danger',{apres:700});await m(p,'Annuler','#undo',{apres:700})}
  for(let i=0;i<FOIS;i++)await m(p,'Son au hasard','#b-has',{apres:700});
  for(let i=0;i<FOIS;i++){await m(p,'Stop','#stop')}
 },
 async()=>{   // Catégories, recherche, modes
  const p=await page();await p.evaluate(()=>{st.fav=DATA.sons.slice(0,60).map(e=>e[0]);st.rec=DATA.sons.slice(60,85).map(e=>e[0]);dessiner()});
  for(let k=0;k<FOIS;k++){for(const c of ['Favoris','Kaamelott','Banquet du roi','Mèmes','Tout','Récents'])await m(p,'Catégorie '+c,p.locator('#cats button',{hasText:new RegExp('^'+c+'$')}),{apres:800})
   await p.locator('#cats button',{hasText:/^Banquet du roi$/}).tap();for(const c of ['Combat','Tout'])await m(p,'Moment (Combat, À table…)',p.locator('#grps button',{hasText:new RegExp('^'+c+'$')}),{apres:700})
   await p.locator('#cats button',{hasText:/^Tout$/}).tap();await p.waitForTimeout(700);
   await m(p,'Onglet Musique de fond','#t-fond',{apres:700});await m(p,'Onglet Soundboard','#t-sons',{apres:700});
   await p.tap('#q');await p.waitForTimeout(1500);for(const l of 'trone')await m(p,'Recherche : une lettre','#q',{ecrire:l,apres:900});for(let i=0;i<5;i++)await m(p,'Recherche : effacer','#q',{touche:'Backspace',apres:900})}
 },
 async()=>{   // Musique de fond
  const p=await page();await p.tap('#t-fond');await p.waitForTimeout(600);
  for(let k=0;k<FOIS;k++){
   for(const o of ['Musiques','Ambiances','Mes musiques','Favoris','Scènes'])await m(p,'Onglet '+o,p.locator('#f-ong button',{hasText:new RegExp('^'+o+'$')}));
   await m(p,'Scène',p.locator('.tuile').nth(k),{apres:1200});await m(p,'Pause','#f-pp',{apres:600});await m(p,'Lecture','#f-pp',{apres:600});await m(p,'Morceau suivant','#f-sv',{apres:1000});
   await m(p,'Titre en cours','#f-titre',{apres:600});await m(p,'En cours : pause','#e-pp');await m(p,'En cours : répéter','#e-re');if(await p.isVisible('#e-vi'))await m(p,'En cours : bruits vivants','#e-vi');await m(p,'Fermer (croix)','#d-cours [data-ferme]');
   await p.locator('#f-ong button',{hasText:/^Musiques$/}).tap();await m(p,'Musique (Banquet, Combat…)',p.locator('.hum .tuile').nth(k*2+1),{apres:1000});await m(p,'Morceau de la liste',p.locator('details[open] .pi').nth(k+1),{apres:1000});await m(p,'Cœur d\'un morceau',p.locator('details[open] .ht').nth(k));
   await p.locator('#f-ong button',{hasText:/^Ambiances$/}).tap();await m(p,'Ambiance',p.locator('.am>button:first-child').nth(k),{apres:900});await m(p,'Cœur d\'une ambiance',p.locator('.am .ht').nth(k));await m(p,'Stop pendant la musique','#stop');
   await p.locator('#f-ong button',{hasText:/^Scènes$/}).tap();await m(p,'Cœur d\'une scène',p.locator('.tu .ht').nth(k))}
 },
 async()=>{   // Fenêtres
  const p=await page();
  for(let k=0;k<FOIS;k++){
   await m(p,'Volumes','#b-vol');await m(p,'Effet',p.locator('#fx button').nth(k+1));await m(p,'Fermer (croix)','#d-vol [data-ferme]');
   await m(p,'Réglages','#b-reg');await m(p,'Réglages : un choix',p.locator('#r-rep button').nth(k%3));await m(p,'Réglages : un interrupteur',p.locator('#r-op button').nth(k%2));await m(p,'Auteurs et licences','#r-cred');await m(p,'Fermer (croix)','#d-cred [data-ferme]');await m(p,'Fermer (croix)','#d-reg [data-ferme]');
   await p.locator('#pads .cell .dt').nth(k+2).tap();await m(p,'Menu : régler le son','#menu button >> nth=1',{apres:900});await m(p,'Régler : favori','#s-f');await m(p,'Régler : en boucle','#s-l',{apres:700});await m(p,'Régler : écouter','#s-j');await m(p,'Régler : remettre','#s-o',{apres:700});await m(p,'Fermer (croix)','#d-son [data-ferme]');
   await p.locator('#pads .cell .dt').nth(k+5).tap();await m(p,'Menu : changer le logo','#menu button >> nth=2',{apres:1500});for(const c of [2,5,9])await m(p,'Logos : catégorie',p.locator('#l-cats button').nth(c+k),{apres:700});await m(p,'Logos : choisir',p.locator('.lo').nth(4+k));await m(p,'Logos : couleur',p.locator('#l-col button').nth(k));await p.tap('#l-q');await m(p,'Logos : recherche','#l-q',{ecrire:'l',apres:700});await m(p,'Logos : recherche','#l-q',{ecrire:'o',apres:700});await m(p,'Logos : C\'est bon','#l-ok',{apres:700})}
 }];
 await Promise.all(parts.map(async(f,i)=>{if(PART===''||+PART===i)try{await f()}catch(e){console.log('ARRÊT partie',i,e.message.split('\n').slice(0,14).join(' | '))}}));
 const T=Object.entries(res).map(([n,r])=>[n,med(r.ecran),Math.round(med(r.bloc)),r.son.length?Math.round(med(r.son)):null,Math.round(med(r.calc)),r.ecran.length]);
 if(OUT)fs.writeFileSync(OUT,JSON.stringify(T));for(const t of T)console.log(String(t[1]).padStart(5),String(t[2]).padStart(5),String(t[3]??'').padStart(5),String(t[4]).padStart(5),'  ',t[0],'('+t[5]+')');
 await b.close();s.close()})()
