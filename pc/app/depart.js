// Démarrage : affiche tout de suite, puis relit ce qui est gardé sur l'appareil
{
 relier();if(!CATS().includes(st.cat))st.cat='Tout';if(!ONG.includes(st.ong))st.ong='Scènes';
 mode(st.mode==='fond'?'fond':'sons',true);dessiner();dessinerFond();
 const hot=window.claude?.hot;hot?.snapshot?.(()=>({q}));hot?.ready?.(d=>{if(d?.q){q=$('q').value=d.q;dessiner()}});
 // Une vérification coupée en route (page fermée) laisse des sons d'essai : on les efface
 try{const l=JSON.parse(localStorage.getItem('sb1v')||'null');if(l){localStorage.removeItem('sb1v');for(const i of l)tx('readwrite',s=>s.delete(i),i[0]==='m'?'m':'s').catch(()=>{})}}catch(e){}
 // Après la première image : le moteur du son et la recherche se préparent, sans rien ralentir
 requestAnimationFrame(()=>setTimeout(()=>{window.lireSuite?.();auRepos(monter,900);auRepos(()=>{for(const p of pads.values())texte(p)},4000);setTimeout(preparerEffets,2500)}));
 (async()=>{let lus=false;
  try{
   // Les sons du catalogue déjà gardés ne sont relus qu'au moment de servir : ici, on note seulement lesquels sont là.
   // Une fois, après une ancienne version, on relit tout pour retrouver les noms changés
   const tout=!st.nomsLus,cles=await tx('readonly',s=>s.getAllKeys()),l=await tx('readonly',s=>s.getAll(tout?undefined:IDBKeyRange.bound('u','v')));
   const utiles=new Set([...st.fav,...st.rec,...st.listes.flatMap(x=>x.ids),...Object.keys(st.keys)]),perdus=[];await rappeler();
   if(tout){for(const x of l){const p=pads.get(x.id);if(p&&x.name&&x.name!==p.nom0&&x.name!==DATA.vieux[x.id]&&!(x.id in st.noms))p.nom=st.noms[x.id]=x.name}st.nomsLus=true;sauver()}
   // Sons refaits (trop faibles avant la 2.2.1) : l'ancien fichier gardé est oublié une fois
   const refaits=st.refaits?[]:['b-s-pieces','b-s-sabots'];if(!st.refaits){st.refaits=221;sauver()}
   // Le début de certains mèmes est maintenant coupé dans le fichier : les découpes choisies avant la 2.5 suivent, une fois
   if(PC&&st.refaits!==250){for(const [i,d] of Object.entries(DATA.decale)){const t=st.trim[i];if(t)st.trim[i]=[Math.max(0,t[0]-d),Math.max(.1,t[1]-d)]}st.refaits=250;sauver()}
   for(const i of cles){const p=pads.get(i);if(PC&&i.startsWith('b-'))perdus.push(i);   // sur PC, tout le catalogue est dans l'application : les copies d'avant la 2.5 ne servent plus
    else if(p&&!refaits.includes(i))p.la=true;else if(p||i.startsWith('b-')&&!utiles.has(i))perdus.push(i)}
   for(const x of l.sort((a,b)=>a.id<b.id?-1:1))if(!x.id.startsWith('b-')&&!pads.has(x.id))pads.set(x.id,{id:x.id,nom0:x.name,nom:x.name,cat:'Mes sons',grp:x.de||(/^Extrait \d\d h \d\d/.test(x.name)?'Enregistrés':'Mes fichiers'),def:'',qui:'',raw:x.raw,la:true,gros:x.big,dur:x.dur,a:x.a,z:x.z,to:x.to,g:st.gn[x.id]??x.g??(x.big?0:null)});
   if(l.length){dessiner();PC?.touches()}lus=true;
   if(perdus.length)tx('readwrite',s=>{let r;for(const i of perdus)r=s.delete(i);return r}).catch(()=>{});
  }catch(e){}
  try{mus=(await tx('readonly',s=>s.getAll(),'m')).sort((a,b)=>a.id<b.id?-1:1).concat(mus);if(mus.length)dessinerFond();
   if(lus)for(const k of ['icos','cols','gn','pv','trim','mpos','mcut'])for(const i of Object.keys(st[k]))if(/^[um]\d/.test(i)&&!pads.has(i)&&!mus.some(t=>t.id===i))delete st[k][i];
   if(lus){const mort=i=>/^u\d/.test(i)&&!pads.has(i);for(const l of st.listes)if(l.ids.some(mort))sortirDe(l,l.ids.filter(mort));relier()}}catch(e){}   // réglages de sons supprimés
  habillerAnciens();
  PC?.pret?.();toucheesPretes()
 })()
}
