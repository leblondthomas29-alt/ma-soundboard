// Un « singe » appuie n'importe où, vite et au hasard. À la fin : aucune erreur, Stop = silence, un son part, et la page se rouvre comme avant
const {chromium,devices}=require('playwright'),srv=require('./serveur.js');const DUREE=+(process.argv[2]||38)*1000,GRAINES=(process.argv[3]||'1,2,3').split(',').map(Number);
(async()=>{const {s,u}=await srv('/home/user/soundboard'),b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});let ko=0;const v=(n,ok,x='')=>{if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+n+(x!==''?'  '+(typeof x==='string'?x:JSON.stringify(x)):''))};
await Promise.all(GRAINES.map(async g=>{
 let h=g*7919;const al=()=>(h=(h*1103515245+12345)&0x7fffffff)/0x7fffffff,un=l=>l[Math.floor(al()*l.length)];
 const tel=g%3!==0,c=await b.newContext(tel?{...devices['Pixel 7']}:{viewport:{width:1100,height:760}}),p=await c.newPage(),err=[],fait=[];
 p.on('pageerror',e=>err.push(e.message.slice(0,200)+' après '+fait.slice(-4).join(' > ')));p.on('dialog',d=>d.dismiss().catch(()=>{}));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_|net::/.test(m.text()))err.push('console '+m.text().slice(0,200))});
 await p.goto(u);await p.waitForSelector('#pads .pad');await p.waitForTimeout(800);const fin=Date.now()+DUREE;let n=0;
 while(Date.now()<fin){n++;const a=al();
  try{
   if(a<.78){const cible=await p.evaluate(r=>{const l=[...document.querySelectorAll('button,input[type=range],input[type=checkbox],select')].filter(e=>{if(e.disabled||/fichier|exporter|garder une copie|remettre|effacer/i.test(e.textContent))return false;const q=e.getBoundingClientRect();if(q.width<8||q.height<8||q.bottom<4||q.top>innerHeight-4||q.right<4||q.left>innerWidth-4)return false;const x=Math.min(innerWidth-3,Math.max(3,q.left+q.width/2)),y=Math.min(innerHeight-3,Math.max(3,q.top+q.height/2)),t=document.elementFromPoint(x,y);return t&&(e===t||e.contains(t))});if(!l.length)return null;const e=l[Math.floor(r*l.length)],q=e.getBoundingClientRect();return[Math.min(innerWidth-3,Math.max(3,q.left+q.width/2)),Math.min(innerHeight-3,Math.max(3,q.top+q.height/2)),e.id||e.textContent.trim().slice(0,18)||e.className]},al());if(cible){fait.push(cible[2]);tel?await p.touchscreen.tap(cible[0],cible[1]):await p.mouse.click(cible[0],cible[1])}}
   else if(a<.84){fait.push('défile');await p.evaluate(d=>scrollBy(0,d),(al()-.4)*1800)}
   else if(a<.9){const t=un(['Escape','m','a','Enter','Tab',' ','ArrowDown','Backspace']);fait.push('touche '+t);await p.keyboard.press(t)}
   else if(a<.93){fait.push('cherche');await p.evaluate(t=>{const q=document.querySelector('#q');if(q&&q.offsetParent){q.value=t;q.dispatchEvent(new Event('input',{bubbles:true}))}},un(['loup','','épée','zzz','roi','']))}
   else if(a<.95){fait.push('coupure');await c.setOffline(true);setTimeout(()=>c.setOffline(false).catch(()=>{}),700)}
   else if(a<.97){fait.push('tourne');const w=p.viewportSize();await p.setViewportSize({width:w.height,height:w.width})}
   else await p.waitForTimeout(300)}catch(e){if(!/Target closed/.test(e.message))err.push('appui : '+e.message.slice(0,150))}
  if(al()<.35)await p.waitForTimeout(al()*140)}
 await c.setOffline(false);await p.waitForTimeout(500);v('graine '+g+' ('+(tel?'téléphone':'ordinateur')+') : '+n+' gestes sans erreur',!err.length,[...new Set(err)].slice(0,3));
 const r=await p.evaluate(async()=>{const at=t=>new Promise(r=>setTimeout(r,t));document.querySelectorAll('dialog[open]').forEach(d=>d.close());mode('sons');st.cat='Tout';dessiner();toutArreter();await at(700);const muet=!voix.length&&!F.joue;const t=performance.now(),p=pads.get('b-s-trinque');st.vol=100;await jouer(p);let k=0;while(!voix.length&&k++<60)await at(20);const d=Math.round(performance.now()-t);toutArreter();sauver();await ecrire();return{muet,part:d,sons:pads.size,fav:st.fav.length,etat:ac.state}});
 v('   Stop = silence, puis un son part',r.muet&&r.part<900&&r.etat==='running',r);
 await p.reload();await p.waitForSelector('#pads .pad,.tuile,.lignes li');await p.waitForTimeout(1200);const q=await p.evaluate(()=>({sons:pads.size,fav:st.fav.length,vus:document.querySelectorAll('#pads .pad').length}));v('   la page se rouvre comme avant',q.fav===r.fav&&q.vus>5&&err.length===0,q);await c.close()}));
console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON');await b.close();s.close()})()
