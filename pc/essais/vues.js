// Captures pour regarder l'interface : téléphone et ordinateur
const {chromium,devices}=require('playwright'),S='/tmp/claude-0/s/030500048425/scratchpad/t2/',srv=require('./serveur.js');
(async()=>{const {u}=await srv('/home/user/soundboard'),b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const x=await b.newContext({...devices['Pixel 7'],deviceScaleFactor:1.6}),p=await x.newPage();await p.goto(u);await p.waitForTimeout(900);await p.screenshot({path:S+'f1.png'});
 await p.click('text=Musique de fond');await p.waitForTimeout(500);await p.screenshot({path:S+'f2.png'});
 await p.evaluate(()=>lancerScene('z-banquet'));await p.waitForTimeout(1500);await p.screenshot({path:S+'f3.png'});
 await p.evaluate(()=>{const b=document.querySelector('#barre')||document.querySelector('footer');});
 await p.evaluate(()=>ouvrir('d-cours'));await p.waitForTimeout(500);await p.screenshot({path:S+'f4.png'});await p.keyboard.press('Escape');
 await p.evaluate(()=>{[...document.querySelectorAll('#f-ong button')][2].click()});await p.waitForTimeout(400);await p.screenshot({path:S+'f5.png'});
 await p.evaluate(()=>{[...document.querySelectorAll('#f-ong button')][1].click()});await p.waitForTimeout(400);await p.screenshot({path:S+'f6.png'});
 await x.close();const y=await b.newContext({viewport:{width:1240,height:860}}),q=await y.newPage();await q.goto(u);await q.waitForTimeout(900);await q.screenshot({path:S+'g1.png'});await q.evaluate(()=>{mode('fond');lancerScene('z-banquet')});await q.waitForTimeout(1300);await q.screenshot({path:S+'g2.png'});
 await q.evaluate(()=>demanderTouche('z-banquet'));await q.waitForTimeout(300);await q.screenshot({path:S+'g3.png'});
 await b.close();process.exit()})();
