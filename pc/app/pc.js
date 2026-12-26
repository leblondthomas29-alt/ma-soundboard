// Partie propre à l'application Windows : Discord, touches, recherche, enregistrement, télécommande
const api={...window.pc},CAB=/cable|vb-audio|voicemeeter/i;
const pourcent=(n,t)=>Math.round(n/1e6)+(t?' sur '+Math.round(t/1e6):'')+' Mo';
const panne=e=>/HTTP 403|HTTP 503|HTTP 429/.test(e)?'Ce site bloque l\'accès direct. Cliquez sur « Ouvrir le lien », jouez le son, et je proposerai de l\'ajouter.':/ERR_|fetch|abort|timeout/i.test(e)?'Vérifiez votre connexion Internet.':/introuvable/.test(e)?'Ce son n\'existe plus sur le site.':'Impossible : '+e+'.';

// Fichiers de l'application (son://x/?f=) et du web (son://x/?u=)
async function lirePC(u,suivi){
 const web=/^https?:/i.test(u),r=await fetch('son://x/?'+(web?'u=':'f=')+encodeURIComponent(u)).catch(()=>null);
 if(!r)throw Error('Vérifiez votre connexion Internet.');if(!r.ok)throw Error(panne(await r.text()));if(!web||!suivi)return r.blob();
 const tot=+r.headers.get('x-size'),rd=r.body.getReader();let faits=[],c=[],cn=0,n=0,vu=0;
 try{for(;;){const {done,value}=await rd.read();if(done)break;c.push(value);cn+=value.length;n+=value.length;if(cn>32e6){faits.push(new Blob(c));c=[];cn=0}if(n-vu>2e6){vu=n;suivi(n,tot)}}}catch(e){throw Error('Le téléchargement a été coupé. Réessayez.')}
 return new Blob([...faits,...c])
}

// Appareils : ac joue dans le casque ; dc mélange la voix et les sons vers le câble que Discord écoute
const D={seul:false,cle:'',premier:true,defaut:false,ok:false,err:'',fil:'CABLE Output'};
const choisir=(l,v,f)=>l.find(d=>d.label===v)||f(l),vrai=d=>d.deviceId!=='default'&&d.deviceId!=='communications';
// VB-CABLE n'a pas le même nom sur tous les PC : « CABLE Input », ou « Haut-parleurs (VB-Audio Virtual Cable) ». Les versions récentes ajoutent « CABLE In 16 Ch »
const VB=/vb-audio (virtual |hi-fi )?cable|cable(-[a-d])? (in|out)(put)?\b/i,estFil=d=>VB.test(d.label);
const entreeFil=l=>l.find(d=>/cable(-[a-d])? input/i.test(d.label))||l.find(d=>estFil(d)&&!/16 ?ch/i.test(d.label))||l.find(estFil);
const sortieFil=l=>{const e=l.filter(d=>d.kind==='audioinput'&&vrai(d));return e.find(d=>/cable(-[a-d])? output/i.test(d.label))||e.find(estFil)};
const nomFil=d=>!d||/^cable output/i.test(d.label)?'CABLE Output':d.label;
async function appareils(){
 demarrer();
 if(!D.dc){
  const dc=D.dc=new AudioContext({sampleRate:ac.sampleRate}),t=ac.createMediaStreamDestination(),lim=dc.createDynamicsCompressor();
  lim.threshold.value=-4;lim.knee.value=4;lim.ratio.value=20;lim.attack.value=.002;lim.release.value=.2;
  B.sons.connect(t);B.fondD.connect(t);D.sons=dc.createGain();D.voix=dc.createGain();D.ecoute=dc.createAnalyser();D.sortie=dc.createAnalyser();D.fin=dc.createGain();
  // Le pont entre les deux moteurs reste noté dans D : sinon le navigateur l'efface en nettoyant sa mémoire pendant un arrêt du son, et Discord n'entend plus que la voix
  D.pont=dc.createMediaStreamSource(t.stream);D.pont.connect(D.sons).connect(lim);D.voix.connect(lim);lim.connect(D.sortie);lim.connect(D.fin).connect(D.bout=dc.createGain()).connect(dc.destination);await dc.setSinkId({type:'none'});
  for(const [i,c] of [ac,dc].entries())c.addEventListener('error',()=>{Object.assign(POULS[i],{x:c.currentTime,t:-1e9});setTimeout(prendrePouls,80)})}   // le gardien passe tout de suite
 let err='';try{(await navigator.mediaDevices.getUserMedia({audio:true})).getTracks().forEach(t=>t.stop())}catch(e){err='micro refusé ou absent'}
 const toutes=await navigator.mediaDevices.enumerateDevices(),tous=toutes.filter(vrai),I=tous.filter(d=>d.kind==='audioinput'&&!estFil(d)),O=tous.filter(d=>d.kind==='audiooutput'),H=O.filter(d=>!estFil(d));   // le câble n'est ni un micro ni un casque
 const mieux=l=>l.find(d=>/logitech|logi|g ?hub|g\d{3}|pro x/i.test(d.label)&&!CAB.test(d.label))||l.find(d=>!CAB.test(d.label));
 const mic=choisir(I,st.mic,mieux),casque=choisir(H,st.head,mieux),cable=choisir(O.filter(d=>d!==casque),st.cable,entreeFil);
 const remplir=(i,l,s)=>$(i).replaceChildren(...(s?[]:[new Option('Aucun','')]),...l.map(d=>new Option(d.label||'Appareil',d.label,false,d===s)));
 remplir('dm',I,mic);remplir('dh',H,casque);remplir('dk',O.filter(d=>d!==casque),cable);
 D.ids=[casque?casque.deviceId:'',cable?cable.deviceId:{type:'none'}];
 try{await ac.setSinkId(D.ids[0])}catch(e){err='casque indisponible'}
 try{await D.dc.setSinkId(sortieDe(1))}catch(e){err='câble indisponible'}
 if((mic?.deviceId||'')!==D.cle||!D.flux?.active){
  D.src?.disconnect();D.flux?.getTracks().forEach(t=>t.stop());D.src=D.flux=null;D.cle=mic?.deviceId||'';
  if(mic)try{D.flux=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:D.cle},echoCancellation:false,noiseSuppression:true,autoGainControl:false}});D.src=D.dc.createMediaStreamSource(D.flux);D.src.connect(D.voix);D.src.connect(D.ecoute);const f=D.flux,ne=Date.now();f.getAudioTracks()[0].onended=()=>{if(D.flux===f)setTimeout(relire,Date.now()-ne>8000?500:6000)}}catch(e){err='micro indisponible'}}   // un micro qui s'arrête tout seul est rouvert
 ac.resume();D.dc.resume();niveaux();
 Object.assign(D,{err,cable:!!cable,fil:nomFil(sortieFil(toutes))});if(!cable)LIGNE.etat=LIGNE.id='';
 // Un appareil par défaut a changé, ou un câble arrive : moteur neuf si besoin, puis contrôle du câble
 const def=toutes.filter(d=>!vrai(d)).map(d=>d.kind+d.deviceId+d.label).join('|');if(LIGNE.defauts!==null&&LIGNE.defauts!==def)LIGNE.change=true;LIGNE.defauts=def;
 if(!BR.etat&&(LIGNE.change||cable&&LIGNE.id!==cable.deviceId)){LIGNE.id=cable?.deviceId||'';controler(LIGNE.change?150:900)}
 const ok=pointVert();
 // Après l'installation du câble, Windows y envoie souvent le son de tout le PC : jeux et vidéos deviennent muets et partent sur Discord
 const mal=!!cable&&CAB.test(toutes.find(d=>d.kind==='audiooutput'&&d.deviceId==='default')?.label||'');$('dc-d').hidden=!mal;if(mal&&!D.defaut&&!$('d-disc').open){dire('Windows envoie le son de tout le PC dans le câble.',remettreCasque,'Corriger')}D.defaut=mal;return ok
}
// Le point vert et son texte
function pointVert(){
 const ok=D.ok=!!(D.cable&&D.flux&&!D.err&&!BR.etat&&!LIGNE.etat);$('b-disc').classList.toggle('ok',ok);
 $('ds').textContent=ok?'Prêt pour Discord':!D.cable?'Connecter à Discord':'Discord : '+(BR.etat||LIGNE.etat==='reprise'?'branchement en cours':LIGNE.etat==='muet'?'rouvrez l\'application':D.err||'aucun micro trouvé');etapes();return ok
}
let file=Promise.resolve();
const relire=()=>file=file.then(appareils).then(ok=>{if(D.premier&&!ok&&!st.vuDisc){st.vuDisc=true;sauver();ouvrir('d-disc')}D.premier=false}).catch(e=>{$('ds').textContent='Erreur audio : '+e.message});
// Quand Windows change d'appareil (câble installé, casque débranché, PC en veille), un moteur du son peut s'arrêter : plus rien ne sort, et resume() ne répond jamais.
// Vu sur un vrai Windows : le débrancher puis le rebrancher le relance. Son horloge doit toujours avancer, sinon on le soigne
const POULS=[{},{}];let soin=false;
const borne=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(no,ms,Error('sans réponse')))]).catch(()=>{});
const sortieDe=i=>i&&BR.etat?{type:'none'}:D.ids[i];   // 0 : le casque, 1 : le câble (pas pendant son installation)
const rebrancher=async(c,i)=>{await borne(c.setSinkId({type:'none'}),1500);await borne(c.setSinkId(sortieDe(i)),2500);await borne(c.resume(),900)};
const REMEDES=[rebrancher,rebrancher,async(c,i)=>{await borne(c.suspend(),900);await rebrancher(c,i)},async()=>{if(!mr){await borne(api.moteur(),2500);await delai(300)}await Promise.all([rebrancher(ac,0),rebrancher(D.dc,1)]);await borne(relire(),6000)}];
async function prendrePouls(){
 if(!D.dc||!D.ids||soin)return;const t=performance.now();
 for(const [i,c] of [ac,D.dc].entries()){
  const p=POULS[i],x=c.currentTime;
  if(x!==p.x){p.x=x;p.t=t;if(p.n&&t-p.d>3000){p.n=0;if(D.err)relire()}continue}
  if(t-p.t<(p.n>5?8000:1400))continue;
  if(!p.n)p.d0=t;soin=true;D.soins=(D.soins||0)+1;
  try{
   // Toujours muet après une demi-minute alors qu'un casque est là : on recharge la fenêtre, une fois par quart d'heure au plus
   if(p.n>3&&t-p.d0>(D.patience||25000)&&$('dh').value&&!mr&&!essai&&!BR.etat&&Date.now()-(+sessionStorage.getItem('recharge')||0)>9e5){sessionStorage.setItem('recharge',Date.now());ecrire();location.reload();return}
   await REMEDES[(p.n||0)%REMEDES.length](c,i)
  }finally{p.n=(p.n||0)+1;p.d=p.t=performance.now();soin=false}
 }
}
setInterval(prendrePouls,700);
// Vu sur un vrai Windows : quand la sortie par défaut change (câble installé, casque remis), le moteur du son de l'application se trompe souvent d'appareil. Ce qui part vers le câble
// arrive dans le casque, et Discord n'entend plus rien, sans aucune erreur. Se rebrancher ou recharger la page n'y change rien : il faut un moteur neuf (une petite coupure d'un tiers de seconde)
const LIGNE={etat:'',id:'',defauts:null,change:false,encours:false,h:0,n:0},delai=ms=>new Promise(r=>setTimeout(r,ms));
async function moteurNeuf(){
 if(mr||!D.dc)return false;soin=true;
 try{const r=await borne(api.moteur(),2500);if(!r?.ok)return false;LIGNE.n++;await delai(300);await Promise.all([rebrancher(ac,0),rebrancher(D.dc,1)])}finally{soin=false;for(const p of POULS)p.t=performance.now()}
 D.cle=null;await relire();return true   // le micro s'est arrêté avec l'ancien moteur : on le rouvre
}
// Contrôle : un son inaudible (18 000 Hz, très faible) entre dans le câble et doit en ressortir, là où Discord écoute
async function ressort(){   // true : il ressort ; false : le câble est muet ; null : impossible à savoir
 const dc=D.dc,s=sortieFil(await navigator.mediaDevices.enumerateDevices());if(!s)return null;
 const g=dc.createGain(),a=dc.createAnalyser();let f=null,o=null,src=null,tard=false;
 try{
  const m=navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:s.deviceId},echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  m.then(x=>{if(tard)x.getTracks().forEach(t=>t.stop())},()=>{});f=await Promise.race([m,delai(4000)]);if(!f){tard=true;return null}
  a.fftSize=4096;a.smoothingTimeConstant=0;src=dc.createMediaStreamSource(f);src.connect(a);
  const hz=Math.min(18000,dc.sampleRate*.4),k=Math.round(hz/dc.sampleRate*4096),d=new Float32Array(2048),t=dc.currentTime;
  o=dc.createOscillator();o.frequency.value=hz;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.002,t+.04);o.connect(g).connect(D.bout);o.start();
  for(let i=0;i<30;i++){await delai(60);a.getFloatFrequencyData(d);if(Math.max(d[k-1],d[k],d[k+1])>Math.max(-115,(d[k-14]+d[k+14]+d[k-22]+d[k+22])/4+15)||crete1(D.sortie)>.01&&crete1(a)>.003)return true}   // ou les sons en cours ressortent
  return false
 }catch(e){return null}finally{g.gain.setTargetAtTime(0,dc.currentTime,.01);setTimeout(()=>{try{o?.stop()}catch(e){}g.disconnect();src?.disconnect();f?.getTracks().forEach(t=>t.stop())},90)}
}
const verrou=()=>BR.etat||mr||essai;   // installation, enregistrement ou vérification en cours : on attend la fin
function controler(ms){clearTimeout(LIGNE.h);LIGNE.h=setTimeout(controlerLigne,ms)}
async function controlerLigne(){
 if(LIGNE.encours||!D.dc||verrou())return controler(2500);LIGNE.encours=true;let x=null;
 try{
  const fois=LIGNE.etat==='muet'&&!LIGNE.change?0:3;   // déjà trouvé muet : on regarde seulement s'il est revenu
  if(LIGNE.change){LIGNE.change=false;if(D.cable){LIGNE.etat='reprise';pointVert()}await moteurNeuf()}
  for(let i=0;D.cable;i++){
   x=await ressort();if(x!==false||i>=fois||verrou())break;
   LIGNE.etat='reprise';pointVert();await delai(i*1500);if(!await moteurNeuf())break}
 }finally{LIGNE.encours=false;LIGNE.etat=x===false&&D.cable?'muet':'';pointVert();if(LIGNE.change)controler(300);else if(LIGNE.etat)controler(60000)}
}
function niveaux(){
 if(!D.dc)return;const t=D.dc.currentTime;D.sons.gain.setTargetAtTime(D.seul?0:courbe(st.cv),t,.03);D.voix.gain.setTargetAtTime(st.mute?0:st.mv/100,t,.02);
 $('mute').setAttribute('aria-pressed',st.mute);$('mute').textContent=st.mute?'Micro coupé : rétablir':'Couper mon micro'
}
const couperMicro=()=>{st.mute=!st.mute;sauver();niveaux()};
$('b-disc').onclick=()=>ouvrir('d-disc');$('mute').onclick=couperMicro;
$('seul').title='Vos amis n\'entendent plus les sons ni la musique, seulement votre voix';
$('seul').onclick=()=>{D.seul=!D.seul;$('seul').setAttribute('aria-pressed',D.seul);niveaux();dire(D.seul?'Les sons et la musique ne vont plus sur Discord. Votre voix, si.':'Les sons et la musique vont de nouveau sur Discord.')};
for(const [i,k] of [['dm','mic'],['dh','head'],['dk','cable']])$(i).onchange=e=>{st[k]=e.target.value;sauver();relire()};
curseur('v-d','cv',niveaux);curseur('v-v','mv',niveaux);
$('e-di').onclick=()=>{st.mdis=!st.mdis;sauver();volumes();majEcran();dire(st.mdis?'Vos amis entendent la musique de fond.':'La musique de fond n\'est plus que pour vous.')};
// Petit son de test envoyé seulement dans le câble
$('dt').onclick=()=>{if(!D.dc)return;const o=D.dc.createOscillator(),g=D.dc.createGain(),t=D.dc.currentTime;o.frequency.setValueAtTime(660,t);o.frequency.setValueAtTime(880,t+.18);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.25,t+.02);g.gain.setValueAtTime(.25,t+.36);g.gain.linearRampToValueAtTime(0,t+.42);o.connect(g).connect(D.sortie);g.connect(D.fin);o.start(t);o.stop(t+.5);dire('Deux notes envoyées. Dans Discord, le cercle vert doit s\'allumer autour de votre photo.')};
// « Connecter à Discord » : trois étapes qui se cochent toutes seules
const BR={etat:'',pb:'',main:false,fenetre:false,absent:false,vu:null};
const DIS=/discord/i,NAV=/^(chrome|msedge|firefox|opera|brave|vivaldi)$/i;
const ETAT={telecharger:'Téléchargement depuis le site de VB-Audio…',accord:'Windows demande votre accord : cliquez sur « Oui », puis sur « Installer » si une autre fenêtre s\'ouvre. Rien ne s\'affiche ? Regardez dans la barre des tâches, en bas de l\'écran.',fenetre:'Cliquez sur « Oui », puis sur « Install Driver » dans la fenêtre de VB-CABLE.'};
function etapes(){
 const ec=(BR.vu?.ecoute||[]).filter(x=>x.actif&&(DIS.test(x.qui)||NAV.test(x.qui))),fil=x=>VB.test(x.micro),bon=ec.find(fil),autre=!bon&&ec.find(x=>DIS.test(x.qui));if(bon&&!st.discord){st.discord=true;sauver()}
 const regle=D.cable&&!autre&&!!(bon||st.discord),fait=[D.cable,regle,D.ok&&!!bon],ici=fait.indexOf(false);
 fait.forEach((f,i)=>{const l=$('et'+(i+1));l.classList.toggle('fait',f);l.classList.toggle('ici',i===ici)});$('od').classList.toggle('or',ici===1);$('dt').classList.toggle('or',ici===2);
 $('dc-e').textContent=!D.cable?'Trois étapes, à faire une seule fois. Vous, vous entendez déjà tous les sons.':!D.ok?'Un problème bloque l\'envoi vers Discord : '+(BR.etat||LIGNE.etat==='reprise'?'l\'application est en train de se brancher au câble':LIGNE.etat==='muet'?'rien ne ressort du câble. Fermez puis rouvrez l\'application, et redémarrez le PC si ça continue':D.err||'aucun micro trouvé')+'.':bon?'C\'est branché : Discord reçoit votre voix, vos sons et votre musique.':'Votre voix, vos sons et votre musique partent dans le câble.'+(regle?'':' Il reste à régler Discord.');
 $('et1-t').textContent=D.cable?'VB-CABLE est installé.':ETAT[BR.etat]||BR.pb||'VB-CABLE relie la soundboard à Discord. Un clic suffit : l\'application s\'occupe de tout.';
 $('gc').hidden=D.cable;$('gc').disabled=!!BR.etat;$('gc').textContent=BR.etat?'Installation…':BR.pb?'Réessayer':'Installer VB-CABLE';$('gm').hidden=D.cable||!BR.main;
 $('et2-e').textContent=D.fil;$('et2-s').textContent=$('dh').selectedOptions[0]?.textContent||'Votre casque';
 $('et2-t').textContent=BR.absent?'Discord n\'est pas installé sur ce PC. Si vous l\'utilisez dans un navigateur, faites ces réglages dans sa page.':bon?(DIS.test(bon.qui)?'Discord':'Votre navigateur')+' écoute bien le câble.':autre?'Discord écoute encore « '+autre.micro+' ». Changez le micro (périphérique d\'entrée) :':regle?'C\'est déjà réglé. Pour vérifier, voici ce que Discord doit avoir :':'Dans Discord, ouvrez les paramètres (la roue crantée), puis Voix et vidéo, et choisissez :';
 $('od').textContent=BR.absent?'Télécharger Discord':'Ouvrir les réglages de Discord';
 $('et3-t').textContent=bon?'Discord vous écoute. Parlez, puis lancez un son : vos amis doivent entendre les deux.':'Rejoignez un salon vocal, puis envoyez un son : le cercle vert doit s\'allumer autour de votre photo.'
}
$('gc').onclick=async()=>{
 if(BR.etat)return;BR.pb='';BR.etat='telecharger';etapes();const r=await api.cable({fenetre:BR.fenetre}),o=r.ok||{};
 // Le câble apparaît avant que Windows ait fini : on ne s'y branche qu'après, avec un moteur neuf
 if(o.cable){await relire();for(let i=0;i<20&&!D.cable;i++){await delai(400);await relire()}await delai(1500);await moteurNeuf();LIGNE.change=false}
 BR.etat='';if(o.cable)await relire();
 if(D.cable){st.discord=false;if(!$('d-disc').open)dire('VB-CABLE est installé. Il reste à régler Discord.',()=>ouvrir('d-disc'),'Continuer')}
 else if(o.ok)BR.pb='VB-CABLE est installé, mais Windows ne le montre pas encore. Redémarrez le PC, puis rouvrez cette application.';
 else if(o.err==='refus')BR.pb='Windows n\'a pas eu votre accord. Cliquez sur « Réessayer », puis sur « Oui ».';
 else if(o.err==='signature')BR.pb='Le fichier reçu n\'est pas celui de VB-Audio. Rien n\'a été installé.';
 else BR.pb=/ERR_|HTTP|fetch|abort|timeout/i.test(r.err||'')?panne(r.err):'L\'installation automatique n\'a pas marché ('+String(o.err||r.err||'sans réponse').slice(0,120)+').';
 if(!D.cable){BR.main=true;if(o.err!=='refus')BR.fenetre=true}etapes()
};
$('gm').onclick=()=>{api.open('cable');BR.pb='Téléchargez VB-CABLE, décompressez le fichier, puis clic droit sur VBCABLE_Setup_x64 et « Exécuter en tant qu\'administrateur ». Redémarrez ensuite le PC.';etapes()};
$('od').onclick=async()=>{const avant=BR.absent,r=await api.discord();BR.absent=!!r.ok?.absent;if(BR.absent&&avant)api.open('discord');etapes()};
// Remet le casque et le micro par défaut dans Windows ; si Windows refuse, ouvre ses réglages du son
async function remettreCasque(){const r=await api.defaut({sortie:$('dh').value,micro:$('dm').value});if(r.err){api.open('son');return dire('Dans la fenêtre de Windows, choisissez votre casque dans « Sortie ».')}if(await moteurNeuf())LIGNE.change=false;else await relire();if($('dc-d').hidden)dire('C\'est corrigé : le son du PC revient dans votre casque.')}
$('dc-w').onclick=remettreCasque;
api.onEtape(e=>{if(BR.etat){BR.etat=e;etapes()}});api.onEcoute(x=>{BR.vu=x;etapes()});
new MutationObserver(()=>{const o=$('d-disc').open;if(!o)BR.vu=null;api.ecoute(o);etapes()}).observe($('d-disc'),{attributeFilter:['open']});
navigator.mediaDevices.ondevicechange=()=>{clearTimeout(relire.t);relire.t=setTimeout(relire,600)};
// Le PC sort de veille : on relit les appareils, puis on contrôle le câble
let reveil=Date.now();setInterval(()=>{const t=Date.now();if(t-reveil>15000){LIGNE.id='';relire()}reveil=t},3000);
const tamp=new Float32Array(1024),crete1=a=>{a.getFloatTimeDomainData(tamp);let m=0;for(const x of tamp)m=Math.max(m,Math.abs(x));return m};let parole=0;
setInterval(()=>{
 if(!D.dc)return;const v=st.mute?0:crete1(D.ecoute);
 if($('d-disc').open){$('lv').firstChild.style.transform=`scaleX(${Math.min(1,v*1.5)})`;$('lk').firstChild.style.transform=`scaleX(${Math.min(1,crete1(D.sortie)*1.2)})`}
 if(st.dukv){if(v>.045)parole=Date.now();const p=Date.now()-parole<1100;if(p!==parle){parle=p;baisser()}}else if(parle){parle=false;baisser()}
},80);

// Touches qui marchent même pendant un jeu
async function touches(){const r=await api.keys(capt?[]:[...affectations().keys()]);if(r.ok?.length)dire('Déjà prise par un autre logiciel : '+r.ok.map(nomTouche).join(', ')+'. Choisissez une autre touche.')}
api.onKey(r=>{if(!essai)actionner(r)});

// Recherche : Kaamelott, MyInstants, Openverse, Wikimedia, ou n'importe quel lien
let avant;const chut=()=>{try{avant?.stop()}catch(e){}avant=null},info=t=>$('sm').textContent=t;
const fichierDe=async s=>{const t=$('sm').textContent,b=await lirePC(s.url,(n,tot)=>info('Téléchargement : '+pourcent(n,tot)));info(t);const x=(/\.(\w{2,4})$/.exec(new URL(s.url).pathname)||[])[1]||'mp3';return Object.assign(new File([b],s.name.replaceAll('/','-').replace(/\.+$/,'')+'.'+x,{type:b.type}),{de:'Téléchargés'})};
async function prendre(s){try{const f=await fichierDe(s),m=await ajouter([f]);if(m)throw Error(m);return true}catch(e){info(e.message);dire(e.message);return false}}
async function ecouter(s){chut();try{const f=await fichierDe(s);demarrer();chut();
 if(f.size>2e7){const a=new Audio(URL.createObjectURL(f));const n=ac.createMediaElementSource(a);n.connect(B.casque);avant={n,stop(){a.pause();URL.revokeObjectURL(a.src);a.removeAttribute('src')}};return await a.play()}
 const b=await decoder(f),n=ac.createBufferSource(),g=ac.createGain();n.buffer=b;g.gain.value=dB(await forcer(b));n.connect(g).connect(B.casque);n.start();avant=n}catch(e){info(e.message)}}
function resultats(l,ajoute){$('res')[ajoute?'append':'replaceChildren'](...l.map(s=>{
 const plus=el('button',{class:'or',txt:'Ajouter',onclick:async()=>{plus.disabled=true;plus.textContent='…';const ok=await prendre(s);plus.textContent=ok?'Ajouté':'Ajouter';plus.disabled=ok}});
 return el('li',{},el('span',{},s.name,el('small',{txt:[s.from,s.sec&&sec(s.sec)].filter(Boolean).join(', ')})),el('button',{txt:'Écouter',onclick:()=>ecouter(s)}),el('button',{txt:'Musique de fond',onclick:async e=>{const b=e.currentTarget;b.disabled=true;try{const n=await ajouterMusiques([await fichierDe(s)]);if(n){info('« '+s.name+' » est dans Musique de fond, Mes musiques.')}}catch(x){info(x.message)}b.disabled=false}}),plus)}))}
$('mm').append(...['Kaamelott','Christ cosmique','OSS 117','Star Wars','Lord of the rings','Harry Potter','Game of Thrones','Dragon Ball','Naruto','Pokémon','Mario','Minecraft','GTA','South Park'].map(n=>el('button',{txt:n,onclick:()=>chercher(n)})));
function chercher(t){ouvrir('d-add');$('sq').value=t||'';if(t)$('sf').requestSubmit();else $('sq').focus()}
// Noms souvent dictés ou écrits autrement
const corriger=t=>t.replace(/\b(ch?ri(st|s|t|e)?|crise)\s+cosmique\b/i,'Sylvain Durif').replace(/\b[ck]a+m+elot+e?\b/gi,'Kaamelott');
let tour=0;const SITES=['Kaamelott','MyInstants','Openverse','Wikimedia'];
$('sf').onsubmit=async e=>{
 e.preventDefault();const v=$('sq').value.trim(),n=++tour,la=()=>n===tour;if(!v)return;info('Recherche…');resultats([]);
 const trouves=l=>l+(l>1?' sons trouvés':' son trouvé');
 if(!/\s/.test(v)&&/^(https?:\/\/|www\.|[\w-]+(\.[\w-]+)+(\/|$))/i.test(v)){
  const r=await api.link(v);if(!la())return;if(r.err)return info(panne(r.err));
  if(r.ok.stream)return info('Ce site diffuse sans fichier à récupérer. Lancez la vidéo, puis cliquez sur « Enregistrer le son du PC ».');
  const l=r.ok.list;resultats(l);return info(l.length?trouves(l.length)+'.':'Aucun fichier son dans cette page. Cliquez sur « Ouvrir le lien », ou enregistrez le son du PC.')}
 // Chaque site répond à son rythme : ses sons s'ajoutent à la suite, sans déplacer ceux qui sont déjà là
 let total=0,reste=SITES.length;const muets=[];
 await Promise.all(SITES.map(async s=>{const r=await api.search({q:corriger(v),s});if(!la())return;reste--;
  if(r.err)muets.push(s);else{total+=r.ok.length;resultats(r.ok,true)}
  const sans=muets.length?' Sans réponse : '+muets.join(', ')+'.':'';
  info(reste?total?trouves(total)+'. La recherche continue…':'Recherche…':(total?trouves(total)+'.':muets.length===SITES.length?'Vérifiez votre connexion Internet.':'Aucun son trouvé pour « '+v+' ».')+(muets.length<SITES.length?sans:''))}))
};
$('aj').onclick=()=>chercher('');$('d-add').addEventListener('close',()=>{chut();tour++});
$('os').onclick=()=>api.open('https://www.myinstants.com/en/index/fr/');
$('ow').onclick=async()=>{const v=$('sq').value.trim(),r=/\.\w/.test(v)&&!/\s/.test(v)?await api.open(/^https?:/i.test(v)?v:'https://'+v):{err:1};if(r.err)info('Collez d\'abord un lien dans la case, par exemple www.exemple.com.')};
api.onFound(s=>!essai&&dire('Ajouter « '+s.name+' » à la soundboard ?',()=>prendre(s),'Ajouter'));

// Enregistrement de tout ce que le PC joue
let mr,rt;
$('rec').onclick=async()=>{
 if(mr)return mr.stop();
 let s;try{s=await navigator.mediaDevices.getDisplayMedia({video:true,audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){return dire('Windows a refusé l\'enregistrement du son du PC.')}
 const pistes=s.getAudioTracks();if(!pistes.length){s.getTracks().forEach(t=>t.stop());return dire('Aucun son du PC à enregistrer.')}
 const c=[],t0=Date.now(),temps=()=>$('rec').textContent='Arrêter ('+hms((Date.now()-t0)/1000)+')';
 mr=new MediaRecorder(new MediaStream(pistes),{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000});mr.ondataavailable=e=>c.push(e.data);
 const rec=mr;mr.onstop=async()=>{clearInterval(rt);mr=null;s.getTracks().forEach(t=>t.stop());$('rec').classList.remove('rouge');$('rec').textContent='Enregistrer le son du PC';
  if(rec.jeter)return api.rec(false);
  const d=new Date(),m=await ajouter([Object.assign(new File(c,'Extrait '+d.toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'}).replace(':',' h ')+'.weba',{type:'audio/webm'}),{de:'Enregistrés'})]);api.rec(false);if(m)dire(m)};
 mr.start(500);$('rec').classList.add('rouge');api.rec(true);temps();rt=setInterval(temps,500)
};

// Télécommande sur le téléphone
let tele=null,et=0,dern='';
function listeTele(){const o={
 cats:[['Favoris',st.fav.map(i=>pads.get(i)).filter(Boolean)],...st.listes.map(l=>[l.n,l.ids.map(i=>pads.get(i)).filter(Boolean).sort((a,b)=>l.sg.indexOf(l.sub[a.id])-l.sg.indexOf(l.sub[b.id])),p=>l.sub[p.id]||'']),...Object.keys(COUL).map(c=>{const t=titres(c);return[c,[...pads.values()].filter(p=>p.cat===c&&!p.arch),p=>t.includes(p.grp)?p.grp:'']})].map(([n,l,t])=>({n,l:l.filter(p=>!st.hid.includes(p.id)).map(p=>[p.id,p.nom,coul(p),logoDe(p),p.qui||'',+phrase(p),t?t(p):''])})).filter(c=>c.l.length),
 scenes:[...st.scenes,...SCENES.values()].map(s=>[s.id,s.n,coulScene(s),logoScene(s)]),mus:mus.map(t=>[t.id,t.name,coulMus(t),logo(t.id)]),
 hum:[...humeurs.values()].map(h=>['h-'+h.id,h.nom,CH[h.id],h.ico]),amb:[...ambs.values()].map(a=>[a.id,a.nom,'#4b3f52',a.ico])};
 // Le téléphone a déjà les logos du catalogue : on lui envoie seulement le dessin des autres
 o.ico=Object.fromEntries([...o.cats.flatMap(c=>c.l),...o.scenes,...o.mus].map(x=>x[3]).filter(n=>!DEPART.has(n)).map(n=>[n,ICO[n]]));return o}
function envoyer(){et=0;if(!tele)return;const f=fond(),e=JSON.stringify({j:F.joue,n:nomEnCours(),t:piste(f.pis)?.nom||'',s:!!f.hum,on:F.joue?[f.sc,f.hum&&'h-'+f.hum,...Object.keys(f.amb||{})].filter(Boolean):[],v:[...new Set(voix.map(v=>v.p.id))],vol:[st.svol,st.mvol,st.avol]});if(e!==dern){dern=e;api.teleEtat(e)}}
const etat=()=>{if(tele&&!et)et=setTimeout(envoyer,12)};
const majListe=()=>{if(tele&&!essai){clearTimeout(majListe.t);majListe.t=setTimeout(()=>api.teleListe(JSON.stringify(listeTele())),300)}};
api.onTele(m=>{
 if(essai)return essai.tele?.(m);
 if(m.a==='son'){const p=pads.get(m.i);if(p)jouer(p)}else if(m.a==='stop')toutArreter();else if(m.a==='pause')pauseFond();else if(m.a==='suite')suivante();
 else if(m.a==='fond'){if(typeof m.i==='string')fondId(m.i)}else if(m.a==='vol'&&['svol','mvol','avol'].includes(m.i)&&Number.isFinite(m.v)){st[m.i]=Math.round(Math.max(0,Math.min(100,m.v)));sauver();majCurseurs();volumes();etat()}
});
async function telecommande(on){
 const r=await api.tele(on);tele=r.ok||null;dern='';st.tele=!!tele;sauver();$('tele').textContent=tele?'Désactiver la télécommande':'Activer la télécommande';$('tele-z').hidden=!tele;
 if(r.err)return dire('La télécommande n\'a pas pu démarrer : '+r.err+'.');if(!tele)return;
 const q=qrcode(0,'M');q.addData(tele.url);q.make();const n=q.getModuleCount(),s=document.createElementNS('http://www.w3.org/2000/svg','svg'),p=document.createElementNS('http://www.w3.org/2000/svg','path');let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+3} ${y+3}h1v1h-1z`;s.setAttribute('viewBox',`0 0 ${n+6} ${n+6}`);s.setAttribute('shape-rendering','crispEdges');s.setAttribute('role','img');s.setAttribute('aria-label','Code à scanner avec le téléphone');p.setAttribute('d',d);p.setAttribute('fill','#000');s.append(p);
 $('tele-z').replaceChildren(s,el('div',{},el('p',{txt:'Scannez ce code avec l\'appareil photo du téléphone, ou tapez cette adresse :'}),el('p',{},el('b',{txt:tele.url})),el('p',{class:'note',txt:'Si Windows demande une autorisation, acceptez pour les réseaux privés. Ce code donne accès à votre soundboard : ne le partagez pas.'}),tele.autres.length&&el('p',{class:'note',txt:'Si ça ne marche pas, essayez : '+tele.autres.join(' ou ')})));
 api.teleListe(JSON.stringify(listeTele()));envoyer()
}
$('tele').onclick=()=>telecommande(!tele);

// « Copier tous les sons » : un fichier par son, rangé par catégorie et par titre dans Téléchargements\\Ma soundboard. Les sons ajoutés en font partie
const dossierDe=p=>{const l=!p.src&&st.listes.find(l=>l.ids.includes(p.id));return l?[l.n,l.sub[p.id]].filter(Boolean):p.cat==='Kaamelott'||p.grp?[p.cat,p.grp]:[p.cat]};   // vos sons vont dans le dossier de votre catégorie
async function sorte(b){const u=new Uint8Array(await b.slice(0,12).arrayBuffer()),t=String.fromCharCode(...u);return t.startsWith('RIFF')?'wav':t.startsWith('OggS')?'ogg':t.startsWith('fLaC')?'flac':u[0]===0x1a&&u[1]===0x45?'webm':t.slice(4,8)==='ftyp'?'m4a':'mp3'}
async function copierTout(){
 if(copierTout.va)return;copierTout.va=true;const b=$('co'),dit=t=>b.textContent=t,oui=r=>{if(r.err)throw Error(r.err);return r.ok};b.disabled=true;let n=0;
 try{
  dit('Copie en cours…');await lireArchives();const l=[...pads.values()].filter(p=>!st.hid.includes(p.id)),tot=l.length;oui(await api.copier({q:'debut'}));
  const cat=l.filter(p=>p.src);for(let i=0;i<cat.length;i+=40){n+=oui(await api.copier({q:'sons',l:cat.slice(i,i+40).map(p=>[dossierDe(p),p.nom,p.src])}));dit('Copie : '+n+' sur '+tot)}
  for(const p of l.filter(p=>!p.src&&!(essai&&p.gros))){const r=p.raw||await lireGarde(p);if(!r)continue;const f=new Blob([r]);for(let i=0,k=0;i<f.size;i+=32e6)k=oui(await api.copier({q:'bout',k,d:dossierDe(p),nom:p.nom,x:await sorte(f),b:new Uint8Array(await f.slice(i,i+32e6).arrayBuffer())}));n++;dit('Copie : '+n+' sur '+tot)}
  oui(await api.copier({q:'fin'}));dire(n+' sons copiés dans Téléchargements, dossier « Ma soundboard ».')
 }catch(e){dire(/ENOSPC/.test(e.message)?'Il n\'y a plus assez de place sur le disque.':'La copie s\'est arrêtée après '+n+' sons : '+e.message+'.')}
 copierTout.va=false;b.disabled=false;dit('Copier tous les sons')
}
$('co').onclick=copierTout;
// Mises à jour : l'application cherche à l'ouverture, puis toutes les 4 heures. Elles s'installent d'un clic, ou toutes seules à l'ouverture suivante
const MJ={e:'',ici:'2.5.1',v:'',pct:0,avant:false,notes:[],err:''},court=v=>v.replace(/^(\d+\.\d+)\.0$/,'$1');   // 2.5.0 s'écrit 2.5
function montrerMaj(x){
 Object.assign(MJ,x);const p=MJ.e==='prete',occupe=MJ.e==='cherche'||MJ.e==='charge',v='version '+court(MJ.v),ici='la version '+court(MJ.ici);
 $('b-maj').textContent=p?'Mise à jour prête':'Mises à jour';$('b-maj').classList.toggle('neuf',p);
 $('mj-e').textContent={cherche:'Recherche en cours…',charge:'Téléchargement de la '+v+' : '+(MJ.pct||0)+' %.',ajour:'Vous avez la dernière version : '+court(MJ.ici)+'.',prete:'La '+v+' est prête. L\'application se ferme et se rouvre en quelques secondes. Pendant un appel, votre voix est coupée ce temps-là. Vous pouvez aussi attendre : elle s\'installera à la prochaine ouverture.',
  grande:'La '+v+' est trop différente pour s\'installer toute seule. Il faut télécharger l\'application en entier, une seule fois.',ecartee:'La '+v+' n\'a pas marché sur ce PC. Vous gardez '+ici+'.',err:MJ.err?'Impossible : '+MJ.err+'.':'La recherche n\'a pas marché. Vérifiez votre connexion Internet, puis réessayez.'}[MJ.e]||'Vous avez '+ici+'.';
 $('mj-b').hidden=MJ.e!=='charge';$('mj-b').firstChild.style.transform=`scaleX(${(MJ.pct||0)/100})`;$('mj-re').hidden=!p;$('mj-ch').hidden=p;$('mj-ch').disabled=occupe;$('mj-av').hidden=!MJ.avant;
 $('mj-nt').hidden=!MJ.notes.length;$('mj-nt').textContent=p?'Nouveau dans la '+v:'Nouveau dans votre version';$('mj-l').replaceChildren(...MJ.notes.map(t=>el('li',{txt:t})));$('mj-au').setAttribute('aria-checked',st.maj)
}
async function chercherMaj(auto){const r=await api.maj({q:'chercher',auto});montrerMaj(r.ok||{e:'err',err:''});if(auto&&MJ.e==='prete'&&!essai&&!$('d-maj').open)dire('La mise à jour '+court(MJ.v)+' est prête.',installerMaj,'Installer')}
async function installerMaj(){if(mr)return dire('Arrêtez d\'abord l\'enregistrement en cours.');ecrire();$('mj-re').disabled=true;const r=await api.maj({q:'ouvrir'});if(r.err){$('mj-re').disabled=false;montrerMaj({e:'err',err:r.err})}}
async function colisMaj(f){ouvrir('d-maj');const r=await api.maj({q:'fichier',b:new Uint8Array(await f.arrayBuffer())});montrerMaj(r.ok||{e:'err',err:r.err});if(MJ.e==='ajour')dire('Vous avez déjà cette version, ou une plus récente.')}
api.onMaj(montrerMaj);$('b-maj').onclick=()=>{montrerMaj();ouvrir('d-maj')};$('mj-ch').onclick=()=>chercherMaj();$('mj-re').onclick=installerMaj;
$('mj-au').onclick=()=>{st.maj=!st.maj;sauver();montrerMaj()};$('mj-f').onchange=e=>{const f=e.target.files[0];if(f)colisMaj(f);e.target.value=''};
$('mj-av').onclick=async()=>{if(mr)return dire('Arrêtez d\'abord l\'enregistrement en cours.');ecrire();const r=await api.maj({q:'revenir'});if(r.err)montrerMaj({e:'err',err:r.err})};
async function suiviMaj(){
 const r=(await api.maj({q:'etat'})).ok;if(!r)return;montrerMaj(r);const voir=()=>ouvrir('d-maj');
 if(r.retour)dire('La version '+court(r.retour)+' n\'a pas marché sur ce PC. La version '+court(r.ici)+' est de retour.',voir,'Voir');else if(st.vue&&st.vue!==r.ici)dire('Version '+court(r.ici)+' installée.',voir,'Nouveautés');
 if(st.vue!==r.ici){st.vue=r.ici;sauver()}if(st.maj)setTimeout(()=>{if(!essai)chercherMaj(true)},7000);setInterval(()=>{if(st.maj&&!essai)chercherMaj(true)},144e5)
}
// « Tout vérifier », partie Windows : appareils, câble de Discord, touches, recherche, enregistrement, télécommande
async function verifier({noter,appui,regle1,donner,ferme,jusqua,dodo,R,bip,neufs}){
 const ouvert0=api.open,cherche0=api.search,lieu=[],cr=(a,ms,min)=>jusqua(()=>crete1(a)>min,ms);api.open=async w=>{lieu.push(w);return{ok:1}};
 const vrais={cable:api.cable,discord:api.discord,defaut:api.defaut};for(const [k,n,o] of [['cable','installer',{err:'refus'}],['discord','discord',{absent:false}],['defaut','defaut',1]])api[k]=async()=>{lieu.push(n);return{ok:o}};
 const oui=(n,ok,pb)=>noter(n,ok?'':pb);
 try{
  // Appareils et câble
  R.groupe='Discord et votre casque';R.dit='';await appui('Fenêtre Discord','b-disc',()=>$('d-disc').open);await relire();
  oui('Micro trouvé',D.flux?.active,'aucun micro : branchez votre casque, puis recommencez');oui('Casque choisi',$('dh').value,'aucun casque ni haut-parleur trouvé');
  const cable=!!$('dk').value;oui('VB-CABLE installé',cable,'il manque : cliquez sur « Connecter à Discord », puis sur « Installer VB-CABLE »');oui('Windows garde votre casque comme sortie',$('dc-d').hidden,'Windows envoie le son de tout le PC dans le câble : cliquez sur « Discord » pour corriger');
  for(const [i,k,n] of [['dm','mic','Choix du micro'],['dh','head','Choix du casque'],['dk','cable','Choix du câble']]){const v=$(i).value;st[k]='';await regle1(n,i,v,()=>st[k]===v,'change');await file}
  if(!$('gc').hidden){lieu.length=0;await appui('Installer VB-CABLE','gc',()=>lieu[0]==='installer'&&!BR.etat&&!$('gm').hidden);await appui('Le faire à la main','gm',()=>lieu.includes('cable'));Object.assign(BR,{pb:'',main:false,fenetre:false});etapes()}else for(const i of ['gc','gm'])R.vus.add(i);
  lieu.length=0;await appui('Ouvrir les réglages de Discord','od',()=>lieu[0]==='discord');
  if(D.flux?.active){st.mute=false;niveaux();oui('Votre micro capte du son',await cr(D.ecoute,2500,.0004)>=0,'il ne capte rien : vérifiez l\'interrupteur du micro sur le casque')}
  await appui('Envoyer un son de test vers Discord','dt',()=>crete1(D.sortie)>.05);await dodo(450);
  // Le vrai trajet : un son envoyé dans CABLE Input doit ressortir de CABLE Output, là où Discord écoute
  if(cable){const s=sortieFil(await navigator.mediaDevices.enumerateDevices());let f=null,pb='« CABLE Output » n\'est pas dans la liste : redémarrez le PC';
   const passe=async()=>{try{st.mute=true;niveaux();f=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:s.deviceId},echoCancellation:false,noiseSuppression:false,autoGainControl:false}});const a=D.dc.createAnalyser(),src=D.dc.createMediaStreamSource(f);src.connect(a);D.fin.gain.setValueAtTime(1,D.dc.currentTime);await dodo(200);const bruit=crete1(a);$('dt').click();pb=await jusqua(()=>crete1(a)>Math.max(.02,bruit*2),2500)<0?'rien ne ressort du câble : redémarrez le PC':'';src.disconnect()}catch(e){pb='le câble ne répond pas ('+(e.message||e.name)+')'}finally{f?.getTracks().forEach(t=>t.stop());D.fin.gain.setValueAtTime(0,D.dc.currentTime)}};
   if(s){await passe();if(/rien ne/.test(pb)&&await moteurNeuf())await passe()}
   noter('Le son traverse le câble jusqu\'à Discord',pb)}
  if($('dc-d').hidden)R.vus.add('dc-w');else{lieu.length=0;await appui('Remettre le casque dans Windows','dc-w',()=>lieu[0]==='defaut')}await ferme('d-disc');
  st.mute=false;niveaux();await appui('Couper mon micro','mute',()=>st.mute&&/rétablir/.test($('mute').textContent)&&D.voix.gain.value<.2);await appui('Rétablir mon micro','mute',()=>!st.mute&&D.voix.gain.value>.1*st.mv/100);
  D.seul=false;niveaux();await appui('Pour moi seul','seul',()=>D.seul&&D.sons.gain.value<.5);await appui('Pour moi seul (enlever)','seul',()=>!D.seul&&D.sons.gain.value>.1);
  // Touches
  R.groupe='Touches';const t=[...affectations().keys()],r=await api.keys(t);oui('Vos '+t.length+' touches sont libres',!r.ok?.length,'déjà prises par un autre logiciel : '+(r.ok||[]).map(nomTouche).join(', '));await api.keys([]);
  // Recherche et ajout
  R.groupe='Trouver des sons';mode('sons');await appui('Ajouter un son','aj',()=>$('d-add').open);
  api.search=async()=>({ok:[]});for(const b of [...$('mm').children])await appui('Idée « '+b.textContent+' »',b,()=>$('sq').value===b.textContent&&/Recherche|Aucun/.test($('sm').textContent));api.search=cherche0;tour++;
  await regle1('Case de recherche','sq','C\'est pas faux',()=>$('sq').value.length>5);await appui('Chercher','go',()=>/trouvé|Vérifiez|Aucun/.test($('sm').textContent)&&!/continue/.test($('sm').textContent),16000);const muets=/Sans réponse : ([^.]*)/.exec($('sm').textContent)?.[1];
  const li=()=>[...$('res').querySelectorAll('li')].find(l=>/Kaamelott/.test(l.textContent))||$('res').querySelector('li');
  if(!li()){R.hors=true;noter('La recherche trouve des sons',$('sm').textContent)}else{
   if(muets)R.infos.push('N\'ont pas répondu à la recherche : '+muets+'.');const b=i=>li().querySelectorAll('button')[i],n=pads.size,m=mus.length;
   await appui('Écouter un résultat',()=>b(0),()=>avant,12000);chut();
   await appui('Ajouter un résultat',()=>b(2),()=>pads.size>n&&$('d-logo').open,15000);essai.marquer([...pads.keys()].slice(n));await ferme('d-logo');
   await appui('Mettre un résultat en musique de fond',()=>b(1),()=>mus.length>m&&$('d-logo').open,15000);essai.marquer(mus.slice(m).map(t=>t.id));if($('d-logo').open)await ferme('d-logo');if(!$('d-add').open)$('d-add').showModal()}
  lieu.length=0;await appui('Ouvrir le site MyInstants','os',()=>/myinstants/.test(lieu[0]));lieu.length=0;$('sq').value='www.exemple.com/page';await appui('Ouvrir le lien','ow',()=>lieu[0]==='https://www.exemple.com/page');
  // Enregistrement : l'application joue une note dans le casque, et doit la retrouver dans ce qu'elle enregistre
  R.groupe='Enregistrer le son du PC';const o=ac.createOscillator(),g=ac.createGain(),k=pads.size;g.gain.value=.12;o.frequency.value=520;o.connect(g).connect(B.casque);
  if(await appui('Démarrer','rec',()=>mr?.state==='recording',9000)){B.fin.gain.setValueAtTime(1,ac.currentTime);o.start(ac.currentTime+.2);o.stop(ac.currentTime+1.5);await dodo(1900);B.fin.gain.setValueAtTime(0,ac.currentTime);R.dit='';
   await appui('Arrêter et garder l\'extrait','rec',()=>!mr&&(pads.size>k&&$('d-logo').open||R.dit),9000);const p=[...pads.keys()].slice(k);essai.marquer(p);oui('L\'extrait contient le son du PC',p.length||!$('dc-d').hidden,R.dit||'il est vide');if($('d-logo').open)await ferme('d-logo')}
  if($('d-add').open)await ferme('d-add');
  // Mises à jour, sans rien installer
  R.groupe='Mises à jour';const maj0=api.maj,mj=[],vu={...MJ};await appui('Mises à jour','b-maj',()=>$('d-maj').open&&/version/.test($('mj-e').textContent));
  api.maj=async o=>{mj.push(o.q);return{ok:o.q==='chercher'?{e:'prete',v:'9.9.9',notes:['Essai']}:o.q==='fichier'?{e:'ajour'}:1}};
  try{const o=st.maj;await appui('Chercher à chaque ouverture','mj-au',()=>st.maj===!o);await appui('Chercher à chaque ouverture (remettre)','mj-au',()=>st.maj===o);montrerMaj({e:'',v:'',notes:[]});
   await appui('Chercher une mise à jour','mj-ch',()=>mj.includes('chercher')&&!$('mj-re').hidden&&/9\.9\.9/.test($('mj-e').textContent));await appui('Installer maintenant','mj-re',()=>mj.includes('ouvrir'));$('mj-re').disabled=false;
   await donner('Un fichier de mise à jour','mj-f',[new File(['x'],'essai.maj')],()=>mj.includes('fichier'));montrerMaj({avant:true});await appui('Revenir à la version d\'avant','mj-av',()=>mj.includes('revenir'))}finally{api.maj=maj0;montrerMaj({err:'',pct:0,...vu})}await ferme('d-maj');
  // Télécommande
  R.groupe='Tous les sons en fichiers';await appui('Réglages','b-reg',()=>$('d-reg').open);const cop=[],copier0=api.copier;api.copier=async o=>{cop.push(o.q);return{ok:o.l?.length||1}};   // sans rien écrire
  try{await appui('Copier tous les sons','co',()=>cop.at(-1)==='fin'&&!$('co').disabled,20000)}finally{api.copier=copier0}
  R.groupe='Télécommande du téléphone';const active=!!tele;
  if(!active)await appui('Activer la télécommande','tele',()=>tele&&!$('tele-z').hidden&&$('tele-z').querySelector('svg path'),6000);else R.vus.add('tele');
  if(tele){const e=await api.teleEssai();noter('La page du téléphone répond',e.err||'')}
  if(!active&&tele)await appui('Désactiver la télécommande','tele',()=>!tele&&$('tele-z').hidden);await ferme('d-reg');
 }finally{api.open=ouvert0;api.search=cherche0;Object.assign(api,vrais);chut();if(mr){mr.jeter=true;mr.stop();await dodo(300)}await file}
}
const couper=x=>{if(D.fin)D.fin.gain.setValueAtTime(x?0:1,D.dc.currentTime+(x?0:.15));if(x)api.keys([]);else{niveaux();relire()}};
api.ecoute(false);   // au cas où la fenêtre vient d'être rechargée
Object.assign(PC,{verifier,couper,lire:lirePC,touches:()=>{touches();majListe()},etat,liste:majListe,colis:colisMaj,chercher,haut:v=>api.haut(v),micro:couperMicro,pret(){touches();relire();if(st.haut)api.haut(true);if(st.tele)telecommande(true);api.pret();suiviMaj()}});
