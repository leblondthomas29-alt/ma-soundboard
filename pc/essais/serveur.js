// petit serveur local avec prise en charge de Range
const http=require('http'),fs=require('fs'),path=require('path');const T={html:'text/html;charset=utf-8',js:'text/javascript;charset=utf-8',css:'text/css;charset=utf-8',mp3:'audio/mpeg',json:'application/json',woff2:'font/woff2',opus:'audio/ogg'};
// Fréquence du son : les vrais téléphones et PC sont presque tous à 48 000 Hz, Chromium sans carte son à 44 100
const HZ=+(process.env.HZ??48000);
module.exports=(R,csp)=>new Promise(ok=>{const s=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname),f=path.join(R,u==='/'?'index.html':u);if(u==='/__hz.js'){r.writeHead(200,{'content-type':'text/javascript'});return r.end('{const O=AudioContext;window.AudioContext=class extends O{constructor(o={}){super({...o,sampleRate:o.sampleRate||'+HZ+'})}}}')}if(!f.startsWith(R)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}let b=fs.readFileSync(f);if(HZ&&f.endsWith('index.html'))b=Buffer.from(b.toString().replace('</title>','</title><script src="/__hz.js"></script>'));r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream','content-length':b.length,...(csp&&f.endsWith('.html')?{'content-security-policy':csp}:{})});r.end(b)}).listen(0,()=>ok({s,u:'http://127.0.0.1:'+s.address().port+'/'}))});
// De vrais appuis, au milieu du bouton, après avoir vérifié que rien ne le recouvre. (Les click() et tap() de Playwright vérifient pendant l'appui : ils refusent un bouton qui ouvre une fenêtre dès qu'on le touche)
const {chromium}=require('playwright'),lancer=chromium.launch.bind(chromium);let pret=false;
chromium.launch=async o=>{const b=await lancer(o);if(pret)return b;pret=true;const c=await b.newContext(),p=await c.newPage(),PG=Object.getPrototypeOf(p),LO=Object.getPrototypeOf(p.locator('body'));await c.close();
 // Le bouton doit être immobile pendant 4 images de suite : une liste peut encore se remplir au-dessus de lui
 const viser=async(l,o)=>{const fin=Date.now()+(o.timeout||8000);await l.waitFor({state:'visible',timeout:o.timeout||8000});for(;;){
   const r=await l.evaluate(async(e,force)=>{const im=()=>new Promise(r=>{setTimeout(r,60);requestAnimationFrame(()=>r())}),centre=()=>e.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
    const h=(x,y)=>{const t=document.elementFromPoint(x,y);return force||t&&(t===e||e.contains(t)||t.closest('label')?.contains(e)||e.closest('button')&&t.closest('button')===e.closest('button'))?'':t?t.tagName+'#'+t.id+'.'+t.className:'rien'};
    let a=e.getBoundingClientRect(),n=0;if(a.top<0||a.left<0||a.bottom>innerHeight||a.right>innerWidth||h(a.left+a.width/2,a.top+a.height/2))centre();
    for(let k=0;k<40&&n<4;k++){a=e.getBoundingClientRect();await im();const z=e.getBoundingClientRect();if(Math.abs(a.top-z.top)+Math.abs(a.left-z.left)<.5)n++;else{n=0;if(z.top<0||z.bottom>innerHeight)centre()}}
    a=e.getBoundingClientRect();const x=a.left+a.width/2,y=a.top+a.height/2;return n<4?{pb:'bouge'}:e.disabled?{pb:'grisé'}:{x,y,pb:h(x,y)}},!!o.force);
   if(!r.pb)return r;if(Date.now()>fin)throw Error('appui impossible : '+l+' : '+r.pb);await l.page().waitForTimeout(40)}};
 LO.click=async function(o={}){const r=await viser(this,o);await this.page().mouse.click(r.x,r.y,{button:o.button||'left',clickCount:o.clickCount||1})};LO.tap=async function(o={}){const r=await viser(this,o);await this.page().touchscreen.tap(r.x,r.y)};
 PG.click=function(q,o){return this.locator(q).first().click(o)};PG.tap=function(q,o){return this.locator(q).first().tap(o)};return b};
