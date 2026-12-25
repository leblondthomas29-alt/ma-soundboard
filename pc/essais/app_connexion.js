// « Connecter à Discord » : installation du câble, réglages de Discord et détection, avec un Windows simulé (PowerShell remplacé)
const cp=require('child_process'),{EventEmitter}=require('events'),{PassThrough}=require('stream'),{app,shell}=require('electron'),fs=require('fs');
let rep={},veille=null,appels=[],ouverts=[],discord='Discord',tar=null;
cp.spawn=(exe,args)=>{const p=new EventEmitter();p.stdout=new PassThrough();p.kill=()=>{p.mort=true;setImmediate(()=>p.emit('close'))};const quoi=args[args.indexOf('-Faire')+1];appels.push({quoi,args:args.slice(args.indexOf('-Faire'))});
 if(quoi==='surveiller'){veille=p;setTimeout(()=>p.stdout.write(JSON.stringify({sortie:'Casque',micro:'Micro',ecoute:[]})+'\n'),60);return p}
 const r=rep[quoi]||{err:'?'};setTimeout(async()=>{await r.avant?.();if(r.muet)return p.emit('close');p.stdout.write(JSON.stringify(r)+'\n');setTimeout(()=>p.emit('close'),20)},r.ms||250);return p};
cp.execFile=(exe,args,o,f)=>{tar=args;fs.writeFileSync(args[3]+'/VBCABLE_Setup_x64.exe','essai');setTimeout(f,30)};
app.getApplicationNameForProtocol=()=>discord;shell.openExternal=async u=>{ouverts.push(u)};
const {lancer,z,image}=require('./commun.js');let ko=0,page=()=>new Response('<a href="https://download.vb-audio.com/Download_CABLE/VBCABLE_Driver_Pack43.zip">x</a><a href="https://download.vb-audio.com/Download_CABLE/VBCABLE_Driver_Pack47.zip">y</a>'),pris=[];
const v=(n,ok,x='')=>{if(!ok)ko++;console.log((ok?'OK    ':'ÉCHEC ')+n+(x!==''?'  '+(typeof x==='string'?x:JSON.stringify(x)):''))};
const autres=u=>{if(u==='https://vb-audio.com/Cable/')return page();if(/download\.vb-audio\.com/.test(u)){pris.push(u);return new Response('zip')}return null};
lancer('connexion',async({w,c,J})=>{
 const T=i=>J(`$('${i}').textContent`),etats=()=>J(`[1,2,3].map(i=>$('et'+i).className).join('|')`),clic=async(i,ms=700)=>{await J(`$('${i}').click();1`);await z(ms)},entendre=async(...l)=>{veille.stdout.write(JSON.stringify({sortie:'',micro:'',ecoute:l.map(([qui,micro,actif=true])=>({qui,micro,actif}))})+'\n');await z(150)};
 v('au premier lancement, la fenêtre propose d\'installer le câble',await J(`$('d-disc').open&&!$('gc').hidden&&$('gm').hidden`)&&/^ici\|\|$/.test(await etats()),await etats()+' '+await T('ds'));await image(w,'connexion-1');
 v('elle regarde ce que Discord écoute',appels.some(a=>a.quoi==='surveiller'&&a.args.includes(String(process.pid))));
 // Pannes d'abord
 rep.installer={err:'refus',detail:'annulé'};await clic('gc',120);v('pendant l\'installation : bouton grisé et message',await J(`$('gc').disabled`)&&/Téléchargement|accord/.test(await T('et1-t')),await T('et1-t'));await z(900);
 v('« Non » à Windows : message clair, on peut réessayer',/pas eu votre accord/.test(await T('et1-t'))&&await T('gc')==='Réessayer'&&!await J(`$('gc').disabled||$('gm').hidden`),await T('et1-t'));v('la version la plus récente du site officiel est prise',pris.at(-1)==='https://download.vb-audio.com/Download_CABLE/VBCABLE_Driver_Pack47.zip',pris.at(-1));
 v('la demande de Windows est rattachée à la fenêtre',Number(appels.filter(a=>a.quoi==='installer').at(-1).args[5])>0,appels.filter(a=>a.quoi==='installer').at(-1).args.slice(4).join(' '));
 rep.installer={err:'signature',detail:'NotSigned'};await clic('gc',900);v('fichier qui n\'est pas de VB-Audio : rien n\'est installé',/pas celui de VB-Audio/.test(await T('et1-t'))&&!appels.at(-1).args.includes('-Visible'),await T('et1-t'));
 rep.installer={ok:true,cable:false,code:0};await clic('gc',900);v('après un échec, l\'installateur officiel s\'affiche',appels.at(-1).args.includes('-Visible'));v('câble invisible : demande de redémarrer',/Redémarrez le PC/.test(await T('et1-t')),await T('et1-t'));await image(w,'connexion-2');
 rep.installer={muet:true};await clic('gc',900);v('Windows muet : message clair',/n'a pas marché/.test(await T('et1-t')),await T('et1-t'));
 page=()=>new Response('',{status:500});const avant=pris.length;await clic('gc',900);v('page du site en panne : adresse de secours',pris.length>avant&&/Pack46/.test(pris.at(-1)),pris.at(-1));
 await clic('gm',200);v('« Le faire à la main » ouvre le site',ouverts.at(-1)==='https://vb-audio.com/Cable/'&&/clic droit/.test(await T('et1-t')),ouverts.at(-1));
 // Tout va bien
 rep.installer={ok:true,cable:true,remis:true,code:0,avant:()=>J(`window.__cable=true;navigator.mediaDevices.ondevicechange();1`)};await J(`$('gc').click();$('gc').click();1`);const n=appels.filter(a=>a.quoi==='installer').length;await z(3000);
 v('câble installé : étape 1 cochée, étape 2 en jaune',/^fait\|ici\|$/.test(await etats()),await etats()+' '+await T('et1-t'));v('deux appuis, une seule installation',appels.filter(a=>a.quoi==='installer').length-n<=1);v('le bouton du haut dit « Prêt pour Discord »',await T('ds')==='Prêt pour Discord',await T('ds'));v('le bouton suivant est en jaune',await J(`$('od').classList.contains('or')&&!$('dt').classList.contains('or')`));
 v('les bons réglages sont écrits',await T('et2-e')==='CABLE Output'&&await T('et2-s')==='Casque (Logitech)',await T('et2-e')+' / '+await T('et2-s'));await image(w,'connexion-3');
 await clic('od',300);v('Discord s\'ouvre sur « Voix et vidéo »',ouverts.at(-1)==='discord://-/settings/voice',ouverts.at(-1));
 discord='';await clic('od',300);v('Discord absent : message et bouton',/pas installé/.test(await T('et2-t'))&&await T('od')==='Télécharger Discord',await T('et2-t'));await clic('od',300);v('… qui ouvre le site de Discord',ouverts.at(-1)==='https://discord.com/download',ouverts.at(-1));discord='Discord';await clic('od',300);v('Discord installé entre-temps : reconnu',ouverts.at(-1)==='discord://-/settings/voice'&&!/pas installé/.test(await T('et2-t')));
 // Détection
 await entendre(['Ma soundboard','Micro (Logitech)'],['Discord','Micro (Logitech)']);v('Discord écoute le mauvais micro : dit lequel',/Micro \(Logitech\)/.test(await T('et2-t'))&&/^fait\|ici\|$/.test(await etats()),await T('et2-t'));
 await entendre(['Discord','CABLE Output (VB-Audio Virtual Cable)',false]);v('Discord fermé ou hors salon : rien de coché',/^fait\|ici\|$/.test(await etats()),await etats());
 await entendre(['obs64','CABLE Output (VB-Audio Virtual Cable)']);v('un autre programme ne compte pas',/^fait\|ici\|$/.test(await etats()));
 await entendre(['Discord','CABLE Output (VB-Audio Virtual Cable)']);v('Discord écoute le câble : tout est coché',/^fait\|fait\|fait$/.test(await etats())&&/C'est branché/.test(await T('dc-e')),await T('dc-e'));await image(w,'connexion-4');
 await entendre(['Discord','Micro (Logitech)']);v('Discord change de micro : l\'étape 2 revient',/^fait\|ici\|$/.test(await etats()),await T('et2-t'));
 await entendre(['chrome','CABLE Output (VB-Audio Virtual Cable)']);v('Discord dans le navigateur : reconnu',/navigateur écoute bien/.test(await T('et2-t')),await T('et2-t'));
 const p=veille;await J(`$('d-disc').close();1`);await z(300);v('fenêtre fermée : on n\'écoute plus',p.mort);await J(`ouvrir('d-disc');1`);await z(500);v('rouverte : on reprend, et le réglage est retenu',veille!==p&&/^fait\|fait\|ici$/.test(await etats()),await etats());
 // Windows a pris le câble comme sortie
 rep.defaut={ok:true,avant:()=>J(`window.__defaut='Casque (Logitech)';1`)};await J(`window.__defaut='CABLE Input (VB-Audio Virtual Cable)';navigator.mediaDevices.ondevicechange();1`);await z(1500);v('Windows a pris le câble comme sortie : alerte',await J(`!$('dc-d').hidden`));await image(w,'connexion-5');await clic('dc-w',1300);
 v('« Corriger » remet le casque et le micro',await J(`$('dc-d').hidden`)&&appels.at(-1).args.join('|')==='-Faire|defaut|-Sortie|Casque (Logitech)|-Entree|Micro (Logitech)',appels.at(-1).args.join(' '));v('et le dit',/corrigé/.test(await T('mt')),await T('mt'));
 rep.defaut={ok:false};await J(`window.__defaut='CABLE Input (VB-Audio Virtual Cable)';navigator.mediaDevices.ondevicechange();1`);await z(1500);await clic('dc-w',700);v('si Windows refuse, ses réglages du son s\'ouvrent',ouverts.at(-1)==='ms-settings:sound',ouverts.at(-1));
 console.log(ko?ko+' ÉCHEC(S)':'TOUT EST BON')
},{cable:false,autres,max:80000,moteur:true});
