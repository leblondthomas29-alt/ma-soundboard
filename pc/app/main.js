// Processus principal de l'application Windows
const {app,BrowserWindow,globalShortcut,ipcMain,Menu,desktopCapturer,dialog,protocol,net,screen,session,shell}=require('electron');
const path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
const M=require('./myinstants'),S=require('./sources'),creerTele=require('./telecommande'),creerCable=require('./cable'),creerMaj=require('./maj');
// Ouverte par lanceur.js, cette version est celle de l'installation, ou une mise à jour rangée dans les données de l'application
const L=globalThis.lanceur||{base:__dirname,BASE:require('./package.json').version,v:require('./package.json').version,apres:()=>false,refuser(){},pardonner(){},etat:()=>({}),retour:()=>''};
const PAGE=pathToFileURL(path.join(__dirname,'index.html')).href;
let win,site,kaa;
// son://… donne à la page les fichiers de l'application et les téléchargements, sans limite de taille
protocol.registerSchemesAsPrivileged([{scheme:'son',privileges:{supportFetchAPI:true,corsEnabled:true,stream:true,standard:true}}]);
if(!app.requestSingleInstanceLock())app.quit();
app.on('second-instance',()=>{if(win){if(win.isMinimized())win.restore();win.focus()}});
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');

// Petits fichiers de réglages, à côté des données de l'application
const reglage=n=>{const f=()=>path.join(app.getPath('userData'),n+'.json');return{lire(){try{return JSON.parse(fs.readFileSync(f(),'utf8'))}catch{return null}},ecrire(o){try{fs.writeFileSync(f(),JSON.stringify(o))}catch{}}}};

const found=new Map();
async function ask(url,max=30000){
 if(!S.web(url))throw Error('adresse refusée');
 const f=found.get(url),c=new AbortController(),t=setTimeout(()=>c.abort(Error('timeout')),max),o={signal:c.signal,...(f&&{headers:{Referer:f}})};
 let r;try{r=f?await session.fromPartition('persist:sites').fetch(url,o):await net.fetch(url,o)}finally{clearTimeout(t)} // le délai ne vaut que pour la réponse, pas pour le téléchargement
 if(!r.ok)throw Error(r.status===404?'introuvable':'HTTP '+r.status);
 if(r.url&&!S.web(r.url))throw Error('redirection refusée');return r}
async function body(r,max){const l=[];let n=0;for await(const c of r.body){n+=c.length;if(n>max)throw Error('page trop lourde');l.push(c)}return Buffer.concat(l)}
const get=async(u,max,delai)=>body(await ask(u,delai),max);

// Chaque réponse est {ok} ou {err}, pour afficher un message clair dans l'application
// Seule la page principale de l'application peut faire ces demandes (elle ne peut pas changer de page)
const handle=(n,f)=>ipcMain.handle(n,async(e,a)=>{if(!win||e.sender!==win.webContents||e.senderFrame!==win.webContents.mainFrame||!e.senderFrame.url.startsWith('file:'))return{err:'refusé'};try{return{ok:await f(a)}}catch(x){return{err:String(x.message||x)}}});
// Un site à la fois : la page affiche chaque réponse dès qu'elle arrive, sans attendre le plus lent
const J=u=>get(u,8e6,12000).then(b=>JSON.parse(b.toString()));
const SITES={
 Kaamelott:q=>(kaa||=J(S.kaamelottUrl).catch(e=>{kaa=null;throw e})).then(l=>S.kaamelott(l,q)),
 MyInstants:q=>get(M.BASE+'/en/search/?name='+encodeURIComponent(q),8e6,12000).then(b=>M.parseSearch(b.toString()).map(s=>({...s,from:'MyInstants'}))),
 Openverse:q=>J(S.openverseUrl(q)).then(S.openverse),Wikimedia:q=>J(S.commonsUrl(q)).then(S.commons)};
handle('search',async o=>{if(!Object.hasOwn(SITES,o?.s))throw Error('inconnu');return SITES[o.s](String(o.q))});
handle('link',async u=>{u=String(u).trim();if(!/^https?:\/\//i.test(u))u='https://'+u;
 if(!S.web(u))throw Error('ce lien n\'est pas valide');
 if(S.STREAM.test(new URL(u).hostname))return{stream:true};
 const r=await ask(u),t=r.headers.get('content-type')||'',end=r.url||u;
 if(/^(audio|video)\//.test(t)||S.EXT.test(new URL(end).pathname)&&!/html/.test(t)){r.body?.cancel().catch(()=>{});return{list:[{url:u,name:M.fromFile(new URL(end).pathname),from:new URL(end).hostname}]}}
 const html=(await body(r,15e6)).toString();
 if(M.onSite(end)&&/\/instant\//.test(end)){const s=M.parsePage(html);if(s)return{list:[{...s,from:'MyInstants'}]}}
 return{list:S.media(html,end)}});
let rec=false;handle('rec',v=>{rec=!!v;return 1});
handle('open',w=>{
 if(w==='son')return shell.openExternal('ms-settings:sound').then(()=>1);
 if(w==='cable')return shell.openExternal('https://vb-audio.com/Cable/').then(()=>1);
 if(w==='discord')return shell.openExternal('https://discord.com/download').then(()=>1);
 if(!S.web(w))throw Error('inconnu');
 if(site){site.loadURL(w).catch(()=>{});site.focus();return 1}
 const s=session.fromPartition('persist:sites');s.setPermissionRequestHandler((_,p,cb)=>cb(p==='fullscreen'));s.setPermissionCheckHandler(()=>false);
 // Quand un site joue un vrai fichier son ou vidéo, l'application propose de l'ajouter
 s.webRequest.onResponseStarted(d=>{const t=String(Object.entries(d.responseHeaders||{}).find(([k])=>k.toLowerCase()==='content-type')?.[1]||'');
  if(d.statusCode>=400||!S.web(d.url)||!(/^audio\/(?!.*mpegurl)/.test(t)||S.EXT.test(new URL(d.url).pathname)&&/^(audio|video|application\/octet)/.test(t))||found.has(d.url))return;
  if(found.size>300)found.clear();found.set(d.url,d.referrer||w);win?.webContents.send('found',{url:d.url,name:M.fromFile(new URL(d.url).pathname)})});
 site=new BrowserWindow({width:1100,height:820,title:'Navigateur',icon:path.join(__dirname,'icon.png'),webPreferences:{session:s,sandbox:true}});
 site.webContents.setWindowOpenHandler(({url})=>{if(S.web(url))site?.loadURL(url).catch(()=>{});return{action:'deny'}});
 site.webContents.on('will-navigate',(e,u)=>{if(!S.web(u))e.preventDefault()});
 site.webContents.on('before-input-event',(e,i)=>{if(i.type==='keyDown'&&i.alt&&i.key==='ArrowLeft'){e.preventDefault();site.webContents.navigationHistory.goBack()}});
 site.on('app-command',(e,c)=>{if(c==='browser-backward')site.webContents.navigationHistory.goBack()});
 site.on('closed',()=>site=null);site.loadURL(w).catch(()=>{});return 1});
// Mises à jour
const maj=creerMaj({L,dire:x=>win?.webContents.send('maj',x)});
handle('maj',o=>{const n=o?.q;if(n==='chercher')return maj.chercher(o.auto);if(n==='fichier')return maj.fichier(o.b);if(['etat','ouvrir','revenir'].includes(n))return maj[n]();throw Error('inconnu')});
handle('haut',v=>{win?.setAlwaysOnTop(!!v);return 1});

// « Copier tous les sons » : de vrais fichiers, rangés par catégorie et par titre dans Téléchargements. La page donne les noms, et c'est ici qu'ils sont rendus acceptables pour Windows
let copie=null;
const joli=(t,max)=>{let s=String(t).normalize('NFC').replace(/[\u0000-\u001f\u007f<>|*?]/g,'').replace(/"/g,"'").replace(/\s*[:/\\]\s*/g,' - ').replace(/\s+/g,' ').trim();s=[...s].slice(0,max).join('').replace(/[. ]+$/,'').replace(/^[. ]+/,'');return !s||/^(con|prn|aux|nul|com\d|lpt\d)$/i.test(s)?('Son '+s).trim():s};
async function chemin(d,nom,x){const D=path.join(copie.d,...d.slice(0,2).map(t=>joli(t,60)));await fs.promises.mkdir(D,{recursive:true});const n=joli(nom,90);for(let i=1;;i++){const f=path.join(D,n+(i>1?' '+i:'')+'.'+x),k=f.toLowerCase();if(!copie.pris.has(k)){copie.pris.add(k);return f}}}
handle('copier',async o=>{
 if(o?.q==='debut'){copie={d:path.join(app.getPath('downloads'),'Ma soundboard'),pris:new Set(),f:''};return 1}
 if(!copie)throw Error('refusé');
 if(o.q==='fin'){const d=copie.d;copie=null;shell.openPath(d);return 1}
 if(o.q==='bout'){if(!o.k)copie.f=await chemin(o.d,o.nom,/^(mp3|wav|ogg|flac|webm|m4a)$/.test(o.x)?o.x:'mp3');await fs.promises[o.k?'appendFile':'writeFile'](copie.f,o.b);return 1}
 const l=[];for(const [d,nom,src] of o.l){if(!FICHIER.test(src))throw Error('introuvable');l.push([await chemin(d,nom,path.extname(src).slice(1)),src])}
 await Promise.all(l.map(async([f,src])=>fs.promises.writeFile(f,await fournir(src))));return l.length});

// Connexion à Discord
const cable=creerCable({get,envoyer:(n,x)=>win?.webContents.send(n,x),fenetre(){try{const h=win.getNativeWindowHandle();return String(h.length>7?h.readBigUInt64LE(0):h.readUInt32LE(0))}catch{return'0'}}});
handle('cable',o=>cable.installer(o));handle('ecoute',v=>cable.ecoute(!!v));handle('defaut',o=>cable.defaut(o));handle('discord',()=>cable.discord());
// Le son de l'application passe par un petit programme à part (« Audio Service »). Quand il se trompe d'appareil après un changement dans Windows, l'arrêter suffit : un neuf prend sa place aussitôt
handle('moteur',()=>{const p=app.getAppMetrics().find(p=>p.type==='Utility'&&/audio/i.test(p.serviceName+' '+p.name));if(p)process.kill(p.pid);return !!p});

// Télécommande sur le téléphone
let tele;
handle('tele',on=>{tele||=creerTele({dossier:__dirname,garder:reglage('telecommande'),recevoir:m=>win?.webContents.send('tele',m)});return on?tele.demarrer():tele.arreter()});
handle('teleEssai',()=>tele.essai());
handle('teleListe',j=>{tele?.liste(String(j));return 1});
handle('teleEtat',j=>{tele?.etat(String(j));return 1});

// Raccourcis globaux : renvoie ceux que Windows refuse (déjà pris par un autre logiciel)
const last={};
handle('keys',l=>{globalShortcut.unregisterAll();const bad=[];
 for(const k of l){let ok=false;try{ok=/^Control\+/.test(k)&&globalShortcut.register(k,()=>{const n=Date.now(),old=last[k]||0;last[k]=n;if(n-old>250)win?.webContents.send('key',k)})}catch{}if(!ok)bad.push(k)}
 return bad});

// Fichiers fournis avec l'application que la page peut lire
const FICHIER=/^((?:archives|logos)\.json|(sons|fond|ambiances)\/[\w-]+\.(mp3|opus))$/;
// Une mise à jour n'apporte que ce qui est nouveau : les autres sons et musiques sont ceux de l'installation
const fournir=f=>fs.promises.readFile(path.join(__dirname,f)).catch(e=>{if(L.base===__dirname)throw e;return fs.promises.readFile(path.join(L.base,f))});
app.whenReady().then(()=>{
 Menu.setApplicationMenu(null);
 const mine=(wc,p)=>wc===win?.webContents&&['media','speaker-selection','display-capture'].includes(p);
 session.defaultSession.setPermissionRequestHandler((wc,p,cb)=>cb(mine(wc,p)));
 session.defaultSession.setPermissionCheckHandler((wc,p)=>mine(wc,p));
 // Son du PC (tout ce qui sort par la sortie audio par défaut de Windows)
 session.defaultSession.setDisplayMediaRequestHandler((r,cb)=>{if(r.frame!==win?.webContents.mainFrame)return cb({});desktopCapturer.getSources({types:['screen'],thumbnailSize:{width:0,height:0}}).then(s=>cb({video:s[0],audio:'loopback'})).catch(()=>cb({}))});
 session.defaultSession.protocol.handle('son',async q=>{const H={'Access-Control-Allow-Origin':'*','Access-Control-Expose-Headers':'*'};
  try{const p=new URL(q.url).searchParams,f=p.get('f');
   if(f!==null){if(!FICHIER.test(f))throw Error('introuvable');return new Response(await fournir(f),{headers:H})}
   const r=await ask(p.get('u'));return new Response(r.body,{headers:{...H,'x-size':r.headers.get('content-length')||'0'}})}
  catch(e){return new Response(String(e.message||e),{status:502,headers:H})}});
 // La fenêtre se rouvre à la même place, si cet écran existe toujours
 const place=reglage('fenetre'),v=place.lire(),ok=v&&[v.x,v.y,v.width,v.height].every(Number.isFinite)&&screen.getAllDisplays().some(({workArea:a})=>v.x+80<a.x+a.width&&v.x+v.width>a.x+80&&v.y>=a.y-10&&v.y+60<a.y+a.height);
 win=new BrowserWindow({width:1240,height:900,...(ok&&{x:v.x,y:v.y,width:Math.max(380,v.width),height:Math.max(500,v.height)}),minWidth:380,minHeight:500,backgroundColor:'#ffcb1f',title:'Ma soundboard',icon:path.join(__dirname,'icon.png'),webPreferences:{preload:path.join(__dirname,'preload.js'),backgroundThrottling:false,sandbox:true,contextIsolation:true}});
 if(ok&&v.max)win.maximize();
 win.webContents.setWindowOpenHandler(({url})=>{if(/^https:\/\//.test(url)&&S.web(url))shell.openExternal(url);return{action:'deny'}});
 win.webContents.on('will-navigate',(e,u)=>{if(u!==win.webContents.getURL())e.preventDefault()});   // seule la page elle-même peut se recharger
 win.on('close',e=>{if(rec&&dialog.showMessageBoxSync(win,{type:'warning',title:'Ma soundboard',message:'Un enregistrement est en cours.',detail:'Si vous fermez maintenant, il sera perdu.',buttons:['Continuer l\'enregistrement','Fermer quand même'],defaultId:0,cancelId:0})===0)return e.preventDefault();place.ecrire({...win.getNormalBounds(),max:win.isMaximized()})});
 win.on('closed',()=>{win=null;app.quit()});
 win.loadURL(PAGE)});
app.on('will-quit',()=>{globalShortcut.unregisterAll();cable.ecoute(false)});
app.on('window-all-closed',()=>app.quit());
