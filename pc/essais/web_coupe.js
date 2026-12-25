// Musique de fond : appel téléphonique, perte d'Internet, enchaînement avec le relais, retour dans l'application
const {chromium,devices}=require('playwright'),srv=require('./serveur.js');let ko=0;const v=(n,ok,x='')=>{if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+n+'  '+JSON.stringify(x))};
const TAP=()=>{window.taps=[];const C=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d===this.context.destination&&this.context instanceof AudioContext){const n=this.context.createAnalyser();n.fftSize=4096;C.call(this,n);taps.push(n)}return C.call(this,d,...a)};window.w=t=>new Promise(r=>setTimeout(r,t));
 window.force=async(ms=600)=>{let m=0;for(let t=0;t<ms;t+=40){await w(40);for(const t of taps){const b=new Float32Array(4096);t.getFloatTimeDomainData(b);m=Math.max(m,Math.sqrt(b.reduce((s,x)=>s+x*x,0)/4096))}}return +m.toFixed(4)}};
const REFUS=()=>{HTMLMediaElement.prototype.play=()=>Promise.reject(new DOMException('non','NotAllowedError'))};
const etat=p=>p.evaluate(async()=>({f:await force(),joue:F.joue,charge:F.charge,amb:F.amb.size,t:$('ft1').textContent+' / '+$('ft2').textContent,msg:$('msg').hidden?'':$('mt').textContent,pt:F.piste?.nom,hum:fond().hum}));
const page=async(b,u,init)=>{const p=await(await b.newContext({...devices['Pixel 7']})).newPage();p.on('pageerror',e=>v('erreur de page',false,e.message));await p.addInitScript(TAP);if(init)await p.addInitScript(init);await p.goto(u);await p.waitForTimeout(400);await p.tap('#t-fond');return p};
(async()=>{const {s,u}=await srv('/home/user/soundboard'),b=await chromium.launch({args:['--autoplay-policy=user-gesture-required']});let e;
await Promise.all([
(async()=>{const p=await page(b,u);await p.tap('.tuile >> nth=0');await p.waitForTimeout(3000);
 await p.evaluate(()=>F.pl[F.act].a.pause());await p.waitForTimeout(1800);e=await etat(p);v('appel : tout se met en pause et ça se voit',!e.joue&&e.f<.001&&/en pause/.test(e.t)&&!e.amb,e);await p.tap('#f-pp');await p.waitForTimeout(2300);e=await etat(p);v('… et Lecture reprend',e.joue&&e.f>.01&&e.amb===2,e);
 await p.evaluate(()=>ac.suspend());await p.waitForTimeout(300);await p.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));await p.waitForTimeout(500);v('retour dans l\'application : le son revient',await p.evaluate(()=>ac.state)==='running');
 // touche du casque : pause deux fois de suite ne relance pas
 v('pause demandée par le casque, deux fois',await p.evaluate(async()=>{mettreEnPause();await w(50);if(F.joue)mettreEnPause();await w(400);return !F.joue}))
})(),
(async()=>{const p=await page(b,u);await p.tap('#f-ong button:text-is("Musiques")');await p.tap('.tuile:has-text("Banquet")');await p.waitForTimeout(3000);const a=await etat(p);
 await p.route(/fond\/|ambiances\//,r=>r.abort());await p.evaluate(()=>{F.blobs.clear()});await p.tap('.tuile:has-text("Combat")');await p.waitForTimeout(1500);e=await etat(p);v('sans Internet : message, et la musique d\'avant continue',e.joue&&!e.charge&&/ne se charge pas/.test(e.msg)&&e.pt===a.pt&&e.hum==='banquet'&&e.f>.005&&/Banquet/.test(e.t),e);
 await p.evaluate(()=>{const x=F.pl[F.act];F.blobs.set(x.t.id,null);F.blobs.delete(x.t.id)});
 await p.tap('#stop');await p.waitForTimeout(700);await p.tap('.tuile:has-text("Peur")');await p.waitForTimeout(1500);e=await etat(p);v('sans Internet, rien ne jouait : pause et message',!e.joue&&!e.charge&&/ne se charge pas/.test(e.msg)&&e.f<.001,e);
 await p.unroute(/fond\/|ambiances\//);await p.tap('#f-pp');await p.waitForTimeout(2800);e=await etat(p);v('Internet revient : Lecture lance la musique choisie',e.joue&&e.f>.003&&e.hum==='peur',e)
})(),
(async()=>{const p=await page(b,u);await p.tap('#f-ong button:text-is("Musiques")');await p.tap('.tuile:has-text("Taverne")');await p.waitForTimeout(2500);const a=await etat(p);await p.route(/fond\//,r=>r.abort());
 await p.evaluate(()=>{const x=F.pl[F.act];x.a.currentTime=x.a.duration-5});await p.waitForTimeout(4500);e=await etat(p);v('fin du morceau sans Internet : le même rejoue',e.joue&&e.pt===a.pt&&e.f>.003&&await p.evaluate(()=>F.pl[F.act].a.currentTime<6),e)
})(),
(async()=>{const p=await page(b,u,REFUS);await p.tap('.tuile >> nth=0');await p.waitForTimeout(4000);
 const r=await p.evaluate(async()=>{const a=F.piste,x=F.pl[F.act];x.a.currentTime=x.a.duration-5;let mini=9,deux=0;const t0=performance.now();while(performance.now()-t0<9000){await w(50);if(F.piste!==a&&!x.a.paused&&!F.pl[F.act].a.paused&&F.pl[F.act]!==x)deux+=50;mini=Math.min(mini,await force(40))}return{autre:F.piste!==a,mini,deux,type:F.pl[F.act].a.constructor.name,vide:!x.t}});v('relais : le morceau suivant arrive en fondu',r.autre&&r.mini>.002&&r.deux>1500&&r.type==='Tampon'&&r.vide,r);
 const m=await p.evaluate(async()=>{st.mloop=true;const a=F.piste,x=F.pl[F.act];aller(x.a.duration-4.6);await w(4500);const ok=F.piste===a&&F.pl[F.act].a.currentTime<8;st.mloop=false;const t=F.pl[F.act].a.currentTime;pauseFond();await w(900);const t1=F.pl[F.act].a.currentTime;pauseFond();await w(500);return[ok,t1-t,F.pl[F.act].a.currentTime-t1]});v('relais : répéter, pause et reprise au même endroit',m[0]&&m[1]<.5&&m[2]>.3&&m[2]<.8,m)
})()]);
console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON');await b.close();s.close()})()
