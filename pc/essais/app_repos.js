// L'application au repos : après 40 s de silence, le gardien du son ne doit toujours rien avoir fait, et un son part aussitôt
const {lancer,z}=require('./commun.js');let ko=0;const v=(n,ok,x='')=>{if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+n+'  '+x)};
lancer('repos',async({J})=>{
 await J(`document.querySelectorAll('dialog[open]').forEach(d=>d.close());1`);await z(1500);
 const a=await J(`[ac.currentTime,D.dc.currentTime,performance.now()]`);await z(40000);const b=await J(`[ac.currentTime,D.dc.currentTime,performance.now()]`),d=(b[2]-a[2])/1000;
 v('40 s de silence : les deux moteurs tournent',Math.abs(b[0]-a[0]-d)<1&&Math.abs(b[1]-a[1]-d)<1,`${(b[0]-a[0]).toFixed(2)} s et ${(b[1]-a[1]).toFixed(2)} s sur ${d.toFixed(2)}`);
 v('le gardien n\'a rien touché',!await J(`D.soins`),await J(`(D.soins||0)+' relance(s)'`));
 await J(`jouer(visibles()[0]);1`);await z(300);v('un son part aussitôt',await J(`voix.length>0&&ac.state==='running'`));
 console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON')
},{max:70000});
