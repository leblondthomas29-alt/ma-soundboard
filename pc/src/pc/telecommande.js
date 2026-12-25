// Télécommande : une petite page servie sur le réseau de la maison, protégée par une clé secrète
const http=require('http'),os=require('os'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const T={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',woff2:'font/woff2',png:'image/png'};
const PAGES={'/':'tele.html','/tele.js':'tele.js','/tele.css':'tele.css','/style.css':'style.css','/icones.js':'icones.js','/rubik.woff2':'rubik.woff2','/icon.png':'icon.png'};
// Seuls les appareils du réseau local sont acceptés
const local=a=>{a=String(a||'').replace(/^::ffff:/,'');return /^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a)||a==='::1'||/^(f[cd]|fe80)/i.test(a)};
const VIRTUEL=/vethernet|virtual|vmware|vbox|hyper-v|wsl|docker|hamachi|radmin|zerotier|tailscale|vpn|tap|tun|loopback/i;
function adresses(){const l=[];for(const [n,a] of Object.entries(os.networkInterfaces()))for(const x of a||[])if((x.family==='IPv4'||x.family===4)&&!x.internal&&local(x.address)&&!x.address.startsWith('169.254.'))l.push({ip:x.address,r:VIRTUEL.test(n)?3:/wi-?fi|wlan|sans fil/i.test(n)?0:/ethernet|eth|en/i.test(n)?1:2});return l.sort((a,b)=>a.r-b.r).map(x=>x.ip)}
module.exports=function({dossier,garder,recevoir}){
 let srv=null,port=0,cle='',flux=new Set(),liste='null',etat='null';
 const bonne=k=>{const a=Buffer.from(String(k||'')),b=Buffer.from(cle);return a.length===b.length&&crypto.timingSafeEqual(a,b)};
 const pousser=(t,d)=>{for(const r of flux)r.write(`event: ${t}\ndata: ${d}\n\n`)};
 const H={'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Cache-Control':'no-store','X-Frame-Options':'DENY'};
 function repondre(q,r){
  const fin=(c,t='')=>{r.writeHead(c,{...H,'Content-Type':'text/plain; charset=utf-8'});r.end(t)};
  // Adresse IP obligatoire dans la demande : un site web ne peut pas se faire passer pour cette page
  if(!local(q.socket.remoteAddress)||!/^(\d{1,3}(\.\d{1,3}){3}|localhost)(:\d+)?$/.test(q.headers.host||''))return fin(403);
  const u=new URL(q.url,'http://x');
  if(q.method==='GET'&&PAGES[u.pathname]){const f=PAGES[u.pathname];return fs.readFile(path.join(dossier,f),(e,b)=>{if(e)return fin(404);r.writeHead(200,{...H,'Content-Type':T[f.split('.').pop()],...(f.endsWith('html')?{'Content-Security-Policy':"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:"}:{})});r.end(b)})}
  if(q.method==='GET'&&u.pathname==='/flux'){
   if(!bonne(u.searchParams.get('k')))return fin(403,'cle');if(flux.size>=10)return fin(503);
   r.writeHead(200,{...H,'Content-Type':'text/event-stream; charset=utf-8',Connection:'keep-alive'});r.write(`retry: 1500\nevent: liste\ndata: ${liste}\n\nevent: etat\ndata: ${etat}\n\n`);flux.add(r);q.on('close',()=>flux.delete(r));return}
  if(q.method==='POST'&&u.pathname==='/faire'){
   let b='';q.on('data',c=>{b+=c;if(b.length>2000)q.destroy()});q.on('end',()=>{let m;try{m=JSON.parse(b)}catch{return fin(400)}if(!m||!bonne(m.k))return fin(403,'cle');recevoir({a:String(m.a||''),i:typeof m.i==='string'?m.i.slice(0,200):'',v:Number(m.v)});fin(204)});return}
  fin(404)
 }
 const ecouter=p=>new Promise((ok,no)=>{const s=http.createServer(repondre);s.requestTimeout=15000;s.once('error',no);s.listen(p,'0.0.0.0',()=>{s.removeListener('error',no);s.on('error',()=>{});ok(s)})});
 const battre=setInterval(()=>{for(const r of flux)r.write(': \n\n')},20000);battre.unref?.();
 return{
  async demarrer(){
   if(!srv){const g=garder.lire()||{};cle=/^[\w-]{22}$/.test(g.cle||'')?g.cle:crypto.randomBytes(16).toString('base64url');
    let e;for(const p of [g.port,8765,8766,8767,8768,0].filter(x=>x!==undefined))try{srv=await ecouter(p);break}catch(x){e=x}
    if(!srv)throw e;port=srv.address().port;garder.ecrire({cle,port})}
   const a=adresses();if(!a.length)throw Error('ce PC n\'est relié à aucun réseau');
   return{url:`http://${a[0]}:${port}/#${cle}`,autres:a.slice(1,3).map(i=>`http://${i}:${port}/#${cle}`)}},
  // Éteindre la télécommande change la clé : les anciens codes ne marchent plus
  arreter(){for(const r of flux)r.end();flux.clear();srv?.close();srv=null;garder.ecrire({port});return null},
  // Vérification : cette adresse répond-elle bien, avec la bonne page et la bonne clé ?
  async essai(){
   const lire=(c,o={},corps)=>new Promise((ok,no)=>{const q=http.request({host:adresses()[0],port,path:c,timeout:4000,...o},r=>{let b='';r.setEncoding('utf8');r.on('data',x=>{b+=x;if(/event: etat/.test(b))q.destroy(),ok({s:r.statusCode,b})});r.on('end',()=>ok({s:r.statusCode,b}))});q.on('timeout',()=>q.destroy(Error('pas de réponse')));q.on('error',no);q.end(corps)});
   if(!/id="stop"/.test((await lire('/')).b))throw Error('la page est vide');if((await lire('/flux?k=faux')).s!==403)throw Error('un mauvais code est accepté');if(!/event: liste/.test((await lire('/flux?k='+encodeURIComponent(cle))).b))throw Error('la liste des sons n\'arrive pas');
   if((await lire('/faire',{method:'POST'},JSON.stringify({k:cle,a:'essai',i:'',v:0}))).s!==204)throw Error('les appuis n\'arrivent pas');return 1},
  liste(j){liste=j.replace(/[\r\n]/g,' ');pousser('liste',liste)},etat(j){etat=j.replace(/[\r\n]/g,' ');pousser('etat',etat)}}
};
