// La vraie mise à jour, par le vrai Internet : une copie de l'application qui se dit plus vieille doit trouver celle de l'espace public, l'installer et s'ouvrir dedans.
// Lancé par maj_vraie.sh. PHASE=1 : trouver et installer ; PHASE=2 : la réouverture
const fs=require('fs'),path=require('path'),{app}=require('electron'),{execFile}=require('child_process'),{z,lancer,image}=require('./commun.js');let ko=0;
const v=(n,ok,x='')=>{if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+n+(x!==''?'  '+(typeof x==='string'?x:JSON.stringify(x)):''))};
const DOS=process.env.DOS,PH=process.env.PHASE,V=process.env.V,VIEILLE=process.env.VIEILLE;let relance=null,quitte=0;app.relaunch=o=>{relance=o?.args||[]};if(PH==='1')app.quit=()=>{quitte++};
const l=[],autres=u=>/ma-soundboard-maj/.test(u)?new Promise(ok=>execFile('curl',['-s','-m','25','-w','%{stderr}%{http_code}',u],{encoding:'buffer',maxBuffer:5e7},(e,o,c)=>{l.push(c+' '+u.split('/').pop());ok(new Response(o,{status:+c||502}))})):null;
lancer('majv',async({w,J})=>{
 const t=e=>J(`$('${e}').textContent`),attendre=async(e,ms)=>{const f=Date.now()+ms;let x;while(!(x=await J(e))&&Date.now()<f)await z(80);return x};await attendre(`pads.size>5&&!!MJ.ici`,15000);
 if(PH==='1'){
  v('au départ, l\'ancienne version',await J('MJ.ici')===VIEILLE,await J('MJ.ici'));await J(`st.fav=['b-bq-fanfare'];st.mvol=37;sauver();ecrire();1`);
  v('elle trouve la nouvelle toute seule, sur le vrai espace public',await attendre(`MJ.e==='prete'`,25000)&&await J('MJ.v')===V,l.join(' ; ')+' | '+await t('mj-e'));await z(400);v('un message le dit, avec un bouton',await t('mt')==='La mise à jour '+V+' est prête.'&&await t('undo')==='Installer',await t('mt'));await image(w,'majv-message');
  await J(`$('b-maj').click();1`);await z(400);v('elle dit ce qui est nouveau',await J(`$('mj-l').children.length>0`),await t('mj-l'));await image(w,'majv-prete');await J(`$('mj-re').click();1`);await z(700);v('« Installer maintenant » ferme et rouvre',!!relance&&quitte>0)
 }else{
  v('la nouvelle version est ouverte',await J('MJ.ici')===V,await J('MJ.ici')+' | '+await t('mt'));v('favoris et volumes gardés',await J(`st.fav[0]==='b-bq-fanfare'&&st.mvol===37`));v('elle est confirmée',JSON.parse(fs.readFileSync(path.join(DOS,'maj','etat.json'))).ok===V);
  await J(`$('b-maj').click();$('mj-ch').click();1`);v('« Chercher une mise à jour » : c\'est la dernière',await attendre(`MJ.e==='ajour'`,25000),l.join(' ; ')+' | '+await t('mj-e'));await image(w,'majv-ajour')
 }
 console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON')},{dossier:DOS,max:55000,autres});
