// Application sans VB-CABLE : la fenêtre d'aide s'ouvre une seule fois ; et sans Internet
const {lancer,z,image}=require('./commun.js');let ko=0;const v=(n,ok,x='')=>{if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+n+(x!==''?'  '+x:''))};
lancer('sanscable',async({w,c,J})=>{
 v('aide ouverte au premier lancement',await J(`$('d-disc').open&&$('ds').textContent==='Connecter à Discord'&&!$('gc').hidden&&$('et1').classList.contains('ici')`));await image(w,'app-sanscable');await z(1500);
 v('sans Internet : message, pas de blocage',/plus tard, avec Internet/.test(await J(`$('mt').textContent`)),await J(`$('mt').textContent`));
 await J(`$('d-disc').close();jouer(pads.get('b-s-trinque'));1`);await z(300);v('les bruitages marchent sans câble ni Internet',await J(`force(0)`)>.01);await J(`arreterSons();jouer([...pads.values()].find(p=>p.nom==='C\\'est pas faux'));1`);await z(700);v('réplique pas encore téléchargée : message clair',/pas encore téléchargé/.test(await J(`$('mt').textContent`)),await J(`$('mt').textContent`));
 await J(`lancerScene('z-taverne');1`);await z(1800);v('la musique de fond marche sans Internet',await J(`F.joue&&F.amb.size===2&&force(0)>.004`));
 await J('ecrire()');c.reload();await z(2600);v('l\'aide ne s\'ouvre plus toute seule',await J(`!$('d-disc').open`));console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON')
},{cable:false,sansNet:true});
