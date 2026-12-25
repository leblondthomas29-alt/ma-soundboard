# Fabrique app/index.html à partir de la version web + les ajouts PC
import re
h=open('/home/user/soundboard-pc/base.html',encoding='utf8').read()
def R(a,b,n=1):
    global h
    assert h.count(a)==n,(h.count(a),a[:80]); h=h.replace(a,b)
h=re.sub(r'<meta name="claude:search".*?>\n','<meta http-equiv="Content-Security-Policy" content="default-src \'self\'; script-src \'self\' \'unsafe-inline\'; style-src \'self\' \'unsafe-inline\'; media-src blob:">\n',h)
h=re.sub(r'<link rel="stylesheet".*?>\n','',h)
R('<style>','''<style>
@font-face{font-family:Rubik;src:url(rubik.woff2);font-weight:300 900}
.btns{display:flex;flex-wrap:wrap;gap:8px}
select{font:inherit;color:var(--txt);background:#150f18;border:2px solid #7d6e82;border-radius:10px;min-height:44px;padding:4px 8px;width:100%}
#dc{background:var(--box2);border-radius:14px;padding:12px 16px;margin-bottom:18px}
#dc summary{cursor:pointer;font-weight:700;min-height:32px;display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center}
#dc summary::before{content:"";width:14px;height:14px;border-radius:50%;background:#f04a2f}#dc.ok summary::before{background:#5fe08a}
#dc button{background:var(--txt);color:var(--box)}#dc #mute[aria-pressed=true]{background:#f04a2f;color:#1d0a05}
.dg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px 20px;margin-top:12px}.dg label{display:grid;gap:4px}
#lv{height:8px;border-radius:4px;background:#150f18;overflow:hidden}#lv i{display:block;height:100%;background:#5fe08a;transform:scaleX(0);transform-origin:0 0}
#dc ol{margin:12px 0;padding-left:22px;max-width:75ch}#dc a{color:inherit}
dialog{border:0;border-radius:20px;background:var(--box);color:var(--txt);padding:22px;width:min(680px,calc(100vw - 32px));max-height:86vh}
dialog::backdrop{background:#000a}dialog h2{margin:0;font-size:26px}
dialog form{display:flex;gap:8px;margin:14px 0}dialog input{flex:1;min-height:44px;font-size:16px;border:2px solid #7d6e82;border-radius:10px;background:#150f18;color:var(--txt);padding:6px 14px}
.hd{display:flex;justify-content:space-between;align-items:center;gap:12px}
#go,.plus{background:#ffcb1f;color:#1d1520;font-weight:700}
#res{list-style:none;margin:0;padding:0}#res li{display:flex;gap:8px;align-items:center;padding:8px 0;border-top:1px solid #55485b}#res span{flex:1;overflow-wrap:anywhere}
@media(max-width:760px){.dg{grid-template-columns:minmax(0,1fr)}}''')
R('<label class="add">Ajouter mes sons','<div class="btns"><button id="mi">Sons MyInstants</button><label class="add">Ajouter des fichiers')
R('multiple></label></header>','multiple></label></div></header>')
R('<div id="top">','''<details id="dc"><summary><span id="ds">Recherche des appareils…</span></summary>
<div class="dg"><label for="dm">Mon micro<select id="dm"></select><span id="lv"><i></i></span></label><label for="dh">Mon casque<select id="dh"></select></label><label for="dk">Câble vers Discord<select id="dk"></select></label>
<label for="mv">Volume de ma voix<input id="mv" type="range" min="0" max="200" step="5"></label><label for="cv">Volume des sons sur Discord<input id="cv" type="range" min="0" max="150" step="5"></label><div class="btns" style="align-self:end"><button id="mute">Couper mon micro</button></div></div>
<ol><li>Installez VB-CABLE (gratuit) : décompressez le fichier, clic droit sur VBCABLE_Setup_x64, « Exécuter en tant qu'administrateur », puis redémarrez le PC.</li><li>Dans Discord, ouvrez Paramètres, puis Voix et vidéo. Périphérique d'entrée : <b>CABLE Output</b>. Périphérique de sortie : votre casque Logitech.</li><li>Au même endroit, désactivez la suppression du bruit, l'annulation d'écho et le contrôle automatique du gain. Sinon Discord coupe les bruitages.</li><li>Gardez cette application ouverte : votre voix passe par elle.</li></ol>
<div class="btns"><button id="gc">Télécharger VB-CABLE</button></div></details>
<div id="top">''')
R('Volume<input id="vol"','Mon casque<input id="vol"')
R('grid-template-columns:76px 1fr 54px','grid-template-columns:92px 1fr 54px')
R('Tout arrêter (Échap)</button>','</button>')
h=re.sub(r'<p id="help">.*?</p>','<p id="help">Les touches marchent partout, même pendant un jeu. Un pad qui joue s\'arrête quand on appuie à nouveau. Pour choisir une touche : cliquez sur un pad, puis sur « Touche », et appuyez sur Ctrl avec la touche voulue. Vos sons sont enregistrés sur ce PC.</p>',h)
R('</main>','''</main><dialog id="dlg" aria-labelledby="dt"><div class="hd"><h2 id="dt">Sons MyInstants</h2><button id="cl">Fermer</button></div>
<form id="sf"><input id="sq" placeholder="Nom du son, ou lien MyInstants" aria-label="Nom du son ou lien MyInstants"><button id="go">Chercher</button></form>
<p id="sm" role="status">« Écouter » ne joue que dans votre casque.</p><ul id="res"></ul><button id="os">Ouvrir le site MyInstants</button></dialog>''')
# touches
R("const KEYS='azertyqsdfghwxcvbnuiopjk';","const label=k=>k.replace('Control','Ctrl').replace(/num(\\d)/,'Pavé $1').replaceAll('+',' + ');\nconst accel=e=>{const c=e.keyCode,k=c>=65&&c<=90||c>=48&&c<=57?String.fromCharCode(c):c>=96&&c<=105?'num'+(c-96):c>=112&&c<=123?'F'+(c-111):'';return k&&['Control',e.altKey&&'Alt',e.shiftKey&&'Shift',k].filter(Boolean).join('+')};")
R("def:KEYS[i]","def:i<11?'Control+F'+(i+1):''")
R("fav:[],loop:[],keys:{},pv:{}}","fav:[],loop:[],keys:{},pv:{},stop:'Control+F12',mic:'',head:'',cable:'',mv:100,cv:80,mute:false}")
R("'Touche : '+k.toUpperCase()","'Touche : '+label(k)")
R("Appuyez sur une touche…","Appuyez sur Ctrl + une touche…")
R("textContent=k.toUpperCase()","textContent=label(k).replaceAll(' + ','+')")
R("$('solo').setAttribute('aria-pressed',st.solo);","$('solo').setAttribute('aria-pressed',st.solo);$('stop').textContent='Tout arrêter ('+label(st.stop)+')';")
R("const used=pads.map(keyOf);p.def='';st.keys[p.id]=[...'lm1234567890'].find(k=>!used.includes(k))||'';","p.def='';")
R("if(lp&&mine.length)","if(mine.length)")
a=h.index("addEventListener('keydown'"); b=h.index("const ro=new Res")
h=h[:a]+r'''const RISK='CVXZASYF';
async function sync(){const l=bind?[]:[...new Set([st.stop,...pads.map(keyOf)].filter(Boolean))],r=await pc.keys(l);if(r.ok?.length)say('Déjà prise par un autre logiciel : '+r.ok.map(label).join(', ')+'. Choisissez une autre touche.')}
pc.onKey(k=>{if(k===st.stop)return stopAll();const p=pads.find(p=>keyOf(p)===k);if(p)play(p)});
function setBind(b){bind=b;sync();panel()}
addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(bind){e.preventDefault();setBind(false)}return}
 if(!bind||['Control','Alt','AltGraph','Shift','Tab'].includes(e.key))return;e.preventDefault();
 if(e.key==='Delete'||e.key==='Backspace'){if(bind!=='stop'){st.keys[sel.id]='';save();setBind(false);draw()}return}
 const k=e.ctrlKey&&accel(e);if(!k)return say('Il faut Ctrl + une lettre, un chiffre, F1 à F12 ou le pavé numérique.');
 const old=bind==='stop'?st.stop:keyOf(sel),o=pads.find(p=>keyOf(p)===k&&(bind==='stop'||p!==sel));
 if(bind!=='stop'&&k===st.stop)return say('Cette touche sert à tout arrêter.');
 if(o)st.keys[o.id]=old;if(bind==='stop')st.stop=k;else st.keys[sel.id]=k;save();setBind(false);draw();
 if(o)say('Touche échangée avec « '+o.name+' ».');else if(/^Control\+.$/.test(k)&&RISK.includes(k.at(-1)))say(label(k)+' ne marchera plus dans vos autres logiciels tant que la soundboard est ouverte.')
});

// Appareils : ac joue dans le casque, dc mélange voix + sons vers le câble que Discord écoute
let dc,cg,mg,ms,micS,an,mk='';
const CAB=/cable|vb-audio|voicemeeter/i,skip=d=>d.deviceId==='default'||d.deviceId==='communications';
const pick=(l,want,f)=>l.find(d=>d.label===want)||f(l);
async function devices(){
 boot();
 if(!dc){dc=new AudioContext({sampleRate:ac.sampleRate});const t=ac.createMediaStreamDestination(),lim=dc.createDynamicsCompressor();bus.send.connect(t);cg=dc.createGain();mg=dc.createGain();an=dc.createAnalyser();dc.createMediaStreamSource(t.stream).connect(cg).connect(lim);mg.connect(lim);lim.connect(dc.destination);await dc.setSinkId({type:'none'})}
 let err='';try{(await navigator.mediaDevices.getUserMedia({audio:true})).getTracks().forEach(t=>t.stop())}catch(e){err='micro refusé ou absent'}
 const all=await navigator.mediaDevices.enumerateDevices(),I=all.filter(d=>d.kind==='audioinput'&&!skip(d)),O=all.filter(d=>d.kind==='audiooutput'&&!skip(d));
 const best=l=>l.find(d=>/logitech|logi|g ?hub|g\d{3}|pro x/i.test(d.label)&&!CAB.test(d.label))||l.find(d=>!CAB.test(d.label));
 const mic=pick(I,st.mic,best),head=pick(O,st.head,best),cab=pick(O.filter(d=>d!==head),st.cable,l=>l.find(d=>/cable input/i.test(d.label)));
 const fill=(id,l,s)=>$(id).replaceChildren(...(s?[]:[new Option('Aucun','')]),...l.map(d=>new Option(d.label||'Appareil',d.label,false,d===s)));
 fill('dm',I,mic);fill('dh',O,head);fill('dk',O.filter(d=>d!==head),cab);
 try{await ac.setSinkId(head?head.deviceId:'')}catch(e){err='casque indisponible'}
 try{await dc.setSinkId(cab?cab.deviceId:{type:'none'})}catch(e){err='câble indisponible'}
 if((mic?.deviceId||'')!==mk||!micS?.active){ms?.disconnect();micS?.getTracks().forEach(t=>t.stop());ms=micS=null;mk=mic?.deviceId||'';
  if(mic)try{micS=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:mk},echoCancellation:false,noiseSuppression:true,autoGainControl:false}});ms=dc.createMediaStreamSource(micS);ms.connect(mg);ms.connect(an)}catch(e){err='micro indisponible'}}
 ac.resume();dc.resume();levels();
 const ok=cab&&micS&&!err;$('dc').classList.toggle('ok',!!ok);
 $('ds').textContent=ok?'Prêt pour Discord : voix et sons envoyés dans le câble':!cab?'Discord : il manque VB-CABLE (cliquez pour voir les étapes)':'Discord : '+(err||'aucun micro trouvé');
 return ok}
let busy=Promise.resolve(),first=true;
const refresh=()=>busy=busy.then(devices).then(ok=>{if(first&&!ok)$('dc').open=true;first=false}).catch(e=>{$('ds').textContent='Erreur audio : '+e.message});
function levels(){if(!dc)return;cg.gain.value=(st.cv/100)**1.6;mg.gain.value=st.mute?0:st.mv/100;$('mute').setAttribute('aria-pressed',st.mute);$('mute').textContent=st.mute?'Micro coupé : rétablir':'Couper mon micro'}
for(const [i,k] of [['dm','mic'],['dh','head'],['dk','cable']])$(i).onchange=e=>{st[k]=e.target.value;save();refresh()};
for(const k of ['mv','cv']){$(k).value=st[k];$(k).oninput=e=>{st[k]=+e.target.value;save();levels()}}
$('mute').onclick=()=>{st.mute=!st.mute;save();levels()};$('gc').onclick=()=>pc.open('cable');
navigator.mediaDevices.ondevicechange=()=>{clearTimeout(refresh.t);refresh.t=setTimeout(refresh,600)};
const buf8=new Float32Array(1024);setInterval(()=>{if(!an||!$('dc').open)return;an.getFloatTimeDomainData(buf8);let m=0;for(const x of buf8)m=Math.max(m,Math.abs(x));$('lv').firstChild.style.transform=`scaleX(${st.mute?0:Math.min(1,m*1.5)})`},80);

// MyInstants
let pre;const hush=()=>{try{pre?.stop()}catch(e){}pre=null};
const fail=e=>/HTTP 403|HTTP 503|HTTP 429/.test(e)?'MyInstants bloque la recherche. Utilisez « Ouvrir le site MyInstants » : jouez un son là-bas et je proposerai de l\'ajouter.':/ERR_|fetch|abort|timeout/i.test(e)?'MyInstants ne répond pas. Vérifiez votre connexion Internet.':'Impossible : '+e+'.';
async function grab(s){const r=await pc.sound(s.url);if(r.err)throw Error(fail(r.err));return r.ok}
async function take(s){try{const d=await grab(s);await add([new File([d],s.name+'.mp3')]);return true}catch(e){$('sm').textContent=e.message;say(e.message)}}
function rows(l){$('res').replaceChildren(...l.map(s=>{const li=document.createElement('li'),n=document.createElement('span'),a=document.createElement('button'),b=document.createElement('button');n.textContent=s.name;a.textContent='Écouter';b.textContent='Ajouter';b.className='plus';
 a.onclick=async()=>{hush();try{const x=await decode((await grab(s)).buffer);hush();pre=ac.createBufferSource();pre.buffer=x;pre.connect(bus.mon);pre.start()}catch(e){$('sm').textContent=e.message}};
 b.onclick=async()=>{b.disabled=true;b.textContent='…';b.textContent=await take(s)?'Ajouté':'Ajouter';b.disabled=b.textContent==='Ajouté'};li.append(n,a,b);return li}))}
$('mi').onclick=()=>$('dlg').showModal();$('cl').onclick=()=>$('dlg').close();$('dlg').onclose=hush;$('os').onclick=()=>pc.open('site');
$('sf').onsubmit=async e=>{e.preventDefault();const v=$('sq').value.trim();if(!v)return;$('sm').textContent='Recherche…';rows([]);
 const url=/myinstants\.com/i.test(v),r=await(url?pc.link(v):pc.search(v));if($('sq').value.trim()!==v)return;
 if(r.err)return $('sm').textContent=fail(r.err);const l=url?[r.ok]:r.ok;rows(l);$('sm').textContent=l.length?l.length+(l.length>1?' sons trouvés':' son trouvé'):'Aucun son trouvé pour « '+v+' ».'};
pc.onFound(s=>say('Ajouter « '+s.name+' » à la soundboard ?',()=>take(s),'Ajouter'));
'''+h[b:]
R("bind=!bind;panel()","setBind(!bind)")
R("$('stop').onclick=stopAll;","$('stop').onclick=stopAll;$('stop').title='Clic droit pour changer la touche';$('stop').oncontextmenu=e=>{e.preventDefault();setBind('stop');say('Appuyez sur Ctrl + la nouvelle touche pour tout arrêter.')};")
R("function say(t,u){","function say(t,u,l='Annuler'){$('undo').textContent=l;")
R("out.connect(lim).connect(ac.destination);bus.out=out;","out.connect(lim);bus.send=lim;bus.mon=ac.createGain();lim.connect(bus.mon).connect(ac.destination);bus.out=bus.mon;")
R("if(ok){st.cat","if(ok){sync();st.cat")
R("draw();load(sel).then(panel);","draw();load(sel).then(panel);sync();refresh();")
R("if(l.length)draw()})","if(l.length){draw();sync()}})")
R("draw();\n say('« '+p.name+' » supprimé.',()=>{","draw();sync();\n say('« '+p.name+' » supprimé.',()=>{setTimeout(sync);")
h=re.sub(r"const hot=.*\n","",h)
# --- version 1.1 : plusieurs sites, vidéos, enregistrement, découpe, volume automatique
R('<button id="mi">Sons MyInstants</button>','<button id="mi">Trouver des sons</button><button id="rec">Enregistrer le son du PC</button>')
R('accept="audio/*"','accept="audio/*,video/*"')
R('Sons MyInstants</h2>','Trouver des sons</h2>')
R('placeholder="Nom du son, ou lien MyInstants" aria-label="Nom du son ou lien MyInstants"','placeholder="Nom du son, ou lien de n\'importe quel site" aria-label="Nom du son ou lien"')
R('« Écouter » ne joue que dans votre casque.','Recherche sur MyInstants, Openverse et Wikimedia. « Écouter » ne joue que dans votre casque.')
R('<button id="os">Ouvrir le site MyInstants</button>','<p>Pour YouTube, TikTok ou un site sans résultat : lancez la vidéo, puis utilisez « Enregistrer le son du PC ». Si vous ouvrez un site ici, je propose les sons que vous y jouez.</p><div class="btns"><button id="os">Ouvrir MyInstants</button><button id="ow">Ouvrir le lien ci-dessus</button></div>')
R('#res span{','#res small{color:var(--dim);display:block;font-size:14px}#rec.on{background:#f04a2f;color:#1d0a05}#cut{display:grid;grid-template-columns:1fr 1fr;gap:0 16px}#cut label{font-size:14px;font-weight:500}#cut input{accent-color:var(--lk);height:32px}#res span{')
R('<div id="act">','<div id="cut"><label for="ts">Début <output id="tso"></output><input id="ts" type="range" min="0" step="0.05"></label><label for="te">Fin <output id="teo"></output><input id="te" type="range" min="0" step="0.05"></label></div><div id="act">')
R("keys:{},pv:{},stop","keys:{},pv:{},trim:{},stop")
R("const load=p=>","""// Volume automatique : même force pour tous les sons ajoutés
function level(b){const d=b.getChannelData(0),e=b.numberOfChannels>1?b.getChannelData(1):d,n=Math.floor(b.sampleRate*.2);let top=0,pk=0;for(let i=0;i<d.length;i+=n){let s=0,c=0;for(let j=i;j<Math.min(d.length,i+n);j+=2){const v=(d[j]+e[j])/2;s+=v*v;c++;pk=Math.max(pk,Math.abs(v))}top=Math.max(top,Math.sqrt(s/Math.max(c,n/4)))}return top<1e-5?1:Math.max(.2,Math.min(15,.24/top,2/pk))}
// Partie jouée du son, en secondes
const part=p=>{const D=p.buf.duration,t=st.trim[p.id]||[0,D],a=Math.max(0,Math.min(t[0],D-.05));return[a,Math.max(a+.05,Math.min(t[1],D))]};
function sound(b){const d=b.getChannelData(0),e=b.numberOfChannels>1?b.getChannelData(1):d,pk=d.reduce((m,v,i)=>Math.max(m,Math.abs(v),Math.abs(e[i])),0),on=i=>Math.abs(d[i])>pk*.02||Math.abs(e[i])>pk*.02;if(pk<.0005)return null;let i=0,j=d.length-1;while(i<j&&!on(i))i++;while(j>i&&!on(j))j--;return i>=j?null:[Math.max(0,i/b.sampleRate-.03),Math.min(b.duration,j/b.sampleRate+.15)]}
const load=p=>""")
R("then(b=>(p.buf=b,p))","then(b=>{p.buf=b;p.g=p.raw?level(b):1;return p})")
R("g.gain.value=(st.pv[p.id]??100)/100;","g.gain.value=p.g*(st.pv[p.id]??100)/100;const [ta,tb]=part(p);s.loopStart=ta;s.loopEnd=tb;")
R("s.start();voices.push(v)","lp?s.start(0,ta):s.start(0,ta,tb-ta);voices.push(v)")
R("at[v.p.id]=(v.pos/v.p.buf.duration)%1}","const [a,b]=part(v.p);at[v.p.id]=(a+v.pos%(b-a))/v.p.buf.duration}")
R("g.fillStyle='#17352a';","g.fillStyle='#17352a';const [ta,tb]=part(sel).map(t=>t/sel.buf.duration);")
R("x===undefined||i/n<=x?1:.35","i/n<ta||i/n>tb?.12:x===undefined||i/n<=x?1:.35")
R("$('del').hidden=!p.raw;","$('del').hidden=!p.raw;$('cut').hidden=!p.raw||!p.buf;if(p.buf){const t=part(p);$('du').textContent=sec(t[1]-t[0]);['ts','te'].forEach((i,n)=>{$(i).max=p.buf.duration;$(i).value=t[n];$(i+'o').textContent=sec(t[n])})}")
R("function panel(){","const sec=t=>t.toFixed(1).replace('.',',')+' s';\nfunction panel(){")
R("v.g.gain.value=e.target.value/100)","v.g.gain.value=v.p.g*e.target.value/100)")
a=h.index("async function add(files){");b=h.index("$('file').onchange")
h=h[:a]+r"""// Durée lue avant décodage, pour refuser les fichiers trop longs sans remplir la mémoire
const length=f=>new Promise(r=>{const a=document.createElement('video'),u=URL.createObjectURL(f),e=()=>{const d=a.duration;clearTimeout(t);URL.revokeObjectURL(u);r(Number.isFinite(d)?d:0)},t=setTimeout(e,8000);a.preload='metadata';a.onloadedmetadata=a.onerror=e;a.src=u});
// Une vidéo est réduite à sa bande son (WAV) avant d'être enregistrée
function wav(b){const C=Math.min(2,b.numberOfChannels),n=b.length,v=new DataView(new ArrayBuffer(44+n*C*2)),T=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));T(0,'RIFF');v.setUint32(4,36+n*C*2,true);T(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,C,true);v.setUint32(24,b.sampleRate,true);v.setUint32(28,b.sampleRate*C*2,true);v.setUint16(32,C*2,true);v.setUint16(34,16,true);T(36,'data');v.setUint32(40,n*C*2,true);for(let c=0;c<C;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)v.setInt16(44+(i*C+c)*2,Math.max(-1,Math.min(1,d[i]))*32767,true)}return v.buffer}
async function add(files){
 let ok=0,bad=[],kept=true;
 for(const f of files){try{
  if(f.size>100e6)throw Error('plus de 100 Mo');if(await length(f)>600)throw Error('plus de 10 minutes, enregistrez plutôt l\'extrait');
  let raw=await f.arrayBuffer(),buf;try{buf=await decode(raw)}catch(e){throw Error('aucun son lisible')}
  const cut=sound(buf);if(!cut)throw Error('le son est vide');
  if(/^video/.test(f.type)||/\.(mp4|m4v|webm|mov|mkv)$/i.test(f.name))raw=wav(buf);
  const p={id:'u'+Date.now()+Math.random().toString(36).slice(2,6),name:f.name.replace(/\.[^.]+$/,'').slice(0,40)||'Son',cat:'Mes sons',def:'',raw};p.buf=buf;p.g=level(buf);p.wait=Promise.resolve(p);
  st.trim[p.id]=cut;pads.push(p);sel=p;ok++;
  try{await tx('readwrite',s=>s.put({id:p.id,name:p.name,raw}))}catch(e){kept=false}}catch(e){bad.push(f.name+' : '+e.message)}}
 if(ok){sync();st.cat='Mes sons';q=$('q').value='';save()}draw();
 const m=[ok&&(ok>1?ok+' sons ajoutés.':'Son ajouté.'),!kept&&'Il ne pourra pas être gardé après fermeture (disque plein ?).',bad.length&&'Impossible : '+bad.join(', ')+'.'].filter(Boolean).join(' ');say(m);return ok?'':m
}
['ts','te'].forEach((i,n)=>$(i).oninput=e=>{const t=part(sel);t[n]=+e.target.value;if(t[1]-t[0]<.1)t[n]=n?t[0]+.1:t[1]-.1;st.trim[sel.id]=t;save();panel()});
"""+h[b:]
R("await add([new File([d],s.name+'.mp3')]);return true","const x=(/\\.(\\w{2,4})$/.exec(new URL(s.url).pathname)||[])[1]||'mp3',m=await add([new File([d],s.name.replaceAll('/','-')+'.'+x)]);if(m)throw Error(m);return true")
R("n.textContent=s.name;","n.textContent=s.name;const o=document.createElement('small');o.textContent=[s.from,s.sec&&sec(s.sec)].filter(Boolean).join(', ');n.append(o);")
R("pre.connect(bus.mon);","const pg=ac.createGain();pg.gain.value=Math.min(3,level(x));pre.connect(pg).connect(bus.mon);")
R("$('os').onclick=()=>pc.open('site');","$('os').onclick=()=>pc.open('https://www.myinstants.com/en/index/fr/');$('ow').onclick=async()=>{const v=$('sq').value.trim(),r=/\\.\\w/.test(v)&&!/\\s/.test(v)?await pc.open(/^https?:/i.test(v)?v:'https://'+v):{err:1};if(r.err)$('sm').textContent='Collez d\\'abord un lien dans la case, par exemple www.exemple.com.'};")
R("MyInstants bloque la recherche. Utilisez « Ouvrir le site MyInstants » : jouez un son là-bas et je proposerai de l\\'ajouter.","Ce site bloque l\\'accès direct. Ouvrez-le avec le bouton en bas : jouez un son et je proposerai de l\\'ajouter.")
R("MyInstants ne répond pas.","Le site ne répond pas.")
a=h.index(" const url=/myinstants");b=h.index("pc.onFound(")
h=h[:a]+r""" const url=!/\s/.test(v)&&/^(https?:\/\/|www\.|[\w-]+(\.[\w-]+)+(\/|$))/i.test(v),r=await(url?pc.link(v):pc.search(v));if($('sq').value.trim()!==v)return;
 if(r.err)return $('sm').textContent=fail(r.err);
 if(r.ok.stream)return $('sm').textContent='Ce site diffuse en streaming, sans fichier à récupérer. Lancez la vidéo, puis cliquez sur « Enregistrer le son du PC ».';
 const l=r.ok.list;rows(l);$('sm').textContent=(l.length?l.length+(l.length>1?' sons trouvés':' son trouvé'):url?'Aucun fichier son dans cette page. Ouvrez le lien avec le bouton en bas, ou enregistrez le son du PC':'Aucun son trouvé pour « '+v+' »')+'.'+(r.ok.down?.length?' Sans réponse : '+r.ok.down.join(', ')+'.':'')};
// Enregistrement de tout ce que le PC joue
let mr,rt;
$('rec').onclick=async()=>{if(mr)return mr.stop();
 let s;try{s=await navigator.mediaDevices.getDisplayMedia({video:true,audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){return say('Windows a refusé l\'enregistrement du son du PC.')}
 const au=s.getAudioTracks();if(!au.length){s.getTracks().forEach(t=>t.stop());return say('Aucun son du PC à enregistrer.')}
 const c=[],t0=Date.now(),lab=()=>{const n=Math.floor((Date.now()-t0)/1000);$('rec').textContent='Arrêter ('+Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+')';if(n>=300)mr?.stop()};
 mr=new MediaRecorder(new MediaStream(au),{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000});mr.ondataavailable=e=>c.push(e.data);
 mr.onstop=async()=>{clearInterval(rt);mr=null;s.getTracks().forEach(t=>t.stop());$('rec').classList.remove('on');$('rec').textContent='Enregistrer le son du PC';
  const m=await add([new File(c,'Extrait '+new Date().toLocaleTimeString('fr-FR').replaceAll(':','h').replace(/h(\d+)$/,'m$1')+'.weba',{type:'audio/webm'})]);if(!m)say('Extrait ajouté. Réglez Début et Fin pour garder le bon passage.')};
 mr.start(500);$('rec').classList.add('on');lab();rt=setInterval(lab,500)};
"""+h[b:]
R("for(const p of pads.slice())await load(p)","for(const p of pads.slice())if(!p.raw||p.raw.byteLength<5e6)await load(p)")
# renommer
R('<button id="fav">','<button id="ren">Renommer</button><button id="fav">')
R("$('fav').onclick=","""$('ren').onclick=()=>{const p=sel,i=document.createElement('input');i.id='rn';i.value=p.name;i.maxLength=40;i.setAttribute('aria-label','Nom du son');$('nm').replaceChildren(i);i.select();let done=false;const fin=k=>{if(done)return;done=true;const v=i.value.trim();if(k&&v&&v!==p.name){p.name=v;tx('readwrite',s=>s.put({id:p.id,name:v,raw:p.raw})).catch(()=>{})}draw()};i.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')fin(true);if(e.key==='Escape')fin(false)};i.onblur=()=>fin(true)};
$('fav').onclick=""")
R("$('cut').hidden=","$('ren').hidden=!p.raw;$('cut').hidden=")
R('#rec.on{','#rn{font:inherit;width:100%;border:2px solid var(--lk);border-radius:8px;background:#fff;color:#17352a;padding:2px 8px}#rec.on{')
R("try{await load(p)}catch(e){return say('Impossible de lire ce son.')}","if(!p.buf)try{await load(p);panel()}catch(e){return say('Impossible de lire ce son.')}")
# --- version 1.2 : lecteur de musique
R("onupgradeneeded=()=>r.result.createObjectStore('s',{keyPath:'id'})","onupgradeneeded=()=>{for(const n of ['s','m'])if(!r.result.objectStoreNames.contains(n))r.result.createObjectStore(n,{keyPath:'id'})}")
R("indexedDB.open('soundboard',1)","indexedDB.open('soundboard',2)")
R("const tx=async(m,f)=>","const tx=async(m,f,S='s')=>");R("d.transaction('s',m),r=f(t.objectStore('s'))","d.transaction(S,m),r=f(t.objectStore(S))")
R("trim:{},stop","trim:{},mkey:'Control+Alt+P',mvol:50,mdis:true,mloop:false,mcur:'',mpos:{},mcut:{},stop")
R("[st.stop,...pads","[st.stop,st.mkey,...pads")
R("if(k===st.stop)return stopAll();","if(k===st.stop)return stopAll();if(k===st.mkey)return toggle();")
R("if(bind!=='stop'){st.keys","if(bind===true){st.keys")
R("old=bind==='stop'?st.stop:keyOf(sel)","old=bind===true?keyOf(sel):st[bind]");R("(bind==='stop'||p!==sel)","(bind!==true||p!==sel)")
R("if(bind!=='stop'&&k===st.stop)return say('Cette touche sert à tout arrêter.');","if(bind!=='stop'&&k===st.stop)return say('Cette touche sert à tout arrêter.');if(bind!=='mkey'&&k===st.mkey)return say('Cette touche sert à la musique.');")
R("if(bind==='stop')st.stop=k;","if(bind!==true)st[bind]=k;")
R("bind?'Appuyez sur Ctrl","bind===true?'Appuyez sur Ctrl");R("$('key').setAttribute('aria-pressed',bind)","$('key').setAttribute('aria-pressed',bind===true)")
R("const stopAll=()=>{","const stopAll=()=>{au.pause();")
R("bus.out=bus.mon;","bus.out=bus.mon;bus.mus=ac.createGain();bus.md=ac.createGain();ac.createMediaElementSource(au).connect(bus.mus);bus.mus.connect(bus.mon);bus.mus.connect(bus.md);mlev();")
R("bus.send.connect(t);","bus.send.connect(t);bus.md.connect(t);")
R("plus de 10 minutes, enregistrez plutôt l\\'extrait","plus de 10 minutes, ajoutez-le plutôt dans Musique")
R("add([...e.dataTransfer.files])});","(e.target.closest?.('#mz')?addM:add)([...e.dataTransfer.files])});")
R("li.append(n,a,b)","const u=document.createElement('button');u.textContent='Musique';u.onclick=async()=>{u.disabled=true;try{await addM([new File([await grab(s)],s.name.replaceAll('/','-')+'.mp3')])}catch(e){$('sm').textContent=e.message}u.disabled=false};li.append(n,a,u,b)")
R("#rec.on{","#res li{flex-wrap:wrap}#res span{min-width:180px}#mz{background:var(--box2);border-radius:14px;padding:14px 16px;margin-top:18px}#mz h2{font-size:20px;margin:0}#mz button{background:#150f18}#mz #mp{background:#ffcb1f;color:#1d1520;font-weight:700;min-width:104px}#mz [aria-pressed=true]{background:var(--txt);color:var(--box)}#mt1{font-weight:700;margin:10px 0 0;overflow-wrap:anywhere}#sk{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;font-variant-numeric:tabular-nums}#sb{position:relative}#sb i{position:absolute;top:32px;height:4px;border-radius:2px;background:#5fe08a;pointer-events:none}#mb{display:flex;flex-wrap:wrap;gap:8px;align-items:center}#mb label{display:flex;gap:10px;align-items:center;flex:1 1 200px}#ml{list-style:none;margin:10px 0 0;padding:0;max-height:240px;overflow:auto}#ml li{display:flex;gap:8px;border-top:1px solid #55485b;padding:6px 0}#ml li button:first-child{flex:1;text-align:left;background:none;overflow-wrap:anywhere}#ml li.cur button:first-child{background:#150f18;color:#ffcb1f}#rec.on{")
R('<div class="row" id="fx"','<section id="mz" aria-labelledby="mh"><div class="hd"><h2 id="mh">Musique</h2><label class="add">Ajouter une musique<input id="mf" type="file" accept="audio/*,video/*" multiple></label></div><p id="me">Ajoutez un fichier audio ou vidéo, sans limite de durée. Il joue en arrière-plan pendant que vous lancez vos sons.</p><div id="mc" hidden><p id="mt1"></p><div id="sk"><span id="mn">0:00</span><span id="sb"><input id="ms1" type="range" min="0" step="0.1" aria-label="Position dans la musique"><i></i></span><span id="md1">0:00</span></div><div id="mb"><button id="mp">Lecture</button><button id="mr10">− 10 s</button><button id="mf10">+ 10 s</button><button id="mnx">Suivante</button><button id="mlo">Répéter</button><button id="mdi">Sur Discord</button><label for="mvo">Volume<input id="mvo" type="range" min="0" max="100"></label></div><div id="mb" class="b2" style="margin-top:8px"><button id="ma">Début ici</button><button id="mz2">Fin ici</button><button id="mx">Enlever la découpe</button><button id="mk"></button></div></div><ul id="ml"></ul></section>\n<div class="row" id="fx"')
R('<div id="mb" class="b2" style="margin-top:8px">','<div class="btns" style="margin-top:8px">')
R("const keyOf=p=>","""// Lecteur de musique : lit le fichier au fur et à mesure, sans le charger en mémoire
const au=new Audio();let mus=[],cur=null,murl='',seek=false,want=null;au.preload='metadata';
const hms=t=>{t=Math.max(0,Math.floor(t||0));const h=Math.floor(t/3600),s=String(t%60).padStart(2,'0'),n=Math.floor(t/60)%60;return h?h+':'+String(n).padStart(2,'0')+':'+s:n+':'+s};
const cutOf=()=>{const D=au.duration||0,c=st.mcut[cur?.id]||[0,0];return[Math.min(c[0],D),c[1]?Math.min(c[1],D):D]};
const mlev=()=>{if(bus?.mus){bus.mus.gain.value=(st.mvol/100)**1.6;bus.md.gain.value=st.mdis?1:0}};
function pickM(t,go){if(cur&&au.currentTime)st.mpos[cur.id]=au.currentTime;au.pause();cur=t;URL.revokeObjectURL(murl);if(!t){au.removeAttribute('src');au.load();return drawM()}st.mcur=t.id;save();want=st.mpos[t.id]||0;murl=URL.createObjectURL(t.blob);au.src=murl;drawM();if(go)startM()}
async function startM(){if(!cur)return;boot();ac.resume();const [a,b]=cutOf();if(au.duration&&(au.currentTime<a-.05||au.currentTime>=b-.05))au.currentTime=a;try{await au.play()}catch(e){if(e.name!=='AbortError')say('Impossible de lire « '+cur.name+' ».')}}
const toggle=()=>au.paused?startM():au.pause();
function nextM(){if(!cur)return;const i=mus.indexOf(cur);st.mpos[cur.id]=0;au.pause();const n=mus[i+1];cur=null;pickM(n||mus[0],!!n);if(!n){want=0}}
function endM(){if(st.mloop){au.currentTime=cutOf()[0];if(au.paused)startM()}else nextM()}
au.onloadedmetadata=()=>{const [a,b]=cutOf();let t=want||0;if(t<a||t>=b-.3)t=a;if(t)au.currentTime=t;want=null;tickM()};
au.onended=endM;au.onplay=au.onpause=()=>{if(cur){st.mpos[cur.id]=au.currentTime;save()}tickM()};au.onseeked=()=>tickM();
let lastSave=0;
function tickM(){if(!cur)return;const [a,b]=cutOf(),D=au.duration||0;$('mp').textContent=au.paused?'Lecture':'Pause';$('ms1').max=D;if(!seek)$('ms1').value=au.currentTime;$('mn').textContent=hms(seek?$('ms1').value:au.currentTime);$('md1').textContent=hms(D);const i=$('sb').lastChild,on=!!st.mcut[cur.id];i.hidden=!on||!D;if(on&&D){i.style.left=a/D*100+'%';i.style.width=(b-a)/D*100+'%'}$('mx').hidden=!on}
setInterval(()=>{if(au.paused||!cur)return;const [,b]=cutOf();if(au.duration&&b<au.duration-.05&&au.currentTime>=b)return endM();tickM();if(Date.now()-lastSave>5000){lastSave=Date.now();st.mpos[cur.id]=au.currentTime;save()}},50);
function drawM(){$('me').hidden=!!mus.length;$('mc').hidden=!cur;$('mt1').textContent=cur?.name||'';for(const [i,k] of [['mlo','mloop'],['mdi','mdis']])$(i).setAttribute('aria-pressed',st[k]);$('mk').textContent=bind==='mkey'?'Appuyez sur Ctrl + une touche…':'Touche pause : '+label(st.mkey);$('mvo').value=st.mvol;
 $('ml').replaceChildren(...mus.map(t=>{const li=document.createElement('li'),p=document.createElement('button'),x=document.createElement('button');li.className=t===cur?'cur':'';p.textContent=t.name;p.onclick=()=>t===cur?toggle():pickM(t,true);x.textContent='Retirer';x.setAttribute('aria-label','Retirer '+t.name);
  x.onclick=()=>{const i=mus.indexOf(t);mus.splice(i,1);if(t===cur)pickM(mus[Math.min(i,mus.length-1)]||null);tx('readwrite',s=>s.delete(t.id),'m').catch(()=>{});drawM();say('« '+t.name+' » retirée.',()=>{mus.splice(i,0,t);tx('readwrite',s=>s.put(t),'m').catch(()=>{});if(!cur)pickM(t);drawM()})};li.append(p,x);return li}));tickM()}
async function addM(files){let n=0,bad=[],kept=true;for(const f of files){
  const ok=await new Promise(r=>{const a=new Audio(),u=URL.createObjectURL(f),e=v=>{clearTimeout(t);URL.revokeObjectURL(u);r(v)},t=setTimeout(()=>e(false),10000);a.onloadedmetadata=()=>e(true);a.onerror=()=>e(false);a.src=u});if(!ok){bad.push(f.name);continue}
  const t={id:'m'+Date.now()+Math.random().toString(36).slice(2,6),name:f.name.replace(/\\\\.[^.]+$/,'').slice(0,90)||'Musique',blob:f};mus.push(t);n++;try{await tx('readwrite',s=>s.put(t),'m')}catch(e){kept=false}if(!cur)pickM(t)}
 drawM();say([n&&(n>1?n+' musiques ajoutées.':'Musique ajoutée.'),!kept&&'Elle ne pourra pas être gardée après fermeture (disque plein ?).',bad.length&&'Illisible : '+bad.join(', ')+'.'].filter(Boolean).join(' '))}
const keyOf=p=>""".replace('\\\\.','\\.'))
R("$('stop').onclick=stopAll;","""$('mf').onchange=e=>{addM([...e.target.files]);e.target.value=''};$('mp').onclick=toggle;$('mnx').onclick=nextM;
const jump=t=>{au.currentTime=Math.max(0,Math.min(au.duration||0,t))};$('mr10').onclick=()=>jump(au.currentTime-10);$('mf10').onclick=()=>jump(au.currentTime+10);
$('ms1').oninput=()=>{seek=true;tickM()};$('ms1').onchange=e=>{jump(+e.target.value);seek=false;if(cur){st.mpos[cur.id]=+e.target.value;save()}};
$('mvo').oninput=e=>{st.mvol=+e.target.value;mlev();save()};$('mlo').onclick=()=>{st.mloop=!st.mloop;save();drawM()};$('mdi').onclick=()=>{st.mdis=!st.mdis;mlev();save();drawM()};
$('ma').onclick=()=>{const b=cutOf()[1],t=au.currentTime;st.mcut[cur.id]=[t,b>t+.5?b:au.duration];save();tickM()};$('mz2').onclick=()=>{const a=cutOf()[0],t=au.currentTime;if(t<.5)return say('Avancez d\\'abord jusqu\\'au moment où la musique doit s\\'arrêter.');st.mcut[cur.id]=[a<t-.5?a:0,t];save();tickM()};$('mx').onclick=()=>{delete st.mcut[cur.id];save();tickM()};
$('mk').onclick=()=>{setBind(bind==='mkey'?false:'mkey');drawM()};
$('stop').onclick=stopAll;""")
R("function setBind(b){bind=b;sync();panel()}","function setBind(b){bind=b;sync();panel();drawM()}")
R("draw();load(sel).then(panel);","draw();drawM();tx('readonly',s=>s.getAll(),'m').then(l=>{mus=l.sort((a,b)=>a.id<b.id?-1:1).concat(mus);if(mus.length)pickM(mus.find(t=>t.id===st.mcur)||mus[0])}).catch(()=>{});load(sel).then(panel);")
# --- version 1.3 : aucune limite ; les longs sons sont lus depuis le disque
R("media-src blob:","media-src blob:; connect-src son:")
R("const load=p=>p.wait||=(p.raw?","""const BIG=50e6,LONG=300;
// Même interface qu'un AudioBufferSourceNode, mais lit le fichier au fur et à mesure
function stream(p){const a=new Audio(p.url||=URL.createObjectURL(p.raw)),n=ac.createMediaElementSource(a);a.preservesPitch=false;let t=0,over=false;
 const fin=()=>{if(over)return;over=true;clearInterval(t);a.pause();n.disconnect();a.removeAttribute('src');a.load();s.onended?.()};
 const s={a,loop:false,loopStart:0,loopEnd:0,onended:null,playbackRate:{get value(){return a.playbackRate},set value(v){a.defaultPlaybackRate=a.playbackRate=v}},connect:g=>n.connect(g),stop(w){setTimeout(fin,Math.max(0,w-ac.currentTime)*1000)},
  start(){const go=()=>{if(over)return;a.play().catch(e=>{if(!over)say('Impossible de lire ce son.');fin()})};a.onerror=()=>{if(!over){say('Impossible de lire ce son.');fin()}};
   if(s.loopStart>.05){a.onseeked=()=>{a.onseeked=null;go()};a.onloadedmetadata=()=>a.currentTime=s.loopStart}else go();
   const back=()=>{if(s.loop){a.currentTime=s.loopStart;a.play().catch(fin)}else fin()};a.onended=back;t=setInterval(()=>{if(!a.paused&&!a.seeking&&a.currentTime>=s.loopEnd-.01)back()},25)}};
 return s}
const load=p=>p.big?Promise.resolve(Object.assign(p,{buf:{duration:p.dur,stream:true},g:1})):p.wait||=(p.raw?""")
R("const decode=a=>new OfflineAudioContext(2,1,SR).decodeAudioData(a.slice(0));","const decode=async a=>new OfflineAudioContext(2,1,SR).decodeAudioData(a instanceof Blob?await a.arrayBuffer():a.slice(0));")
R("const s=ac.createBufferSource(),g=ac.createGain(),v={p,s,g,pos:0,last:ac.currentTime};s.buffer=p.buf;","const s=p.big?stream(p):ac.createBufferSource(),g=ac.createGain(),v={p,s,g,pos:0,last:ac.currentTime};if(!p.big)s.buffer=p.buf;")
R("v.last=ac.currentTime;const [a,b]=part(v.p);","v.last=ac.currentTime;const [a,b]=part(v.p);if(v.s.a)v.pos=Math.max(0,v.s.a.currentTime-a);")
R("if(sel.pn!==n){","if(sel.buf.stream){sel.pn=n;sel.pk=Array(n).fill(.3)}else if(sel.pn!==n){")
R("const sec=t=>t.toFixed(1)","const sec=t=>t>=60?hms(t):t.toFixed(1)")
R("!p.raw||p.raw.byteLength<5e6","!p.raw||(p.raw.byteLength??p.raw.size)<5e6")
R("e=()=>{const d=a.duration;clearTimeout(t);","e=()=>{const d=a.duration;if(d===Infinity&&!a.lost){a.lost=true;a.ondurationchange=()=>{if(Number.isFinite(a.duration))e()};a.currentTime=1e101;return}clearTimeout(t);a.ondurationchange=null;")
R("t=setTimeout(e,8000);a.preload","t=setTimeout(()=>{a.lost=true;e()},30000);a.preload")
a=h.index("  if(f.size>100e6)");b=h.index("  st.trim[p.id]=cut;")
h=h[:a]+"""  const dur=await length(f);if(f.size>BIG&&!dur)throw Error('aucun son lisible');
  const p={id:'u'+Date.now()+Math.random().toString(36).slice(2,6),name:f.name.replace(/\\.[^.]+$/,'').slice(0,40)||'Son',cat:'Mes sons',def:''};let cut;
  if(dur>LONG||f.size>BIG){Object.assign(p,{raw:f,big:true,dur});await load(p);cut=[0,dur]}
  else{let raw=await f.arrayBuffer(),buf;try{buf=await decode(raw)}catch(e){throw Error('aucun son lisible')}
   cut=sound(buf);if(!cut)throw Error('le son est vide');if(/^video/.test(f.type)||/\\.(mp4|m4v|webm|mov|mkv)$/i.test(f.name))raw=wav(buf);
   Object.assign(p,{raw,buf,g:level(buf)});p.wait=Promise.resolve(p)}
"""+h[b:]
R("s.put({id:p.id,name:p.name,raw})","s.put(row(p))")
R("s.put({id:p.id,name:v,raw:p.raw})","s.put(row(p))");R("s.put({id:p.id,name:p.name,raw:p.raw})","s.put(row(p))")
R("async function add(files){","const row=p=>({id:p.id,name:p.name,raw:p.raw,big:!!p.big,dur:p.dur||0});\nasync function add(files){")
R(";if(n>=300)mr?.stop()","");R("Math.floor(n/60)+':'+String(n%60).padStart(2,'0')+')'","hms(n)+')'")
R("async function grab(s){const r=await pc.sound(s.url);if(r.err)throw Error(fail(r.err));return r.ok}","""async function grab(s){const r=await fetch('son://x/?u='+encodeURIComponent(s.url));if(!r.ok)throw Error(fail(await r.text()));
 const all=+r.headers.get('x-size'),rd=r.body.getReader(),old=$('sm').textContent;let parts=[],c=[],cn=0,n=0,sh=0;
 try{for(;;){const {done,value}=await rd.read();if(done)break;c.push(value);cn+=value.length;n+=value.length;if(cn>32e6){parts.push(new Blob(c));c=[];cn=0}if(n-sh>2e6){sh=n;$('sm').textContent='Téléchargement : '+Math.round(n/1e6)+(all?' sur '+Math.round(all/1e6):'')+' Mo'}}}catch(e){throw Error('Le téléchargement a été coupé. Réessayez.')}
 if(sh)$('sm').textContent=old;return new Blob([...parts,...c])}""")
R("const x=await decode((await grab(s)).buffer);hush();","const bl=await grab(s);hush();if(bl.size>2e7){const e=new Audio(URL.createObjectURL(bl));ac.createMediaElementSource(e).connect(bus.mon);pre={stop(){e.pause();URL.revokeObjectURL(e.src);e.removeAttribute('src')}};return await e.play()}const x=await decode(bl);")
# --- version 1.4 : mèmes connus et Kaamelott
R('<p id="sm" role="status">Recherche sur MyInstants, Openverse et Wikimedia.','<div id="mm" class="btns" role="group" aria-label="Mèmes connus"></div><p id="sm" role="status">Recherche sur Kaamelott, MyInstants, Openverse et Wikimedia.')
R("#rec.on{","#mm button{padding:6px 12px;font-size:15px}#rec.on{")
R("$('mi').onclick=","$('mm').append(...['Kaamelott','C\\'est pas faux','On en a gros','Christ cosmique','Vine boom','Bruh','Metal pipe','Among us','Emotional damage','Oh no','Windows XP','Wilhelm scream','Sad violin','Illuminati','Nani','FBI open up'].map(n=>{const b=document.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{$('sq').value=n==='Christ cosmique'?'Sylvain Durif':n;$('sf').requestSubmit()};return b}));$('mi').onclick=")
# --- 1.4.1 : sons demandés, téléchargés une seule fois au premier lancement
R("trim:{},mkey","trim:{},got:[],mkey")
R("(async()=>{for(const p of pads.slice())","""const WANT=[{name:'J\\'aime le tennis',url:'https://www.myinstants.com/media/sounds/jaime-le-tennis.mp3'}];
(async()=>{const cat=st.cat;for(const s of WANT)if(!st.got.includes(s.url))try{if(!await add([new File([await grab(s)],s.name+'.mp3')])){st.got=[...st.got,s.url];st.cat=cat;save();draw()}}catch(e){}})();
(async()=>{for(const p of pads.slice())""")
# --- version 1.5 : seulement les mèmes demandés, plus aucun son de synthèse
import json
def cut(a,b,x=''):
    global h
    assert h.count(a)==1,(h.count(a),a);i=h.index(a);h=h[:i]+x+h[h.index(b,i):]
cut("const COL=","\n","const COL={'Kaamelott':'#5fc9f3','Christ cosmique':'#ffd84a','Mèmes':'#ff8a5c','Mes sons':'#ff9fc4'};")
cut("// Outils de synthèse","const S=[");cut("const S=[","\nconst label","// id, nom, catégorie, adresse, touche F\nconst S="+json.dumps(json.load(open('sons.json')),ensure_ascii=False).replace('], [','],\n[')+";")
R("S.map(([id,name,cat,len,make],i)=>({id,name,cat,len,make,def:i<11?'Control+F'+(i+1):''}))","S.map(([id,name,cat,url,k,who])=>({id,name,cat,url,who,def:k?'Control+F'+k:''})).filter(p=>!st.hid.includes(p.id))")
R("trim:{},got:[],","trim:{},hid:[],")
cut("async function render(p){","\n","""// Les sons de départ sont téléchargés une fois, puis gardés
async function fetchBase(p){let b;try{b=await grab(p)}catch(e){throw Error('« '+p.name+' » n\\'est pas encore téléchargé. '+e.message)}const raw=await b.arrayBuffer(),x=await decode(raw);p.raw=raw;if(!st.trim[p.id]){st.trim[p.id]=sound(x)||[0,x.duration];save()}tx('readwrite',s=>s.put(row(p))).catch(()=>{});return x}""")
R("(p.raw?decode(p.raw):render(p)).then(b=>{p.buf=b;p.g=p.raw?level(b):1;return p})","(p.raw?decode(p.raw):fetchBase(p)).then(b=>{p.buf=b;p.g=level(b);if(p===sel)panel();return p}).catch(e=>{p.wait=null;throw e})")
R("catch(e){return say('Impossible de lire ce son.')}\n","catch(e){return say(e.message||'Impossible de lire ce son.')}\n")
R("$('del').hidden=!p.raw;","")
R("const p=sel,i=pads.indexOf(p);voices","const p=sel,i=pads.indexOf(p);if(pads.length<2)return say('Gardez au moins un son.');if(p.url)st.hid.push(p.id);save();voices")
R("supprimé.',()=>{setTimeout(sync);","supprimé.',()=>{setTimeout(sync);st.hid=st.hid.filter(x=>x!==p.id);save();if(!p.raw){pads.splice(i,0,p);sel=p;return draw()}")
a="tx('readonly',s=>s.getAll()).then(l=>{l.sort((a,b)=>a.id<b.id?-1:1).forEach(x=>pads.push({...x,cat:'Mes sons',def:''}));if(l.length){draw();sync()}}).catch(()=>{});"
R(a,"")
cut("const WANT=","(async()=>{for(const p of pads.slice())")
R("(async()=>{for(const p of pads.slice())","""(async()=>{
 try{const l=await tx('readonly',s=>s.getAll());l.sort((a,b)=>a.id<b.id?-1:1).forEach(x=>{const p=pads.find(p=>p.id===x.id);if(p)Object.assign(p,{raw:x.raw,name:x.name,wait:null,buf:null});else if(!x.id.startsWith('b-'))pads.push({...x,cat:'Mes sons',def:''})});if(l.length){draw();sync()}}catch(e){}
 for(const p of pads.slice())""")
R("sync();load(sel).then(panel);" if h.count("sync();load(sel).then(panel);") else "load(sel).then(panel);","")
R("draw();drawM();","if(!['Tout','Favoris',...Object.keys(COL)].includes(st.cat))st.cat='Tout';draw();drawM();")
# --- version 1.6 : tout Kaamelott ; sons chargés à la demande
cut("async function fetchBase(p){","\n","""const getRaw=p=>p.rw||=(async()=>{let b;try{b=await grab(p)}catch(e){throw Error('« '+p.name.slice(0,40)+' » n\\'est pas encore téléchargé. '+e.message)}p.raw=await b.arrayBuffer();tx('readwrite',s=>s.put(row(p))).catch(()=>{})})().catch(e=>{p.rw=null;throw e});
const fetchBase=p=>getRaw(p).then(()=>decode(p.raw));
// Seuls les derniers sons utilisés restent décodés en mémoire
let warm=[];function keep(p){warm=warm.filter(x=>x!==p);warm.push(p);for(let i=0;warm.length>60&&i<warm.length;){const o=warm[i];if(o===sel||voices.some(v=>v.p===o)){i++;continue}o.buf=o.wait=null;warm.splice(i,1)}}""")
R("p.g=level(b);if(p===sel)panel();","p.g=level(b);if(p.url&&!st.trim[p.id]){st.trim[p.id]=sound(b)||[0,b.duration];save()}keep(p);if(p===sel)panel();")
R("if(!p.raw||(p.raw.byteLength??p.raw.size)<5e6)await load(p).catch(()=>{})})();","if(p.url?pads.indexOf(p)<24:(p.raw.byteLength??p.raw.size)<5e6&&warm.length<50)await load(p).catch(()=>{});\n await Promise.all([0,1,2,3].map(async n=>{for(let i=n;i<S.length;i+=4){const p=pads.find(x=>x.id===S[i][0]);if(p&&!p.raw)await getRaw(p).catch(()=>{})}}));\n})();")
R("norm(p.name).includes(norm(q))","norm(q).split(/\\\\s+/).every(w=>norm(p.name+' '+(p.who||'')).includes(w))".replace('\\\\','\\'))
R('placeholder="Chercher un son" aria-label="Chercher un son"','placeholder="Chercher une réplique, un personnage" aria-label="Chercher un son"')
R("e.classList.toggle('on',x!==undefined);e.lastElementChild.style.transform=`scaleX(${x||0})`","if(x!==undefined||e.classList.contains('on')){e.classList.toggle('on',x!==undefined);e.lastElementChild.style.transform=`scaleX(${x||0})`}")
R("b.onclick=()=>play(p);return b}));","b.title=p.name+(p.who?' ('+p.who+')':'');b.onclick=()=>play(p);return b}));")
R(".pad b{",".pad b{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;")
R(".pad{position:relative;",".pad{content-visibility:auto;contain-intrinsic-size:auto 104px;position:relative;")
R("i.maxLength=40","i.maxLength=200")
# --- version 1.7 : cœur et menu ⋮ sur chaque pad
R('</main>','<div id="menu" role="menu" hidden><button role="menuitem" id="mfav"></button><button role="menuitem" id="mdel">Supprimer</button></div></main>')
R(".pad{content-visibility:auto;contain-intrinsic-size:auto 104px;position:relative;",""".cell{position:relative;display:grid;content-visibility:auto;contain-intrinsic-size:auto 116px}
.ic{position:absolute;top:3px;right:2px;width:40px;height:44px;min-height:0;padding:0;background:none;color:#1d1520;display:grid;place-items:center;border-radius:12px}.ic svg{width:24px;height:24px;pointer-events:none}.ht{right:42px}.ht path{fill:none;stroke:#1d1520;stroke-width:2.2;stroke-linejoin:round}.ht[aria-pressed=true] path{fill:#d3122f}
#menu{position:absolute;z-index:4;display:grid;gap:4px;background:#fff;border-radius:14px;padding:6px;box-shadow:0 0 0 3px #1d1520}#menu button{background:#fff;color:#1d1520;text-align:left;min-height:48px;white-space:nowrap}#menu button:hover{background:#ece6ee}#menu #mdel{color:#b80f28}
@media(hover:none){.pad kbd,#stop span{display:none}.ht{right:auto;left:2px}.pad i{justify-content:center!important;min-height:26px}}
.pad{width:100%;position:relative;""")
R("min-height:104px;padding:10px 12px 14px","min-height:116px;padding:10px 12px 14px")
R(".pad i{font-style:normal;display:flex;justify-content:space-between;",".pad i{font-style:normal;display:flex;justify-content:flex-start;align-items:center;")
R("#pads{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}","#pads{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}#q{flex-basis:100%}")
R("for(const e of $('pads').children){","for(const e of cells){")
R("function tick(){","let cells=[];\nfunction tick(){")
R("[has('fav',p)&&'★',has('loop',p)&&'↻'].filter(Boolean).join(' ')","has('loop',p)?'↻':''")
R("b.onclick=()=>play(p);return b}));","""b.onclick=()=>play(p);
  const c=document.createElement('div'),h=document.createElement('button'),d=document.createElement('button');c.className='cell';h.className='ic ht';d.className='ic dt';
  h.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5C5 15.5 2.5 12 2.5 8.500A5 5 0 0 1 12 6.500a5 5 0 0 1 9.500 2C21.500 12 19 15.500 12 20.500z"/></svg>';d.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="4.500" r="2.300"/><circle cx="12" cy="12" r="2.300"/><circle cx="12" cy="19.500" r="2.300"/></svg>';
  h.setAttribute('aria-pressed',has('fav',p));h.setAttribute('aria-label','Favori : '+p.name);d.setAttribute('aria-label','Options : '+p.name);d.setAttribute('aria-haspopup','menu');
  h.onclick=()=>like(p,c);d.onclick=e=>{e.stopPropagation();openMenu(p,c,d)};c.append(b,h,d);return c}));cells=[...document.querySelectorAll('#pads .pad')];""")
R("const norm=s=>","""// Cœur et menu ⋮ : on ne redessine que le pad touché, pour garder sa place dans la liste
function like(p,c){flip('fav',p);if(st.cat==='Favoris')draw();else{c.querySelector('.ht').setAttribute('aria-pressed',has('fav',p));panel()}say(has('fav',p)?'Ajouté aux favoris.':'Retiré des favoris.')}
let mo=null;
function closeMenu(back){if(!mo)return;$('menu').hidden=true;if(back)mo.d.focus();mo=null}
function openMenu(p,c,d){if(mo?.p===p)return closeMenu();mo={p,c,d};const m=$('menu'),r=d.getBoundingClientRect();$('mfav').textContent=has('fav',p)?'Retirer des favoris':'Ajouter aux favoris';m.hidden=false;const w=m.offsetWidth,h=m.offsetHeight,below=r.bottom+h+8<innerHeight;m.style.left=Math.max(8,Math.min(r.right-w,document.documentElement.clientWidth-w-8))+scrollX+'px';m.style.top=(below?r.bottom+2:Math.max(4,r.top-h-2))+scrollY+'px';$('mfav').focus({preventScroll:true})}
addEventListener('click',e=>{if(mo&&!e.target.closest('#menu'))closeMenu()});
$('menu').onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();(document.activeElement===$('mfav')?$('mdel'):$('mfav')).focus()}else if(e.key==='Escape'){e.stopPropagation();closeMenu(true)}else if(e.key==='Tab')closeMenu(true)};
$('mfav').onclick=()=>{const {p,c}=mo;closeMenu(true);like(p,c)};$('mdel').onclick=()=>{const {p,c}=mo;closeMenu();remove(p,c)};
const norm=s=>""")
R("$('del').onclick=()=>{const p=sel,i=pads.indexOf(p);","$('del').onclick=()=>remove(sel);\nfunction remove(p,c){const i=pads.indexOf(p);")
i=h.index("function remove(p,c)");j=h.index("\n",h.index("\n",i)+1);b=h[i:j]
assert b.count("sel=pads[0];")==1 and b.count("draw();sync();")==1 and b.rstrip().endswith("draw()})};"),b[-200:]
b=b.replace("sel=pads[0];","if(sel===p)sel=pads[0];").replace("draw();sync();","if(c&&c.parentNode){c.remove();cells=cells.filter(x=>x.parentNode!==c);panel();if(!cells.length)draw()}else draw();sync();").rstrip()[:-1]
h=h[:i]+b+h[j:]
R("$('stop').textContent='Tout arrêter ('+label(st.stop)+')';","{const k=document.createElement('span');k.textContent=' ('+label(st.stop)+')';$('stop').replaceChildren('Tout arrêter',k)}")
# --- version 1.8 : corrections après vérification, hasard, récents, musique baissée
R("Aucun favori. Jouez un son, puis appuyez sur Favori.","Aucun favori. Touchez le cœur d\\'un pad pour l\\'ajouter ici.")
R(":'Aucun son ajouté. Utilisez « Ajouter mes sons ».'",":st.cat==='Récents'?'Les derniers sons joués apparaîtront ici.':'Aucun son ajouté. Utilisez « Ajouter des fichiers ».'")
R("hid:[],","hid:[],rec:[],duck:true,")
# toucher deux fois pendant le chargement ne coupe plus le son
R("async function play(p){\n sel=p;","let halt=0;\nconst cellOf=p=>cells.find(e=>e.dataset.id===p.id);\nasync function play(p){\n if(p.pend)return;const h0=halt;\n sel=p;")
R("if(!p.buf)try{await load(p);panel()}catch(e){return say(e.message||'Impossible de lire ce son.')}","if(!p.buf){p.pend=true;cellOf(p)?.classList.add('ld');try{await load(p);panel()}catch(e){return say(e.message||'Impossible de lire ce son.')}finally{p.pend=false;cellOf(p)?.classList.remove('ld')}if(h0!==halt)return}")
R("const stopAll=()=>{","const stopAll=()=>{halt++;")
R("#menu{",".pad.ld u{transform:none!important;background:repeating-linear-gradient(90deg,#1d1520 0 12px,transparent 12px 24px)}#menu{")
R("voices.push(v);if(!raf)","voices.push(v);mlev();st.rec=[p.id,...st.rec.filter(x=>x!==p.id)].slice(0,24);save();if(!raf)")
R("s.onended=()=>{voices=voices.filter(x=>x!==v)}","s.onended=()=>{voices=voices.filter(x=>x!==v);mlev()}")
R("catch(e){}voices=voices.filter(x=>x!==v)}","catch(e){}voices=voices.filter(x=>x!==v);mlev()}")
R("bus.mus.gain.value=(st.mvol/100)**1.6;","bus.mus.gain.setTargetAtTime((st.mvol/100)**1.6*(st.duck&&voices.length?.3:1),ac.currentTime,.06);")
R('<button id="mlo">Répéter</button>','<button id="mlo">Répéter</button><button id="mdu">Baisser pendant un son</button>')
R("['mdi','mdis']]","['mdi','mdis'],['mdu','duck']]")
R("$('mlo').onclick=","$('mdu').onclick=()=>{st.duck=!st.duck;mlev();save();drawM()};$('mlo').onclick=")
# récents et hasard
R("['Tout','Favoris',...Object.keys(COL)].map(c=>","['Tout','Favoris','Récents',...Object.keys(COL)].map(c=>")
R("if(!['Tout','Favoris',...","if(!['Tout','Favoris','Récents',...")
R("(st.cat==='Favoris'?has('fav',p):p.cat===st.cat)","(st.cat==='Favoris'?has('fav',p):st.cat==='Récents'?st.rec.includes(p.id):p.cat===st.cat)")
R("const l=pads.filter(","const l=(st.cat==='Récents'?st.rec.map(i=>pads.find(p=>p.id===i)).filter(Boolean):pads).filter(")
R('<button id="solo">','<button id="rnd">Au hasard</button><button id="solo">')
R("$('stop').onclick=stopAll;","$('rnd').onclick=()=>{const l=cells.map(e=>pads.find(p=>p.id===e.dataset.id)).filter(p=>p&&p!==sel&&!voices.some(v=>v.p===p)),p=l[Math.floor(Math.random()*l.length)];if(p)play(p)};\n$('stop').onclick=stopAll;")
# retrouver les sons supprimés
R('<p id="none" hidden></p>','<p id="none" hidden></p><button id="back" hidden></button>')
R("#none{","#back{margin-top:16px;order:1}#none{")
R("if(!cells.length)draw()}else draw();","if(!cells.length)draw();backs()}else draw();")
R("$('none').hidden=!!l.length;","backs();$('none').hidden=!!l.length;")
R("function draw(){","const backs=()=>{const n=st.hid.length;$('back').hidden=!n;$('back').textContent=n>1?'Remettre les '+n+' sons supprimés':'Remettre le son supprimé'};\nfunction draw(){")
R("$('del').onclick=()=>remove(sel);","$('back').onclick=()=>{const old=new Map(pads.map(p=>[p.id,p]));st.hid=[];save();pads=[...base(),...pads.filter(p=>!p.url)].map(p=>old.get(p.id)||p);draw();sync();say('Sons remis.')};\n$('del').onclick=()=>remove(sel);")
R("let pads=S.map(","const base=()=>S.map(");R("filter(p=>!st.hid.includes(p.id)),sel=pads[0]","filter(p=>!st.hid.includes(p.id));\nlet pads=base(),sel=pads[0]")
# écouter seul (PC) et enregistrement protégé
R('<button id="solo">','<button id="me1">Pour moi seul</button><button id="solo">')
R("cg.gain.value=(st.cv/100)**1.6;","cg.gain.value=alone?0:(st.cv/100)**1.6;")
R("function levels(){","let alone=false;$('me1').setAttribute('aria-pressed',false);$('me1').title='Vos amis n\\'entendent plus les sons ni la musique, seulement votre voix';$('me1').onclick=()=>{alone=!alone;$('me1').setAttribute('aria-pressed',alone);levels();say(alone?'Les sons ne vont plus sur Discord. Votre voix, si.':'Les sons vont de nouveau sur Discord.')};\nfunction levels(){")
R("$('rec').classList.add('on');","$('rec').classList.add('on');pc.rec(true);")
R("{type:'audio/webm'})]);if(!m)say(","{type:'audio/webm'})]);pc.rec(false);if(!m)say(")
R(".pad.ld u{",".pad:focus-visible{outline:4px solid #1d1520;outline-offset:-7px;box-shadow:inset 0 0 0 3px #fff}.ic:focus-visible{outline:3px solid #1d1520;outline-offset:-4px;box-shadow:inset 0 0 0 1px #fff}.pad.ld u{")
R('placeholder="Chercher une réplique, un personnage"','placeholder="Réplique ou personnage"')
# --- version 1.9 : onglet « Banquet du roi » pour maître du jeu
R("'Mèmes':'#ff8a5c',","'Mèmes':'#ff8a5c','Banquet du roi':'#c9a6ff',")
R("def:k?'Control+F'+k:''}))","def:k?'Control+F'+k:'',amb:cat==='Banquet du roi'&&/^(Ambiance|Musique)$/.test(who)}))")
R("let pads=base(),","if(!st.bq){st.bq=1;st.loop.push(...base().filter(p=>p.amb).map(p=>p.id))}\nlet pads=base(),")
R("p.g*(st.pv[p.id]??100)/100","p.g*(st.pv[p.id]??(p.amb?45:100))/100");R("$('pv').value=st.pv[p.id]??100","$('pv').value=st.pv[p.id]??(p.amb?45:100)")
# les ambiances restent en fond : ni « un son à la fois » ni la baisse de la musique ne les concernent
R("(st.solo?voices.slice():mine)","(st.solo&&!p.amb?voices.filter(v=>!v.p.amb):mine)")
R("st.duck&&voices.length?.3:1","st.duck&&voices.some(v=>!v.p.amb)?.3:1")
R("function end(v){try{v.g.gain.setTargetAtTime(0,ac.currentTime,.012);v.s.stop(ac.currentTime+.07)}","function end(v,q){const f=v.p.amb&&q!==true?.35:.012;try{v.g.gain.setTargetAtTime(0,ac.currentTime,f);v.s.stop(ac.currentTime+f*6)}")
R("voices.slice().forEach(end);tick()}","voices.slice().forEach(v=>end(v,true));tick()}")
# raccord sans coupure : la fin de l'ambiance se fond dans son début
R("const load=p=>","function seam(b){const r=b.sampleRate,c=Math.floor(r*.4),f=Math.floor(Math.min(1.5,b.duration/5)*r),n=b.length-2*c-f,o=new AudioBuffer({length:n,numberOfChannels:b.numberOfChannels,sampleRate:r});for(let k=0;k<b.numberOfChannels;k++){const s=b.getChannelData(k),d=o.getChannelData(k);d.set(s.subarray(c,c+n));for(let i=0;i<f;i++){const x=i/f*Math.PI/2;d[i]=s[c+i]*Math.sin(x)+s[c+n+i]*Math.cos(x)}}return o}\nconst load=p=>")
R(".then(b=>{p.buf=b;p.g=level(b);",".then(b=>{if(p.amb&&p.who==='Ambiance')b=seam(b);p.buf=b;p.g=level(b);if(p.amb&&!st.trim[p.id])st.trim[p.id]=[0,b.duration];")
# titres par moment de la soirée
R(".ic{",".grp{grid-column:1/-1;margin:14px 0 0;font-size:19px;font-weight:700;color:#f7f1f8}.grp:first-child{margin-top:0}.grp small{display:block;font-size:15px;font-weight:400;color:#cfc3d3}.ic{")
R("$('pads').replaceChildren(...l.map(p=>{","let grp='';$('pads').replaceChildren(...l.flatMap(p=>{")
R("c.append(b,h,d);return c}));","c.append(b,h,d);if(st.cat!=='Banquet du roi'||p.who===grp)return c;grp=p.who;const t=document.createElement('h2');t.className='grp';t.textContent=grp;if(p.amb){const s=document.createElement('small');s.textContent=grp==='Ambiance'?'Tourne en boucle. Touchez-en plusieurs pour les mélanger, touchez encore pour arrêter.':'Tourne en boucle derrière vos autres sons.';t.append(s)}return[t,c]}));")
R("if(c&&c.parentNode){c.remove();","if(c&&c.parentNode){const t=c.previousElementSibling;if(t?.matches('.grp')&&!c.nextElementSibling?.matches('.cell'))t.remove();c.remove();")
open('app/index.html','w',encoding='utf8').write(h)
