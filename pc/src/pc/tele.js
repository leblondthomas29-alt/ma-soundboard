// Page de la télécommande : affiche ce que le PC envoie, et lui renvoie les touches
const $=i=>document.getElementById(i),NS='http://www.w3.org/2000/svg';
let cle=location.hash.slice(1);try{if(cle)localStorage.setItem('cle',cle);else cle=localStorage.getItem('cle')||''}catch(e){}
const UI={lecture:'M7 4.500v15l12.500-7.500z',pause:'M6 4.500h4.500v15H6zM13.500 4.500H18v15h-4.500z',suivant:'M4.500 4.500v15L15 12zM16 4.500h3.500v15H16z'},TR={volume:'M3.500 9.500v5h3.500l5 4v-13l-5 4zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.300a8 8 0 0 1 0 11.400',fermer:'M6 6l12 12M18 6L6 18'};
const svg=n=>{const s=document.createElementNS(NS,'svg'),p=document.createElementNS(NS,'path');s.setAttribute('viewBox',ICO[n]?'0 0 512 512':'0 0 24 24');s.setAttribute('aria-hidden','true');if(TR[n])s.setAttribute('class','t');p.setAttribute('d',UI[n]||TR[n]||ICO[n]||'');s.append(p);return s};
const el=(t,o,...k)=>{const e=document.createElement(t);for(const [a,v] of Object.entries(o||{})){if(a==='txt')e.textContent=v;else if(a.startsWith('on'))e[a]=v;else e.setAttribute(a,v)}e.append(...k.filter(Boolean));return e};
let L=null,E=null,cat='',mode='sons';
const faire=(a,i,v)=>fetch('faire',{method:'POST',body:JSON.stringify({k:cle,a,i,v})}).then(r=>{if(r.status===403)refus()}).catch(()=>coupe());
const coupe=()=>{$('ft1').textContent='PC introuvable';$('ft2').textContent='Vérifiez le Wi-Fi et que la soundboard est ouverte.';document.querySelector('main').classList.add('hors')};
const refus=()=>{$('ft1').textContent='Code refusé';$('ft2').textContent='Scannez à nouveau le code affiché sur le PC.';document.querySelector('main').classList.add('hors')};
function pads(){
 if(!L)return;if(!L.cats.some(c=>c.n===cat))cat=L.cats[0]?.n||'';
 $('cats').replaceChildren(...L.cats.map(c=>el('button',{txt:c.n,'aria-pressed':c.n===cat,onclick:e=>{cat=c.n;pads();scrollTo(0,0);const r=$('cats'),b=[...r.children].find(x=>x.textContent===cat);b.focus({preventScroll:true});r.scrollTo({left:b.offsetLeft-(r.clientWidth-b.offsetWidth)/2,behavior:'smooth'})}})));
 const l=(L.cats.find(c=>c.n===cat)||{l:[]}).l,g=(x,c,t)=>el('section',{class:'sec',style:'--c:'+x[0][2]},t&&el('h2',{txt:t}),el('div',{class:'grille '+c},...x.map(([i,n,co,ic,qui])=>el('div',{class:'cell'},el('button',{class:'pad','data-i':i,style:'--c:'+co,onclick:()=>faire('son',i)},svg(ic),el('b',{txt:n}),qui?el('small',{txt:qui}):null)))));
 const t=new Map();for(const p of l)t.has(p[6])?t.get(p[6]).push(p):t.set(p[6],[p]);   // un titre au-dessus de chaque groupe
 $('pads').replaceChildren(...[...t].map(([n,x])=>g(x,x.some(p=>p[5])?'phrases':'',n)));etat()
}
function fond(){if(!L)return;const b=(t,l,c='')=>el('section',{class:'sec',style:'--c:var(--or)'},el('h2',{txt:t}),el('div',{class:'grille '+c},...l.map(([i,n,co,ic])=>el('button',{class:'tuile','data-i':i,style:'--c:'+co,onclick:()=>faire('fond',i)},svg(ic),el('span',{class:'eq'},el('i'),el('i'),el('i')),el('span',{txt:n})))));$('f-vue').replaceChildren(b('Scènes',L.scenes),...(L.mus?.length?[b('Mes musiques',L.mus,'hum')]:[]),b('Musiques',L.hum,'hum'),b('Ambiances',L.amb,'hum'));etat()}
let der='';
function etat(){
 if(!E)return;$('ft1').textContent=E.n||'Musique de fond';$('ft2').textContent=E.n?(E.t||'Sans musique')+(E.j?'':' (en pause)'):'Aucune pour le moment';$('f-sv').hidden=!E.s;const i=E.j?'pause':'lecture';if(der!==i){der=i;$('f-pp').replaceChildren(svg(i))}
 for(const b of document.querySelectorAll('[data-i]')){const on=E.v.includes(b.dataset.i)||E.on.includes(b.dataset.i);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)}
 E.vol.forEach((v,n)=>{const c=$('v'+n);if(c!==document.activeElement||!$('d-vol').open)c.value=v;c.nextElementSibling.textContent=c.value+' %'})
}
function changer(m){mode=m;document.body.dataset.mode=m;for(const k of ['sons','fond']){$('t-'+k).setAttribute('aria-selected',k===m);$('m-'+k).hidden=k!==m}scrollTo(0,0)}
$('t-sons').onclick=()=>changer('sons');$('t-fond').onclick=()=>changer('fond');
$('f-pp').onclick=()=>faire('pause');$('f-sv').onclick=()=>faire('suite');$('stop').onclick=()=>faire('stop');
$('b-vol').prepend(svg('volume'));$('f-sv').append(svg('suivant'));$('f-pp').append(svg('lecture'));$('v-x').append(svg('fermer'));
let vuA=0;$('b-vol').onclick=()=>{$('d-vol').showModal();vuA=performance.now()};$('v-x').onclick=()=>$('d-vol').close();$('d-vol').onclick=e=>{if(e.target===$('d-vol')&&performance.now()-vuA>420)$('d-vol').close()};
['svol','mvol','avol'].forEach((k,n)=>$('v'+n).oninput=e=>{e.target.nextElementSibling.textContent=e.target.value+' %';clearTimeout(e.target.t);e.target.t=setTimeout(()=>faire('vol',k,+e.target.value),40)});
// Le bouton s'enfonce dès qu'on le touche ; ceux qui ne sont pas dans une liste agissent sans attendre que le doigt se relève
let fait=null;
addEventListener('pointerdown',e=>{fait=null;const b=e.target.closest('button');if(!b)return;b.classList.add('ap');if(e.button===0&&b.matches('#f-pp,#f-sv,#stop,#t-sons,#t-fond,#b-vol,#v-x')){fait=b;b.click()}},{capture:true,passive:true});
for(const t of ['pointerup','pointercancel'])addEventListener(t,()=>setTimeout(()=>{for(const b of document.querySelectorAll('.ap'))b.classList.remove('ap')},90),{capture:true,passive:true});
addEventListener('click',e=>{if(fait&&e.detail){fait=null;e.preventDefault();e.stopImmediatePropagation()}},true);
let src;function relier(){
 if(!cle)return refus();src=new EventSource('flux?k='+encodeURIComponent(cle));
 src.addEventListener('liste',e=>{L=JSON.parse(e.data);if(L){Object.assign(ICO,L.ico);document.querySelector('main').classList.remove('hors');pads();fond()}});src.addEventListener('etat',e=>{E=JSON.parse(e.data);etat()});
 src.onerror=()=>{if(src.readyState===2){fetch('flux?k='+encodeURIComponent(cle)).then(r=>{if(r.status===403)refus();r.body?.cancel()}).catch(coupe);setTimeout(relier,4000)}else coupe()}
}
relier();
