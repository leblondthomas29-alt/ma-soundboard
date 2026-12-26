// Mises à jour, d'une ouverture à l'autre. PHASE : ce que fait cette ouverture ; DOS : données gardées d'une phase à l'autre ; V : version que propose le faux espace public ('' : aucune)
const fs=require('fs'),path=require('path'),{app}=require('electron'),{S,z,lancer,image}=require('./commun.js');let ko=0;
const v=(n,ok,x='')=>{if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+n+(x!==''?'  '+(typeof x==='string'?x:JSON.stringify(x)):''))};
const PH=process.env.PHASE,DOS=process.env.DOS,V=process.env.V||'',M=path.join(DOS,'maj'),COL=process.env.COLIS||S+'maj/';process.env.APP=process.env.APP||'/home/user/soundboard-pc/app/lanceur.js';
const etat=()=>{try{return JSON.parse(fs.readFileSync(path.join(M,'etat.json')))}catch{return{}}},la=()=>{try{return fs.readdirSync(M).filter(x=>x!=='etat.json').sort()}catch{return[]}};
let relance=null,quitte=0;app.relaunch=o=>{relance=o?.args||[];console.log('RELANCE '+relance.filter(a=>/sans-maj/.test(a)).join(' '))};
const st0=setTimeout;global.setTimeout=(f,ms,...a)=>st0(f,ms===40000?5000:ms,...a);   // le lanceur attend 40 secondes : ici, 5
if(PH==='nue'){   // une version qui ne marche pas : on regarde seulement ce que fait le lanceur
 app.setPath('userData',DOS);const t=Date.now();process.on('exit',()=>console.log((relance?'OK    ':'ÉCHEC ')+'la version '+V+' ne marche pas : le lanceur l\'écarte et relance  '+(Date.now()-t)+' ms '+JSON.stringify(etat())));st0(()=>{console.log('TROP LONG');app.exit(1)},30000);require(process.env.APP)
}else{
 const quit=app.quit;app.quit=()=>{quitte++};
 const demandes=[];
 lancer('maj',async({w,J,fin})=>{
  const t=e=>J(`$('${e}').textContent`),attendre=async(e,ms=15000)=>{const f=Date.now()+ms;let x;while(!(x=await J(e))&&Date.now()<f)await z(100);return x},ici=()=>J('MJ.ici'),fini=()=>{console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON')};
  await attendre(`pads.size>5&&!!MJ.ici`);
  if(PH==='trouver'){
   v('au départ, la version de l\'installation',await ici()===require('/home/user/soundboard-pc/app/package.json').version&&!la().length,await ici());
   await J(`(async()=>{st.fav=['b-bq-fanfare'];st.keys['b-bq-fanfare']='Control+5';st.mvol=37;sauver();const c=new OfflineAudioContext(1,8000,8000),b=new Uint8Array(16044),d=new DataView(b.buffer),s=(o,t)=>[...t].forEach((x,i)=>b[o+i]=x.charCodeAt(0));s(0,'RIFF');d.setUint32(4,16036,true);s(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,8000,true);d.setUint32(28,16000,true);d.setUint16(32,2,true);d.setUint16(34,16,true);s(36,'data');d.setUint32(40,16000,true);for(let i=0;i<8000;i++)d.setInt16(44+i*2,9000*Math.sin(i/3),true);await ajouter([new File([b],'Mon son.wav',{type:'audio/wav'})]);document.querySelectorAll('dialog[open]').forEach(d=>d.close());ecrire()})()`);
   v('elle cherche toute seule après l\'ouverture',await attendre(`MJ.e==='prete'`,16000),{demandes,mt:await t('mt'),undo:await t('undo')});await z(300);v('un message le dit, avec un bouton',/2\.5\.94 est prête/.test(await t('mt'))&&await t('undo')==='Installer');v('le bouton du haut change',await t('b-maj')==='Mise à jour prête');
   v('elle est rangée, entière',la().join()==='2.5.94'&&fs.existsSync(path.join(M,'2.5.94','liste.json')),la());await J(`$('b-maj').click();1`);await z(400);v('la fenêtre explique',/prête/.test(await t('mj-e'))&&/Essai de la version/.test(await t('mj-l'))&&await J(`!$('mj-re').hidden&&$('mj-ch').hidden&&$('mj-av').hidden`),await t('mj-e'));await image(w,'maj-prete');
   await J(`$('mj-re').click();1`);await z(700);v('« Installer maintenant » ferme et rouvre',!!relance&&quitte>0)}
  if(PH==='apres'){
   v('la nouvelle version est ouverte',await ici()==='2.5.94',await ici());v('un message le dit',/Version 2\.5\.94 installée/.test(await t('mt')),await t('mt'));await z(300);v('elle est confirmée',etat().ok==='2.5.94',etat());
   const r=await J(`(async()=>{const m=[...pads.values()].find(p=>p.cat==='Mes sons');if(m)await charger(m);const n=pads.get('b-essai-neuf'),f=pads.get('b-bq-fanfare');await charger(n);await charger(f);const h=await fetch('son://x/?f='+encodeURIComponent('fond/'+DATA.musiques[0][3]+'.opus'));return{fav:st.fav,k:st.keys['b-bq-fanfare'],mvol:st.mvol,mien:m?.buf?.duration,neuf:n.buf.duration,fanfare:f.buf.duration,musique:h.status+' '+(await h.arrayBuffer()).byteLength}})()`);
   v('favoris, touches, volumes et sons ajoutés sont gardés',r.fav[0]==='b-bq-fanfare'&&r.k==='Control+5'&&r.mvol===37&&r.mien>.9,r);v('le son apporté par la mise à jour se lit',r.neuf>1);v('les sons et musiques de l\'installation aussi',r.fanfare>1&&/^200 \d{5}/.test(r.musique));
   await J(`$('b-maj').click();1`);await z(300);v('nouveautés de cette version, et retour possible',/Essai de la version 2\.5\.94/.test(await t('mj-l'))&&await J(`!$('mj-av').hidden`));await image(w,'maj-apres');await J(`$('mj-ch').click();1`);v('« Chercher » : c\'est la dernière',await attendre(`MJ.e==='ajour'`),await t('mj-e'))}
  if(PH==='revenir'){await J(`$('b-maj').click();1`);await z(300);await J(`$('mj-av').click();1`);await z(600);v('« Revenir à la version d\'avant » relance',!!relance&&etat().non?.includes('2.5.94'),etat())}
  if(PH==='revenue'){v('la version d\'avant est ouverte',await ici()===require('/home/user/soundboard-pc/app/package.json').version,await ici());v('avec les favoris',await J('st.fav[0]')==='b-bq-fanfare');v('la version écartée n\'est pas reprise toute seule',await attendre(`MJ.e==='ecartee'`,14000),await t('mj-e'));await J(`$('b-maj').click();$('mj-ch').click();1`);v('mais on peut la redemander',await attendre(`MJ.e==='prete'`)&&!etat().non.length,etat())}
  if(PH==='poser'){await J(`$('b-maj').click();$('mj-ch').click();1`);v('version '+V+' téléchargée',await attendre(`MJ.e==='prete'`),await t('mj-e'))}
  if(PH==='sauvee'){const a=process.env.ATTENDUE;v('la version '+a+' est revenue',await ici()===a,await ici());v('un message l\'explique',/n'a pas marché sur ce PC/.test(await t('mt')),await t('mt'));v('elle n\'est pas reprise toute seule',await attendre(`MJ.e==='ecartee'`,14000),la())}
  if(PH==='pannes'){
   await J(`$('b-maj').click();$('mj-ch').click();1`);v('un fichier abîmé en route est refusé',await attendre(`MJ.e==='err'`)&&/abîmé/.test(await t('mj-e'))&&!la().length,await t('mj-e'));
   global.reponse='coupe';await J(`$('mj-ch').click();1`);await z(200);v('sans Internet : un message clair',await attendre(`MJ.e==='err'`)&&/connexion/.test(await t('mj-e')),await t('mj-e'));
   global.reponse='rien';await J(`$('mj-ch').click();1`);await z(200);v('espace vide : pas d\'erreur',await attendre(`MJ.e==='ajour'`),await t('mj-e'));
   global.reponse='grande';await J(`$('mj-ch').click();1`);await z(200);v('version trop différente : elle le dit',await attendre(`MJ.e==='grande'`),await t('mj-e'));
   const colis=async f=>J(`(async()=>{const b=Uint8Array.from(atob('${fs.readFileSync(f).toString('base64')}'),c=>c.charCodeAt(0));await colisMaj(new File([b],'x.maj'));return MJ.e+' '+$('mj-e').textContent})()`);
   v('un fichier abîmé, donné à la main, est refusé',/^err/.test(await colis(COL+'2.5.97.maj')));v('un fichier donné à la main s\'installe',/^prete/.test(await colis(COL+'2.5.94.maj'))&&la().join()==='2.5.94',la());await image(w,'maj-fichier')}
  if(PH==='entame'){v('la version abîmée sur le disque est effacée',await ici()!=='2.5.94'&&!la().includes('2.5.94'),[await ici(),la()]);v('puis téléchargée de nouveau',await attendre(`MJ.e==='prete'`,16000)&&la().includes('2.5.94'))}
  if(PH==='essais3'){v('jamais confirmée après 3 essais : écartée',await ici()!=='2.5.94'&&etat().non?.includes('2.5.94'),etat())}
  if(PH==='auto'){await J(`st.maj=false;ecrire();1`);await J(`location.reload();1`).catch(()=>{});await z(1500);demandes.length=0;await z(9000);v('recherche automatique coupée : elle ne demande rien',!demandes.length,demandes)}
  fini()
 },{dossier:DOS,max:50000,autres:h=>{const m=/ma-soundboard-maj\/main\/(.+)$/.exec(h);if(!m)return null;demandes.push(m[1]);if(global.reponse==='coupe')return Response.error();if(!V||global.reponse==='rien')return new Response('',{status:404});
  const f=COL+V+'.maj';if(m[1]==='maj.json')return new Response(JSON.stringify({v:global.reponse==='grande'?'2.9.0':V,f:V+'.maj',n:fs.statSync(f).size,base:global.reponse==='grande'?'2.8.0':'2.5.0'}));return m[1]===V+'.maj'?new Response(fs.readFileSync(f)):new Response('',{status:404})}})
}
