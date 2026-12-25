// Le navigateur nettoie sa mémoire pendant un arrêt du son (moteur neuf, appareil changé) : le chemin des sons vers Discord doit rester entier
const {app}=require('electron');app.commandLine.appendSwitch('js-flags','--expose-gc');
const {lancer,z}=require('./commun.js');let ko=0;
// Le micro simulé fait « bip » toutes les secondes : il est coupé, sinon on le prend pour un son qui passe
lancer('memoire',async({J})=>{await J(`document.querySelectorAll('dialog[open]').forEach(d=>d.close());st.mute=true;niveaux();window.nettoyer=async()=>{for(let i=0;i<4;i++)await gc({type:'major',execution:'async'})};1`);await z(1500);
 // Le volume « pour Discord » ne bouge que si le son passe vraiment par lui (un analyseur garderait sa dernière image)
 const passe=async n=>{await J(`arreterSons();1`);await z(200);await J(`jouer(pads.get('b-bq-fanfare'));1`);await z(500);const f=await J(`[force(0),force(1)]`);await J(`D.seul=true;niveaux();1`);await z(300);const g=await J(`D.sons.gain.value`),f2=await J(`force(1)`);await J(`D.seul=false;niveaux();1`);await z(250);const h=await J(`D.sons.gain.value`),ok=f[0]>.001&&f[1]>.001&&g<.05&&h>.3&&f2<f[1]/5;if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+n,`casque ${f[0].toFixed(3)}, câble ${f[1].toFixed(3)} puis ${f2.toFixed(3)}, volume ${g.toFixed(2)} puis ${h.toFixed(2)}`)};
 await passe('au départ');await J(`nettoyer()`);await passe('nettoyage pendant que tout tourne');
 await J(`(async()=>{await D.dc.suspend();await nettoyer();await D.dc.resume()})()`);await z(300);await passe('pendant un arrêt du moteur du câble');
 await J(`(async()=>{await ac.suspend();await nettoyer();await ac.resume()})()`);await z(300);await passe('pendant un arrêt du moteur du casque');
 await J(`(async()=>{await Promise.all([ac.suspend(),D.dc.suspend()]);await nettoyer();await Promise.all([ac.resume(),D.dc.resume()])})()`);await z(300);await passe('pendant un arrêt des deux');
 for(let i=1;i<4;i++){await J(`(async()=>{const m=moteurNeuf();for(let i=0;i<8;i++){await nettoyer();await delai(60)}await m})()`);await z(300);await passe('pendant un moteur neuf, '+i)}
 console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON')},{max:70000,moteur:true});
