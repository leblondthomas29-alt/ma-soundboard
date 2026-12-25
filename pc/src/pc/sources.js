// Recherche et liens hors MyInstants
const M=require('./myinstants');
const EXT=/\.(mp3|wav|ogg|oga|opus|m4a|aac|flac|mp4|m4v|webm|mov)$/i;
const STREAM=/(^|\.)(youtube\.com|youtu\.be|tiktok\.com|instagram\.com|facebook\.com|twitch\.tv|spotify\.com|deezer\.com|netflix\.com|x\.com|twitter\.com|soundcloud\.com|dailymotion\.com|vimeo\.com)$/i;
const web=u=>{try{const x=new URL(u),h=x.hostname;return /^https?:$/.test(x.protocol)&&h.includes('.')&&!h.startsWith('[')&&!/^(0|10|127|169\.254|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(h)&&!/\.(local|lan|home|internal)$/i.test(h)}catch{return false}};
const clean=s=>String(s||'').replace(/\.\w{2,4}$/,'').replace(/_/g,' ').trim().slice(0,80)||'Son';
const openverseUrl=q=>'https://api.openverse.org/v1/audio/?page_size=20&q='+encodeURIComponent(q);
const openverse=j=>(j.results||[]).filter(r=>web(r.url)).map(r=>({url:r.url,name:clean(r.title),from:'Openverse',sec:r.duration?r.duration/1000:0}));
const commonsUrl=q=>'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url%7Csize&gsrsearch='+encodeURIComponent('filetype:audio '+q);
const commons=j=>Object.values(j.query?.pages||{}).sort((a,b)=>a.index-b.index).map(p=>({url:p.imageinfo?.[0]?.url,name:clean(p.title?.replace(/^[^:]+:/,'')),from:'Wikimedia',sec:p.imageinfo?.[0]?.duration||0})).filter(r=>web(r.url)&&EXT.test(new URL(r.url).pathname));
// Tous les fichiers audio ou vidéo cités dans une page
function media(html,base){
 const t=html.replace(/\\u002F/gi,'/').replace(/\\\//g,'/').replace(/&amp;/g,'&'),out=[],seen=new Set();
 for(const m of t.matchAll(/["'(=]((?:https?:)?\/{0,2}[^"'()<>\s\\]{1,900}?\.(?:mp3|wav|ogg|oga|opus|m4a|aac|flac|mp4|m4v|webm|mov)(?:\?[^"'()<>\s\\]*)?)(?=["')<>\s\\])/gi)){
  let u;try{u=new URL(m[1],base).href}catch{continue}
  if(seen.has(u)||!web(u)||!EXT.test(new URL(u).pathname))continue;seen.add(u);out.push({url:u,name:M.fromFile(new URL(u).pathname),from:new URL(u).hostname});if(out.length>=60)break}
 return out}
// Répliques de Kaamelott : base publique tenue par des fans, github.com/2ec0b4/kaamelott-soundboard
const KA='https://raw.githubusercontent.com/2ec0b4/kaamelott-soundboard/master/sounds/',kaamelottUrl=KA+'sounds.json';
const plain=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function kaamelott(l,q){const w=plain(q).split(' ').filter(x=>x&&!/^(kaamelott|kamelott|camelot|camelott|kaamelot|kamelot)$/.test(x)),all=w.length<plain(q).split(' ').length;if(!w.length&&!all)return[];
 return l.filter(s=>{const t=' '+plain([s.title,s.character,s.episode].join(' '));return w.every(x=>t.includes(' '+x))}).slice(0,w.length?60:2000).map(s=>({url:KA+encodeURIComponent(s.file),name:String(s.title).trim(),from:'Kaamelott, '+s.character}))}
module.exports={kaamelottUrl,kaamelott,EXT,STREAM,web,openverseUrl,openverse,commonsUrl,commons,media};
