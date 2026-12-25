# Version lien (navigateur) à partir de app/index.html
import re
h=open('app/index.html',encoding='utf8').read()
def R(a,b,n=1):
    global h
    assert h.count(a)==n,(h.count(a),a[:90]);h=h.replace(a,b)
def cut(a,b,x=''):
    global h
    assert h.count(a)==1,(h.count(a),a);i=h.index(a);j=h.index(b,i);h=h[:i]+x+h[j:]
h=re.sub(r'<meta http-equiv.*?">\n','<meta name="claude:search" content="Soundboard en français : des pads colorés jouent des répliques cultes et les bruitages d’un banquet du roi pour maître du jeu (ambiances en boucle, musique médiévale, fanfares, réactions, danger). On ajoute ses propres fichiers audio ou vidéo, on coupe un extrait, on règle volume, vitesse et effets, et un lecteur joue une musique en fond avec pause et reprise. Look de boîte à rythmes noire sur fond jaune. Autres noms : boîte à sons, sampler, lecteur de musique, pads à la Voicemod.">\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;700;800&display=swap">\n',h,count=1)
R('@font-face{font-family:Rubik;src:url(rubik.woff2);font-weight:300 900}\n','')
R('<button id="mi">Trouver des sons</button><button id="rec">Enregistrer le son du PC</button>','')
cut('<details id="dc">','<div id="top">');cut('<dialog id="dlg"','<div id="msg"' if h.index('<div id="msg"')>h.index('<dialog id="dlg"') else '<script>')
R('<button id="mdi">Sur Discord</button>','');R('<button id="me1">Pour moi seul</button>','');R('for="vol">Mon casque','for="vol">Volume')
h=re.sub(r'<p id="help">.*?</p>','<p id="help">Appuyez sur un pad ou sur sa touche ; appuyez à nouveau pour l\'arrêter. Pour changer une touche, cliquez sur un pad, puis sur « Touche ». Les fichiers que vous ajoutez restent dans ce navigateur : personne d\'autre ne les voit. Les touches marchent quand cette page est au premier plan.</p>',h)
cut('const label=k=>','\nlet st=',"const KEYS='azertyqsdfghwxcvbnuiopjk',label=k=>k==='Escape'?'Échap':k===' '?'Espace':k.toUpperCase(),accel=e=>e.key.length===1&&e.key!==' '?e.key.toLowerCase():/^F\\d+$/.test(e.key)?e.key:'';")
R("([id,name,cat,url,k,who])=>","([id,name,cat,url,k,who],i)=>");R("def:k?'Control+F'+k:''","def:KEYS[i]||''");R("mkey:'Control+Alt+P'","mkey:'m'");R("stop:'Control+F12'","stop:'Escape'")
cut("const RISK=","addEventListener('keydown'","""const sync=()=>{};
function hit(k){if(k===st.stop||k==='Escape')return stopAll();if(k===st.mkey)return toggle();const p=pads.find(p=>keyOf(p)===k);if(p)play(p);return !!p}
function setBind(b){bind=b;panel();drawM()}
""")
R("if(bind){e.preventDefault();setBind(false)}return}\n if(!bind||","if(bind){e.preventDefault();setBind(false)}else stopAll();return}\n if(!bind){const k=accel(e);if(!k||e.ctrlKey||e.metaKey||e.altKey||e.repeat||/^(search|text)$/.test(e.target.type))return;if([st.mkey,st.stop,...pads.map(keyOf)].includes(k)){e.preventDefault();hit(k)}return}\n if(")
R("const k=e.ctrlKey&&accel(e);if(!k)return say('Il faut Ctrl + une lettre, un chiffre, F1 à F12 ou le pavé numérique.');","if(e.ctrlKey||e.metaKey)return;const k=accel(e);if(!k)return say('Choisissez une lettre, un chiffre ou F1 à F12.');")
cut("else if(/^Control",'\n',"")
h=h.replace("Appuyez sur Ctrl + une touche…","Appuyez sur une touche…").replace("Appuyez sur Ctrl + la nouvelle touche","Appuyez sur la nouvelle touche")
cut("// Appareils :","const ro=new Res","const hot=window.claude?.hot;hot?.snapshot?.(()=>({q}));hot?.ready?.(d=>{if(d?.q){q=$('q').value=d.q;draw()}});\n")
R("sync();refresh();","");R("['mdi','mdis'],","")
R("$('mdi').onclick=()=>{st.mdis=!st.mdis;mlev();save();drawM()};","")
import json
W=json.load(open('lots.json'));W.update(json.load(open('banquet.json')));h=re.sub(r'"((?:https://(?:raw|www)|banquet/)[^"]*\.mp3)"',lambda m:'"'+W[m[1]]+'"',h)
i=h.index("\n await Promise.all([0,1,2,3]");h=h[:i]+h[h.index("\n",i+1):].replace("\n","",0)
R("b=await grab(p)","const [f,z]=p.url.split('#');b=await(lots[f]||=fetch(f).then(r=>{if(!r.ok)throw 0;return r.blob()}).catch(()=>{delete lots[f];throw Error('Vérifiez votre connexion Internet.')}));if(z)b=b.slice(...z.split('-').map(Number))")
R('const getRaw=p=>','const lots={};\nconst getRaw=p=>')
# Son sur téléphone : passer outre le mode silencieux, et prévenir si le son reste bloqué
R("function boot(){\n if(ac)return;","""const mute0=new Audio();
function quiet(){try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 if(!/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent)||!navigator.maxTouchPoints||mute0.src)return;const v=new DataView(new ArrayBuffer(8044)),T=(o,s)=>[...s].forEach((c,i)=>v.setUint8(o+i,c.charCodeAt(0)));T(0,'RIFF');v.setUint32(4,8036,true);T(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);T(36,'data');v.setUint32(40,8000,true);for(let i=44;i<8044;i++)v.setUint8(i,128);mute0.loop=true;mute0.src=URL.createObjectURL(new Blob([v.buffer],{type:'audio/wav'}));mute0.play().catch(()=>{mute0.removeAttribute('src')})}
function boot(){
 quiet();clearTimeout(boot.t);boot.t=setTimeout(()=>{if(ac&&ac.state!=='running')say('Votre navigateur bloque le son. Touchez à nouveau un pad, ou ouvrez le lien dans Safari ou Chrome.')},900);
 if(ac)return;""")
R('Appuyez sur un pad ou sur sa touche ;','Pas de son ? Montez le volume du téléphone et désactivez le mode silencieux. Appuyez sur un pad ou sur sa touche ;')
assert not re.search(r'\bpc\.|Discord|\$\(.(dlg|dc|rec|mdi).\)',h),re.findall(r'.{30}(?:\bpc\.|Discord).{30}',h)
open('/home/user/soundboard/index.html','w',encoding='utf8').write(h)
