// Le son de Discord part dans le casque après un changement de sortie dans Windows (vu sur un vrai Windows) : moteur neuf, micro rouvert, contrôle du câble
const {lancer,z}=require('./commun.js'),{app}=require('electron');let ko=0;const v=(n,ok,x='')=>{if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+n+(x!==''?'  '+(typeof x==='string'?x:JSON.stringify(x)):''))};
const moteur=()=>app.getAppMetrics().find(p=>/audio/i.test(p.serviceName||''))?.pid;
lancer('detour',async({J})=>{
 const texte=()=>J(`$('ds').textContent`),vivant=()=>J(`(async()=>{const a=[ac.currentTime,D.dc.currentTime];await new Promise(r=>setTimeout(r,300));return ac.currentTime-a[0]>.15&&D.dc.currentTime-a[1]>.15&&!!D.flux?.active})()`),attendre=async(c,max=9000)=>{const t=Date.now();while(!await J(c)){if(Date.now()-t>max)return 0;await z(60)}return Date.now()-t+1};
 await J(`document.querySelectorAll('dialog[open]').forEach(d=>d.close());1`);await z(2500);const a=moteur();
 v('au départ : câble contrôlé, rien à relancer',await texte()==='Prêt pour Discord'&&!await J(`LIGNE.n`)&&await J(`LIGNE.id!==''`),await texte());
 await J(`window.__defaut='CABLE Input (VB-Audio Virtual Cable)';navigator.mediaDevices.ondevicechange();1`);let d=await attendre(`LIGNE.n===1&&!LIGNE.encours&&!LIGNE.change`);const b=moteur();
 v('Windows change de sortie : moteur neuf, tout de suite',d&&d<4000&&a!==b,d+' ms, '+a+' → '+b);v('… le casque, le câble et le micro marchent',await vivant()&&await texte()==='Prêt pour Discord',await texte());
 await J(`jouer(visibles()[0]);1`);await z(600);const f=await J(`[force(0),force(1)]`);v('… et un son part des deux côtés',f[0]>.0005&&f[1]>.0005,f.map(x=>x.toFixed(4)).join(' et '));await J(`arreterSons();1`);
 await J(`window.__defaut='Casque (Logitech)';navigator.mediaDevices.ondevicechange();1`);d=await attendre(`LIGNE.n===2&&!LIGNE.encours`);v('le casque revient : moteur neuf aussi',d&&await vivant(),d+' ms');
 await J(`navigator.mediaDevices.ondevicechange();1`);await z(2500);v('rien n\'a changé : on ne touche à rien',await J(`LIGNE.n`)===2&&moteur()&&await vivant());
 // Le son part ailleurs : un premier moteur neuf ne suffit pas, le deuxième oui
 await J(`window.__muet=true;const m0=api.moteur;let k=0;api.moteur=async()=>{if(++k===2)window.__muet=false;return m0()};LIGNE.id='';relire();1`);d=await attendre(`LIGNE.etat==='reprise'`,5000);v('rien ne ressort du câble : c\'est dit',d&&/branchement en cours/.test(await texte()),await texte());
 d=await attendre(`!LIGNE.encours&&!LIGNE.etat`,12000);v('… et réparé tout seul',d&&await texte()==='Prêt pour Discord'&&await vivant(),d+' ms');
 // Vraiment muet
 await J(`window.__muet=true;LIGNE.id='';relire();1`);d=await attendre(`LIGNE.etat==='muet'`,20000);v('toujours muet : message clair, le point vert s\'éteint',d&&/rouvrez/.test(await texte())&&!await J(`$('b-disc').classList.contains('ok')`),await texte()+' / '+await J(`$('dc-e').textContent`));
 const n=await J(`LIGNE.n`);await J(`controler(0);1`);await z(3500);v('… sans relancer le moteur en boucle',await J(`LIGNE.n`)===n&&await J(`LIGNE.etat`)==='muet');
 await J(`window.__muet=false;controler(0);1`);d=await attendre(`!LIGNE.etat`,5000);v('le câble revient : le point vert aussi',d&&await texte()==='Prêt pour Discord',d+' ms');
 // Windows relance lui-même le moteur : le micro doit revenir
 await J(`window.__f=D.flux;1`);process.kill(moteur());d=await attendre(`D.flux!==__f&&D.flux?.active&&ac.state==='running'&&D.dc.state==='running'`,9000);await z(700);v('moteur coupé par Windows : micro et sons reviennent',d&&await vivant(),d+' ms');
 console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON')
},{defaut:'Casque (Logitech)',max:85000,moteur:true});   // moteur : on relance le moteur du son exprès, le navigateur le note comme une erreur
