// Lecture des pages de MyInstants (pas d'API officielle : à adapter ici si le site change)
const BASE='https://www.myinstants.com';
const text=s=>s.replace(/<[^>]*>/g,'').replace(/&#(x?)([0-9a-f]+);/gi,(_,x,n)=>{try{return String.fromCodePoint(parseInt(n,x?16:10))}catch{return ''}}).replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const fromFile=u=>{let n=u.split('/').pop().replace(/\.\w+$/,'');try{n=decodeURIComponent(n)}catch{}return n.replace(/[-_]+/g,' ').trim()||'Son'};
const abs=u=>new URL(u,BASE).href;
const onSite=u=>{try{const x=new URL(u);return x.protocol==='https:'&&/^(www\.)?myinstants\.com$/.test(x.hostname)}catch{return false}};
const isSound=u=>onSite(u)&&/^\/media\/sounds\/.+\.(mp3|wav|ogg)$/i.test(new URL(u).pathname);
function parseSearch(html){
 const out=[],seen=new Set(),parts=html.split(/play\('(?=[^']*\/media\/sounds\/)/).slice(1);
 for(const p of parts){const url=abs(p.slice(0,p.indexOf("'")));if(!isSound(url)||seen.has(url))continue;seen.add(url);
  const m=/instant-link[^>]*>([\s\S]*?)<\/a>/.exec(p);out.push({url,name:(m&&text(m[1]))||fromFile(url)})}
 return out}
function parsePage(html){const m=/(?:https:\/\/www\.myinstants\.com)?\/media\/sounds\/[^'"<>\s]+\.(?:mp3|wav|ogg)/i.exec(html);if(!m)return null;
 const h=/<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);const url=abs(m[0]);return{url,name:(h&&text(h[1]))||fromFile(url)}}
module.exports={BASE,parseSearch,parsePage,onSite,isSound,fromFile};
